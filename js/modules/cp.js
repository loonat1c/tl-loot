// ====================================================
// cp.js — КП (констант-пати): данные, права, действия
//
// cps/{id}                   — name, logo, contact, liaison_uids[], members[{uid,char_id,name}], member_uids[],
//                              pending_roster{members,member_uids,by_uid,by_name,at}|null, upcoming[{id,title,at}]
// cps/{id}/activities|builds|tips/{id} — контент вкладок (reactions: { like: { uid: имя }, ... })
// cps/{id}/messages/{id}     — чат (только участники и админ)
// cps/{id}/events/{id}       — уведомления участникам (см. notify.js)
// settings/cp_logos          — { items: [{ id, url, label }] } — заготовленные логотипы (пишет админ)
// ====================================================

import { db } from "../firebase.js";
import { currentUser, isAdmin, getUserData } from "./auth.js";
import { cached, invalidate } from "./cache.js";
import { notifyCp, notifyUser } from "./notify.js";
import {
  collection, doc, getDoc, getDocs, addDoc, setDoc, updateDoc, deleteDoc, query, orderBy, limit,
  deleteField, where,
} from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";

export const MAX_MEMBERS = 6;
export const TABS = { activities: "activities", builds: "builds", tips: "tips" };

// Реакции: строгие линейные иконки, без эмодзи
const S = (d) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
export const REACTIONS = [
  { id: "like",  label: "Нравится", color: "#3b82f6", svg: S('<path d="M7 11v9H4v-9zM7 11l4-8c1.5 0 2.5 1 2.5 2.5V9H19a2 2 0 012 2.3l-1.2 7A2 2 0 0117.8 20H7"/>') },
  { id: "heart", label: "Сердце",   color: "#f43f5e", svg: S('<path d="M12 20s-8-4.6-8-10.5A4.5 4.5 0 0112 7a4.5 4.5 0 018 2.5C20 15.4 12 20 12 20z"/>') },
  { id: "fire",  label: "Огонь",    color: "#f97316", svg: S('<path d="M12 22c4 0 7-2.7 7-6.5 0-3-2-5-3.5-6.5C15 11 14 12 13 12c0-4-1-7-4-9 0 3-5 5.5-5 12 0 4 3.5 7 8 7z"/>') },
  { id: "check", label: "Принято",  color: "#22c55e", svg: S('<circle cx="12" cy="12" r="9"/><path d="M8 12.5l2.8 2.8L16 9.5"/>') },
  { id: "star",  label: "Звезда",   color: "#eab308", svg: S('<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/>') },
];

// ── Права ────────────────────────────────────────────
export const myUid = () => currentUser?.uid || null;
export const isMember  = (cp) => !!cp && !!myUid() && (cp.member_uids || []).includes(myUid());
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
// КП приватны: админ видит все, остальные — только те, где они состоят (запрос обязан повторять условие правил)
export const getCps = (force = false) => {
  const key = `cps:v2:${myUid()}`;
  if (force) invalidate(key);
  return cached(key, async () => {
    const base = collection(db, "cps");
    const q = isAdmin() ? base : query(base, where("member_uids", "array-contains", myUid()));
    return (await getDocs(q)).docs.map((d) => ({ id: d.id, ...d.data() })).sort(sortCps);
  }, { ttl: 45_000, persist: true, swr: true });
};
export const refreshCps = () => getCps(true);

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
    name, logo: logo || "", contact: contact || "", liaison_uids: [],
    members: [], member_uids: [], pending_roster: null, upcoming: [], order: now(), created_at: now(), updated_at: now(),
  });
  await syncCpStats();
  return ref.id;
}
export async function updateCp(id, patch) { await updateDoc(cpRef(id), { ...patch, updated_at: now() }); await refreshCps(); }
export async function deleteCp(id) { await deleteDoc(cpRef(id)); await syncCpStats(); }

// Модераторы КП (только админ): обычно один, но можно несколько; все должны быть среди участников
export const setLiaisons = (cp, uids) => updateCp(cp.id, { liaison_uids: [...new Set(uids)].filter((u) => (cp.member_uids || []).includes(u)) });
const keepLiaisons = (cp, uids) => (cp.liaison_uids || []).filter((u) => uids.includes(u));

// ── Состав и модерация ───────────────────────────────
const slim = (m) => ({ uid: m.uid, char_id: m.char_id || "", name: m.name });
export async function proposeRoster(cp, members, by) {
  const list = members.slice(0, MAX_MEMBERS).map(slim);
  if (isAdmin()) {   // админ применяет сразу
    const uids = list.map((m) => m.uid);
    await updateCp(cp.id, { members: list, member_uids: uids, pending_roster: null, liaison_uids: keepLiaisons(cp, uids) });
    await syncCpStats();
    return "applied";
  }
  await updateCp(cp.id, { pending_roster: { members: list, member_uids: list.map((m) => m.uid), by_uid: myUid(), by_name: by || "", at: now() } });
  return "pending";
}
export const withdrawRoster = (cp) => updateCp(cp.id, { pending_roster: null });

export async function decideRoster(cp, approve, comment = "") {
  const p = cp.pending_roster; if (!p) return;
  if (approve) {
    await updateCp(cp.id, { members: p.members, member_uids: p.member_uids, pending_roster: null, liaison_uids: keepLiaisons(cp, p.member_uids) });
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

// ── Реакции ──────────────────────────────────────────
// Реакция хранится как { like: { uid: имя } } — так видно, кто поставил
export const rxEntries = (v) => Array.isArray(v) ? v.map((u) => [u, ""]) : Object.entries(v || {});
export async function toggleReaction(path, rid_, name, had) {
  await updateDoc(doc(db, ...path), { [`reactions.${rid_}.${myUid()}`]: had ? deleteField() : (name || "Участник") });
}

// ── Чат ──────────────────────────────────────────────
export const msgCol = (cpId) => col(cpId, "messages");
export const lastMessage = async (cpId) => (await getDocs(query(msgCol(cpId), orderBy("ts", "desc"), limit(1)))).docs[0]?.data() || null;
export async function sendMessage(cpId, text, authorName) {
  return addDoc(msgCol(cpId), { text: text.trim().slice(0, 1000), author_uid: myUid(), author_name: authorName, ts: now(), reactions: {} });
}
export const deleteMessage = (cpId, id) => deleteDoc(doc(db, "cps", cpId, "messages", id));

// Имя автора: персонаж из состава, иначе логин (админ)
export async function myDisplayName(cp) {
  const m = (cp?.members || []).find((x) => x.uid === myUid());
  if (m) return m.name;
  const d = await getUserData(myUid());
  return d?.displayName || d?.username || (currentUser?.email || "").split("@")[0] || "Админ";
}
