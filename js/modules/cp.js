// ====================================================
// cp.js — КП (констант-пати): данные, права, действия
//
// cps/{id}                   — ПУБЛИЧНО для вошедших (список КП): name, logo, contact{type,value}, liaison_uids[], members[], member_uids[], reserves[], reserve_uids[]
// cps/{id}/offers/{jid}      — совместные активности: одинаковая копия лежит в обеих КП (from_cp, to_cp, status pending|accepted|declined|cancelled)
// cps/{id}/meta/state        — ЗАКРЫТО (участники и админ): pending_roster{members,member_uids,by_uid,by_name,at}|null, upcoming[{id,title,at}]
// cps/{id}/activities|builds|tips/{id} — контент вкладок (reactions: { like: { uid: имя }, ... })
// cps/{id}/messages/{id}     — чат (только участники и админ)
// cps/{id}/events/{id}       — уведомления участникам (см. notify.js)
// settings/cp_logos          — { items: [{ id, url, label }] } — заготовленные логотипы (пишет админ)
// ====================================================

import { db } from "../firebase.js";
import { currentUser, isAdmin, isModerator, getUserData } from "./auth.js";
import { cached, invalidate } from "./cache.js";
import { notifyCp, notifyUser } from "./notify.js";
import {
  collection, doc, getDoc, getDocs, addDoc, setDoc, updateDoc, deleteDoc, query, orderBy, limit, writeBatch,
  deleteField, where, startAfter,
} from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";

export const MAX_MEMBERS = 6;
export const MAX_RESERVE = 5;   // резервные участники
export const TABS = { activities: "activities", builds: "builds", tips: "tips" };

// Реакции: строгие линейные иконки, без эмодзи
const S = (d) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
export const REACTIONS = [
  { id: "like",    label: "Нравится",      color: "#3b82f6", svg: S('<path d="M7 11v9H4v-9zM7 11l4-8c1.5 0 2.5 1 2.5 2.5V9H19a2 2 0 012 2.3l-1.2 7A2 2 0 0117.8 20H7"/>') },
  { id: "dislike", label: "Не нравится",   color: "#8b5cf6", svg: S('<g transform="translate(0 24) scale(1 -1)"><path d="M7 11v9H4v-9zM7 11l4-8c1.5 0 2.5 1 2.5 2.5V9H19a2 2 0 012 2.3l-1.2 7A2 2 0 0117.8 20H7"/></g>') },
  { id: "heart",   label: "Сердце",        color: "#f43f5e", svg: S('<path d="M12 20s-8-4.6-8-10.5A4.5 4.5 0 0112 7a4.5 4.5 0 018 2.5C20 15.4 12 20 12 20z"/>') },
  { id: "fire",    label: "Огонь",         color: "#f97316", svg: S('<path d="M12 22c4 0 7-2.7 7-6.5 0-3-2-5-3.5-6.5C15 11 14 12 13 12c0-4-1-7-4-9 0 3-5 5.5-5 12 0 4 3.5 7 8 7z"/>') },
  { id: "check",   label: "Принято",       color: "#22c55e", svg: S('<circle cx="12" cy="12" r="9"/><path d="M8 12.5l2.8 2.8L16 9.5"/>') },
  { id: "poop",    label: "Фу",            color: "#b4690e", svg: S('<path d="M12 3c1.6.8 2.4 2.2 1.7 3.8 2.2.3 3.6 1.7 3.6 3.4 2 .4 3.2 1.8 3.2 3.600C20.5 16.8 18 19 15 19H9c-3 0-5.5-2.2-5.5-5.2 0-1.8 1.2-3.2 3.2-3.6 0-1.7 1.4-3.1 3.6-3.400C9.5 5 10.2 3.7 12 3z"/><path d="M9 14.500h.01M15 14.500h.01M10 16.800c1.2.8 2.8.8 4 0"/>') },
  { id: "absent",  label: "Меня не будет", color: "#64748b", svg: S('<circle cx="12" cy="12" r="9"/><path d="M9 9l6 6M15 9l-6 6"/>') },
];

// ── Права ────────────────────────────────────────────
export const myUid = () => currentUser?.uid || null;
export const isReserve = (cp) => !!cp && !!myUid() && (cp.reserve_uids || []).includes(myUid());
export const isMember  = (cp) => !!cp && !!myUid() && ((cp.member_uids || []).includes(myUid()) || isReserve(cp));   // резерв тоже имеет доступ в КП
export const isLiaison = (cp) => !!cp && !!myUid() && (cp.liaison_uids || []).includes(myUid());
export const liaisonNames = (cp) => (cp.members || []).filter((m) => (cp.liaison_uids || []).includes(m.uid)).map((m) => m.name);
export const canManage = (cp) => isAdmin() || isLiaison(cp);
export const canChat   = (cp) => isAdmin() || isMember(cp);
export const myCp = (list) => list.find(isMember) || null;

// ── Утилиты ──────────────────────────────────────────
export const safeUrl = (u) => {
  const s = String(u || "").trim();
  return /^https?:\/\/[^\s]+$/i.test(s) || /^\/(?!\/)[^\s]*$/.test(s) ? s : "";
};
export const hostOf = (u) => { try { return new URL(u, location.origin).hostname.replace(/^www\./, ""); } catch { return ""; } };
export const rid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);

// ── Чтение ───────────────────────────────────────────
const sortCps = (a, b) => (a.order ?? 1e9) - (b.order ?? 1e9) || String(a.name).localeCompare(String(b.name), "ru");

// Список КП маленький, поэтому читаем целиком; кэш в памяти + IndexedDB, свежие данные подтягиваются в фоне
const isParticipantOf = (c) => isAdmin() || (c.member_uids || []).includes(myUid()) || (c.reserve_uids || []).includes(myUid());
// Список КП читают все вошедшие. Закрытые данные (заявка на состав, ближайшие активности) лежат в cps/{id}/meta/state
// и подмешиваются только участникам и админу.
export const getCps = (force = false) => {
  const key = `cps:v3:${myUid()}`;
  if (force) invalidate(key);
  return cached(key, async () => {
    const list = (await getDocs(collection(db, "cps"))).docs.map((d) => ({ id: d.id, ...d.data() })).sort(sortCps);
    await Promise.all(list.filter(isParticipantOf).map(async (c) => {
      try { const m = await getDoc(doc(db, "cps", c.id, "meta", "state")); if (m.exists()) { c.pending_roster = m.data().pending_roster ?? null; c.upcoming = m.data().upcoming || []; } } catch {}
      // принятые совместные активности тоже попадают в «ближайшие» (запрос по одному полю — без составного индекса)
      try {
        const o = await getDocs(query(collection(db, "cps", c.id, "offers"), where("starts_at", ">", Date.now() - 36e5)));
        const joint = o.docs.map((d) => d.data()).filter((x) => x.status === "accepted").map((x) => ({ id: x.id, title: x.title, at: x.starts_at, joint: true }));
        if (joint.length) c.upcoming = [...(c.upcoming || []), ...joint].sort((a, b) => a.at - b.at);
      } catch {}
    }));
    return list;
  }, { ttl: 45_000, persist: true, swr: true });
};
export const refreshCps = () => getCps(true);

// Подтверждённый персонаж нужен, чтобы видеть список КП (админ и модератор — без проверки)
export async function hasApprovedCharacter() {
  if (isAdmin() || isModerator()) return true;
  const k = `tl_hc:${myUid()}`;
  try { if (sessionStorage.getItem(k) === "1") return true; } catch {}
  const s = await getDocs(query(collection(db, "characters"), where("user_id", "==", myUid())));
  const ok = s.docs.some((d) => { const c = d.data(); return c.status === "approved" || c.approved === true; });
  if (ok) try { sessionStorage.setItem(k, "1"); } catch {}
  return ok;
}

// ── Контакт для связи: кнопка вместо ссылки ──────────
const CI = (d) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
export const CONTACT_TYPES = {
  telegram: { label: "Telegram", color: "#2aabee", cta: "Написать в Telegram", hint: "@username", icon: CI('<path d="M22 2L11 13M22 2l-7 20-4-9-9-4z"/>') },
  vk:       { label: "VK",       color: "#2787f5", cta: "Написать во VK",        hint: "vk.com/id или короткое имя", icon: CI('<rect x="2.5" y="5" width="19" height="14" rx="5"/><path d="M7.5 9.500l2.2 5M12.5 14.500l2.3-5M10 12.500h2.3"/>') },
  discord:  { label: "Discord",  color: "#5865f2", cta: "Скопировать ник Discord", hint: "ваш ник в Discord", icon: CI('<rect x="2.5" y="6.5" width="19" height="11" rx="5.5"/><circle cx="8.8" cy="12" r="1.1"/><circle cx="15.2" cy="12" r="1.1"/>') },
  email:    { label: "E-mail",   color: "#f59e0b", cta: "Написать на e-mail", hint: "name@example.com", icon: CI('<rect x="3" y="5" width="18" height="14" rx="3"/><path d="M3 8l9 6 9-6"/>') },
};
const strip = (v) => String(v || "").trim().replace(/^https?:\/\//i, "").replace(/^(www\.)?(t\.me|telegram\.me|vk\.com|vk\.ru)\//i, "").replace(/^@/, "").replace(/\/+$/, "");
// Возвращает { ok, value, error } — значение приводится к короткому виду
export function normalizeContact(type, raw) {
  const v = strip(raw);
  if (!v) return { ok: false, error: "Укажите контакт" };
  if (type === "telegram") return /^[A-Za-z0-9_]{4,32}$/.test(v) ? { ok: true, value: v } : { ok: false, error: "Telegram: 4–32 символа, латиница, цифры и _" };
  if (type === "vk") return /^[A-Za-z0-9_.]{2,40}$/.test(v) ? { ok: true, value: v } : { ok: false, error: "VK: короткое имя или id123456" };
  if (type === "email") return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(raw).trim()) ? { ok: true, value: String(raw).trim() } : { ok: false, error: "Проверьте e-mail" };
  return v.length >= 2 && v.length <= 40 ? { ok: true, value: v } : { ok: false, error: "Ник: 2–40 символов" };
}
// Данные для кнопки: либо href (ссылка скрыта за кнопкой), либо copy (Discord)
export function contactInfo(cp) {
  let c = cp?.contact; if (!c) return null;
  if (typeof c === "string") return { type: "other", color: "#64748b", cta: "Связаться", title: "Скопировать контакт", icon: CONTACT_TYPES.discord.icon, copy: c };
  const t = CONTACT_TYPES[c.type]; if (!t || !c.value) return null;
  const href = { telegram: `https://t.me/${c.value}`, vk: `https://vk.com/${c.value}`, email: `mailto:${c.value}` }[c.type] || "";
  return { type: c.type, color: t.color, cta: "Связаться", title: t.cta, icon: t.icon, href, copy: href ? "" : c.value };
}

// Публичная сводка для главной (сами КП обычным игрокам не видны): stats/cps = { count, members }
export async function syncCpStats() {
  if (!isAdmin()) return;
  const list = await getCps(true);
  await setDoc(doc(db, "stats", "cps"), { count: list.length, members: list.reduce((n, c) => n + (c.member_uids?.length || 0), 0), updated_at: Date.now() });
}
export const getCpStats = () => cached("cp_stats:v1", async () => { const s = await getDoc(doc(db, "stats", "cps")); return s.exists() ? s.data() : { count: 0, members: 0 }; }, { ttl: 120_000, persist: true, swr: true });

export async function getLogos() {
  return cached("cp_logos:v1", async () => {
    const s = await getDoc(doc(db, "settings", "cp_logos"));
    return s.exists() ? (s.data().items || []) : [];
  }, { ttl: 300_000, persist: true, swr: true });
}
export async function saveLogos(items) {
  await setDoc(doc(db, "settings", "cp_logos"), { items, updated_at: Date.now() });
  invalidate("cp_logos:v1");
}

// Кандидаты в состав: одобренные персонажи (пользователей читает только админ, а персонажи видны всем вошедшим)
export function getCandidates() {
  return cached("cp_candidates:v1", async () => (await getDocs(collection(db, "characters"))).docs
    .map((d) => ({ id: d.id, ...d.data() }))
    .filter((c) => c.user_id && (c.status === "approved" || c.approved === true))
    .map((c) => ({ char_id: c.id, uid: c.user_id, name: c.name || "—" }))
    .sort((a, b) => a.name.localeCompare(b.name, "ru")), { ttl: 300_000 });
}

// ── КП: создание / правка ────────────────────────────
const cpRef = (id) => doc(db, "cps", id);
const now = () => Date.now();

export async function createCp({ name, logo, contact }) {
  const ref = await addDoc(collection(db, "cps"), {
    name, logo: logo || "", contact: contact || null, liaison_uids: [],
    members: [], member_uids: [], order: now(), created_at: now(), updated_at: now(),
  });
  await syncCpStats();
  return ref.id;
}
const META = ["pending_roster", "upcoming"];   // закрытая часть КП → cps/{id}/meta/state
export async function updateCp(id, patch) {
  const main = {}, meta = {};
  for (const [k, v] of Object.entries(patch)) (META.includes(k) ? meta : main)[k] = v;
  const jobs = [];
  if (Object.keys(main).length) jobs.push(updateDoc(cpRef(id), { ...main, updated_at: now() }));
  if (Object.keys(meta).length) jobs.push(setDoc(doc(db, "cps", id, "meta", "state"), { ...meta, updated_at: now() }, { merge: true }));
  await Promise.all(jobs);
  await refreshCps();
}
export async function deleteCp(id) { await deleteDoc(cpRef(id)); await syncCpStats(); }

// Модераторы КП (только админ): обычно один, но можно несколько; все должны быть среди участников
export const setLiaisons = (cp, uids) => updateCp(cp.id, { liaison_uids: [...new Set(uids)].filter((u) => (cp.member_uids || []).includes(u)) });
const keepLiaisons = (cp, uids) => (cp.liaison_uids || []).filter((u) => uids.includes(u));

// ── Состав и модерация ───────────────────────────────
const slim = (m) => ({ uid: m.uid, char_id: m.char_id || "", name: m.name });
export async function proposeRoster(cp, members, by, reserves = []) {
  const list = members.slice(0, MAX_MEMBERS).map(slim), main = new Set(list.map((m) => m.uid));
  const res = reserves.filter((m) => !main.has(m.uid)).slice(0, MAX_RESERVE).map(slim);
  const uids = list.map((m) => m.uid), ruids = res.map((m) => m.uid);
  if (isAdmin()) {   // админ применяет сразу
    await updateCp(cp.id, { members: list, member_uids: uids, reserves: res, reserve_uids: ruids, pending_roster: null, liaison_uids: keepLiaisons(cp, uids) });
    await syncCpStats();
    return "applied";
  }
  await updateCp(cp.id, { pending_roster: { members: list, member_uids: uids, reserves: res, reserve_uids: ruids, by_uid: myUid(), by_name: by || "", at: now() } });
  return "pending";
}
export const withdrawRoster = (cp) => updateCp(cp.id, { pending_roster: null });

export async function decideRoster(cp, approve, comment = "") {
  const p = cp.pending_roster; if (!p) return;
  if (approve) {
    await updateCp(cp.id, { members: p.members, member_uids: p.member_uids, reserves: p.reserves || [], reserve_uids: p.reserve_uids || [], pending_roster: null, liaison_uids: keepLiaisons(cp, p.member_uids) });
    await syncCpStats();
  } else await updateCp(cp.id, { pending_roster: null });
  await notifyUser(p.by_uid, {
    type: approve ? "mod_ok" : "mod_no",
    title: approve ? `Состав «${cp.name}» одобрен` : `Состав «${cp.name}» отклонён`,
    text: comment || (approve ? "Изменения вступили в силу." : "Изменения не приняты."),
    link: `/pages/cp.html?id=${cp.id}`,
  }, myUid());
}

// ── Контент вкладок ──────────────────────────────────
const col = (cpId, name) => collection(db, "cps", cpId, name);
export async function getPosts(cpId, tab, n = 60) {
  const s = await getDocs(query(col(cpId, tab), orderBy("ts", "desc"), limit(n)));
  return s.docs.map((d) => ({ id: d.id, ...d.data() }));
}
export async function savePost(cpId, tab, data, id = null) {
  const base = { ...data, updated_at: now() };
  if (id) { await updateDoc(doc(db, "cps", cpId, tab, id), base); return id; }
  const ref = await addDoc(col(cpId, tab), { ...base, ts: now(), reactions: {} });
  return ref.id;
}
export const deletePost = (cpId, tab, id) => deleteDoc(doc(db, "cps", cpId, tab, id));

// Ближайшие активности хранятся на самой КП: по ним главная и колокольчик считают таймеры без лишних запросов
export async function syncUpcoming(cp, activities) {
  const up = activities.filter((a) => a.starts_at && a.starts_at > now() - 3_600_000)
    .sort((a, b) => a.starts_at - b.starts_at).slice(0, 5).map((a) => ({ id: a.id, title: a.title, at: a.starts_at }));
  await updateCp(cp.id, { upcoming: up });
}
export const announceActivity = (cp, a, by) => notifyCp(cp.id, {
  type: "cp_activity", title: `${cp.name}: ${a.title}`,
  text: a.starts_at ? `Старт ${new Date(a.starts_at).toLocaleString("ru-RU", { day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" })}` : (a.text || "Новая активность"),
  link: `/pages/cp.html?id=${cp.id}#activities`,
}, by);

// ── Совместные активности между КП ───────────────────
// Предложение лежит копией в обеих КП. Принять или отклонить может Модератор КП получателя и админ; после принятия
// активность показывается в обеих КП, а уведомления уходят участникам обеих КП (если это было выбрано).
const fmtWhen = (ms) => ms ? new Date(ms).toLocaleString("ru-RU", { day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" }) : "";
const jointLink = (id) => `/pages/cp.html?id=${id}#activities`;
export async function getOffers(cpId, n = 60) {
  return (await getDocs(query(col(cpId, "offers"), orderBy("ts", "desc"), limit(n)))).docs.map((d) => ({ id: d.id, ...d.data() }));
}
export async function createOffer(from, to, data, byName) {
  const id = rid(), rec = { id, from_cp: from.id, from_name: from.name, to_cp: to.id, to_name: to.name, title: data.title, text: data.text || "",
    starts_at: data.starts_at, need: data.need || 12, notify: !!data.notify, status: "pending", by_uid: myUid(), by_name: byName, ts: now(), reactions: {} };
  const b = writeBatch(db);
  [from.id, to.id].forEach((cid) => b.set(doc(db, "cps", cid, "offers", id), rec));
  await b.commit();
  await notifyCp(to.id, { type: "cp_offer", title: `Предложение от «${from.name}»`, text: `${rec.title} · ${fmtWhen(rec.starts_at)}`, link: jointLink(to.id), audience: "mods", joint_id: id }, myUid());
  return rec;
}
export async function decideOffer(o, accept, byName) {
  const patch = { status: accept ? "accepted" : "declined", decided_by: myUid(), decided_by_name: byName || "", decided_at: now() };
  const b = writeBatch(db);
  [o.from_cp, o.to_cp].forEach((cid) => b.update(doc(db, "cps", cid, "offers", o.id), patch));
  await b.commit();
  await notifyCp(o.from_cp, { type: accept ? "mod_ok" : "mod_no", title: `КП «${o.to_name}» ${accept ? "приняла" : "отклонила"} предложение`, text: o.title, link: jointLink(o.from_cp), audience: "mods", joint_id: o.id }, myUid());
  if (accept && o.notify) {
    await Promise.all([o.from_cp, o.to_cp].map((cid) => notifyCp(cid, { type: "cp_activity", title: `Совместная активность: ${o.title}`, text: `«${o.from_name}» + «${o.to_name}» · старт ${fmtWhen(o.starts_at)}`, link: jointLink(cid), joint_id: o.id }, myUid())));
  }
  await refreshCps();
}
export async function cancelOffer(o) {
  const b = writeBatch(db);
  [o.from_cp, o.to_cp].forEach((cid) => b.update(doc(db, "cps", cid, "offers", o.id), { status: "cancelled", decided_by: myUid(), decided_by_name: "", decided_at: now() }));
  await b.commit();
}
export async function deleteOffer(o) {   // только админ
  const b = writeBatch(db);
  [o.from_cp, o.to_cp].forEach((cid) => b.delete(doc(db, "cps", cid, "offers", o.id)));
  await b.commit(); await refreshCps();
}

// ── Реакции ──────────────────────────────────────────
// Реакция хранится как { like: { uid: имя } } — так видно, кто поставил
export const rxEntries = (v) => Array.isArray(v) ? v.map((u) => [u, ""]) : Object.entries(v || {});
export async function toggleReaction(path, rid_, name, had) {
  await updateDoc(doc(db, ...path), { [`reactions.${rid_}.${myUid()}`]: had ? deleteField() : (name || "Участник") });
}

// ── Чат ──────────────────────────────────────────────
export const msgCol = (cpId) => col(cpId, "messages");
export const olderMessages = async (cpId, beforeTs, n = 50) => (await getDocs(query(msgCol(cpId), orderBy("ts", "desc"), startAfter(beforeTs), limit(n)))).docs.map((d) => ({ id: d.id, ...d.data() })).reverse();
export const lastMessage = async (cpId) => (await getDocs(query(msgCol(cpId), orderBy("ts", "desc"), limit(1)))).docs[0]?.data() || null;
export async function sendMessage(cpId, text, authorName) {
  return addDoc(msgCol(cpId), { text: text.trim().slice(0, 1000), author_uid: myUid(), author_name: authorName, ts: now(), reactions: {} });
}
export const deleteMessage = (cpId, id) => deleteDoc(doc(db, "cps", cpId, "messages", id));

// Имя автора: персонаж из состава, иначе логин (админ)
export async function myDisplayName(cp) {
  const m = [...(cp?.members || []), ...(cp?.reserves || [])].find((x) => x.uid === myUid());
  if (m) return m.name;
  const d = await getUserData(myUid());
  return d?.displayName || d?.username || (currentUser?.email || "").split("@")[0] || "Админ";
}
