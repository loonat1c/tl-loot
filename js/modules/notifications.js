// ====================================================
// notifications.js — колокольчик в навбаре
//
// Источники (см. notify.js): broadcasts, inbox/{uid}/items, cps/{id}/events для КП пользователя,
// плюс «вычисляемые»: для админа — заявки на модерацию составов. Напоминаний о старте нет: активность попадает в ленту один раз, при создании (название и время).
// Скорость: список лежит в localStorage, новые записи подтягиваются инкрементально (ts > последней),
// опрос раз в ~75 с только у видимой вкладки; пустой ответ стоит 1 чтение на источник.
// ====================================================

import { db } from "../firebase.js";
import { currentUser, isAdmin } from "./auth.js";
import { getCps } from "./cp.js";
import { cached } from "./cache.js";
import { collection, doc, getDoc, getDocs, setDoc, deleteDoc, query, orderBy, where, limit }
  from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";

const POLL_MS = 75_000, KEEP_MS = 14 * 864e5, MAX = 60;
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const I = (d) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const ICONS = {
  vote:        I('<path d="M9 11l3 3 8-8"/><path d="M20 12v7a2 2 0 01-2 2H6a2 2 0 01-2-2V7a2 2 0 012-2h9"/>'),
  raid_done:   I('<path d="M14.5 17.5L3 6V3h3l11.5 11.5"/><path d="M13 19l6-6"/><path d="M16 16l4 4"/><path d="M14.5 6.5L18 3h3v3l-3.5 3.5"/>'),
  cp_activity: I('<rect x="3" y="4" width="18" height="17" rx="3"/><path d="M8 2v4M16 2v4M3 10h18"/>'),
  timer:       I('<circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 2M9 2h6"/>'),
  mod_ok:      I('<circle cx="12" cy="12" r="9"/><path d="M8 12.5l2.8 2.8L16 9.5"/>'),
  mod_no:      I('<circle cx="12" cy="12" r="9"/><path d="M9 9l6 6M15 9l-6 6"/>'),
  cp_offer:    I('<path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 00-3-3.9M16 3.1a4 4 0 010 7.8"/>'),
  moderation:  I('<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="M9 12l2 2 4-4"/>'),
  info:        I('<circle cx="12" cy="12" r="9"/><path d="M12 8h.01M11 12h1v5h1"/>'),
};
const TONE = { vote: "a", raid_done: "g", cp_activity: "a", timer: "w", mod_ok: "g", mod_no: "r", cp_offer: "w", moderation: "w", info: "a" };

let uid = null, st = null, cps = [], pendChars = [], timer = 0, lastSync = 0, open = false, booted = false, filter = "all";
const KEY = () => `tl_ntf_v1:${uid}`;
const load = () => { try { return JSON.parse(localStorage.getItem(KEY())) || null; } catch { return null; } };
const save = () => { try { localStorage.setItem(KEY(), JSON.stringify(st)); } catch {} };

// ── Прочитанность: watermark read_at + точечные read_ids; синхронизируется документом inbox/{uid} ──
const isRead = (n) => n.ts <= st.read_at || st.read_ids.includes(n.id);
let pushT = 0;
const pushRead = () => { clearTimeout(pushT); pushT = setTimeout(() => setDoc(doc(db, "inbox", uid), { read_at: st.read_at, read_ids: st.read_ids.slice(-120) }, { merge: true }).catch(() => {}), 800); };

// ── Сбор ─────────────────────────────────────────────
const fetchSince = async (ref, since) => {
  const q = since ? query(ref, where("ts", ">", since), orderBy("ts", "desc"), limit(40)) : query(ref, orderBy("ts", "desc"), limit(25));
  return (await getDocs(q)).docs.map((d) => ({ id: d.id, ...d.data() }));
};

async function sync() {
  if (!uid) return;
  lastSync = Date.now();
  const first = !st.synced;
  if (first) {   // состояние чтения с другого устройства
    try {
      const r = await getDoc(doc(db, "inbox", uid));
      if (r.exists()) { st.read_at = Math.max(st.read_at, r.data().read_at || 0); st.read_ids = [...new Set([...st.read_ids, ...(r.data().read_ids || [])])]; }
    } catch {}
  }
  try { cps = await getCps(); } catch { cps = []; }
  // Заявки персонажей на модерацию — только админу (одно небольшое кэшированное чтение)
  try { pendChars = isAdmin() ? await cached("ntf_pend_chars", async () => (await getDocs(query(collection(db, "characters"), where("status", "==", "pending")))).docs.map((d) => ({ id: d.id, name: d.data().name || "—" })), { ttl: 60_000 }) : []; } catch { pendChars = []; }
  const mine = cps.filter((c) => (c.member_uids || []).includes(uid) || (c.reserve_uids || []).includes(uid)).map((c) => c.id);
  const modOf = new Set(cps.filter((c) => (c.liaison_uids || []).includes(uid)).map((c) => c.id));   // события «только для модераторов КП»
  const jobs = [
    ["b", fetchSince(collection(db, "broadcasts"), st.since.b)],
    ["u", fetchSince(collection(db, "inbox", uid, "items"), st.since.u)],
    ...mine.map((id) => [id, fetchSince(collection(db, "cps", id, "events"), st.since[id])]),
  ];
  const res = await Promise.allSettled(jobs.map((j) => j[1]));
  const fresh = [];
  res.forEach((r, i) => {
    if (r.status !== "fulfilled") return;
    const k = jobs[i][0], rows = r.value.map((n) => ({ ...n, src: k === "b" ? "b" : k === "u" ? "u" : "c:" + k, id: (k === "b" ? "b:" : k === "u" ? "u:" : "c:") + n.id }));
    if (rows.length) st.since[k] = Math.max(st.since[k] || 0, ...rows.map((n) => n.ts));
    fresh.push(...rows.filter((n) => n.audience !== "mods" || modOf.has(k)));
  });
  const known = new Set(st.items.map((n) => n.id));
  const added = fresh.filter((n) => !known.has(n.id));
  st.items = [...added, ...st.items].filter((n) => n.ts > Date.now() - KEEP_MS).sort((a, b) => b.ts - a.ts).slice(0, MAX);
  st.synced = true; save();
  paint();
  if (!first) added.filter((n) => !isRead(n)).slice(0, 2).forEach(toast);
  if (added.length && !first) ring();
}

// Вычисляемые элементы для админа: всё, что ждёт модерации. Время появления запоминаем, чтобы «прочитано» не сбрасывалось.
const firstSeen = (id) => ((st.dseen ||= {})[id] ||= Date.now());
function derived() {
  if (!isAdmin()) return [];
  const out = [];
  cps.forEach((c) => {
    const p = c.pending_roster; if (!p) return;
    out.push({ id: `pend:${c.id}:${p.at}`, type: "moderation", src: "d", ts: p.at, title: `Состав «${c.name}» ждёт модерации`, text: `Предложил ${p.by_name || "Модератор КП"}`, link: `/pages/cp.html?id=${c.id}#members` });
  });
  if (pendChars.length) {
    const id = `pc:${pendChars.length}:${[...pendChars].map((x) => x.id).sort()[0]}`;
    out.push({ id, type: "moderation", src: "d", ts: firstSeen(id), title: `Заявки на модерацию: ${pendChars.length}`, text: pendChars.slice(0, 3).map((x) => x.name).join(", ") + (pendChars.length > 3 ? " и др." : ""), link: "/pages/admin.html" });
  }
  return out;
}
const all = () => [...derived(), ...st.items].sort((a, b) => b.ts - a.ts);
const unread = () => all().filter((n) => !isRead(n));

// ── Отрисовка ────────────────────────────────────────
const ago = (ts) => { const s = Math.max(0, (Date.now() - ts) / 1000); return s < 60 ? "только что" : s < 3600 ? `${Math.floor(s / 60)} мин назад` : s < 86400 ? `${Math.floor(s / 3600)} ч назад` : new Date(ts).toLocaleDateString("ru-RU", { day: "numeric", month: "short" }); };
let panel;
function paint() {
  const u = unread().length, b = document.querySelector("#nav-bell .bell-badge");
  if (b) { b.textContent = u > 9 ? "9+" : u || ""; b.classList.toggle("on", u > 0); }
  document.getElementById("nav-bell")?.classList.toggle("has", u > 0);
  if (open) renderList();
}
function renderList() {
  if (!panel) return;
  const list = all().filter((n) => filter === "all" || !isRead(n));
  panel.querySelector(".ntf-list").innerHTML = list.length ? list.map((n, i) => `
    <button class="ntf-it ${isRead(n) ? "" : "new"} t-${TONE[n.type] || "a"}" data-id="${esc(n.id)}" style="--i:${Math.min(i, 9)}">
      <span class="ntf-ic">${ICONS[n.type] || ICONS.info}</span>
      <span class="ntf-tx"><b>${esc(n.title)}</b>${n.text ? `<small>${esc(n.text)}</small>` : ""}<em>${esc(ago(n.ts))}</em></span>
      <i class="ntf-dot"></i>
    </button>`).join("") : `<div class="ntf-empty">${I('<path d="M18 8a6 6 0 10-12 0c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.7 21a2 2 0 01-3.4 0"/>')}<p>${filter === "all" ? "Пока ничего нового" : "Всё прочитано"}</p></div>`;
  panel.querySelectorAll(".ntf-tab").forEach((t) => t.classList.toggle("on", t.dataset.f === filter));
}

function ensurePanel() {
  if (panel) return;
  if (!document.querySelector('link[href$="notifications.css"]')) {
    const l = document.createElement("link"); l.rel = "stylesheet"; l.href = "/css/notifications.css"; document.head.appendChild(l);
  }
  panel = document.createElement("div");
  panel.className = "ntf"; panel.id = "ntf"; panel.setAttribute("role", "dialog"); panel.setAttribute("aria-label", "Уведомления");
  panel.innerHTML = `<div class="ntf-head"><h3>Уведомления</h3><button class="ntf-all" type="button">Прочитать все</button></div>
    <div class="ntf-tabs"><button class="ntf-tab on" data-f="all" type="button">Все</button><button class="ntf-tab" data-f="new" type="button">Непрочитанные</button></div>
    <div class="ntf-list"></div>`;
  document.body.appendChild(panel);
  const scrim = document.createElement("div"); scrim.className = "ntf-scrim"; scrim.id = "ntf-scrim"; document.body.appendChild(scrim);
  scrim.addEventListener("click", () => toggle(false));
  panel.querySelector(".ntf-all").addEventListener("click", () => { st.read_at = Date.now(); st.read_ids = []; save(); pushRead(); paint(); });
  panel.querySelector(".ntf-tabs").addEventListener("click", (e) => { const t = e.target.closest(".ntf-tab"); if (t) { filter = t.dataset.f; renderList(); } });
  panel.querySelector(".ntf-list").addEventListener("click", (e) => {
    const b = e.target.closest(".ntf-it"); if (!b) return;
    const n = all().find((x) => x.id === b.dataset.id); if (!n) return;
    if (!isRead(n)) { st.read_ids.push(n.id); st.read_ids = st.read_ids.slice(-150); save(); pushRead(); paint(); }
    if (n.link) { toggle(false); location.href = n.link; }
  });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && open) toggle(false); });
}

function toggle(force) {
  ensurePanel();
  open = force ?? !open;
  panel.classList.toggle("on", open);
  document.getElementById("ntf-scrim")?.classList.toggle("on", open);
  document.getElementById("nav-bell")?.setAttribute("aria-expanded", String(open));
  if (open) { renderList(); if (Date.now() - lastSync > 20_000) sync().catch(() => {}); }
}

function ring() {
  const b = document.getElementById("nav-bell"); if (!b || reduce) return;
  b.classList.remove("ring"); void b.offsetWidth; b.classList.add("ring");
}
function toast(n) {
  ensurePanel();
  let box = document.getElementById("ntf-toasts");
  if (!box) { box = document.createElement("div"); box.id = "ntf-toasts"; box.className = "ntf-toasts"; document.body.appendChild(box); }
  const el = document.createElement("button");
  el.type = "button"; el.className = `ntf-toast t-${TONE[n.type] || "a"}`;
  el.innerHTML = `<span class="ntf-ic">${ICONS[n.type] || ICONS.info}</span><span class="ntf-tx"><b>${esc(n.title)}</b>${n.text ? `<small>${esc(n.text)}</small>` : ""}</span>`;
  el.addEventListener("click", () => { if (n.link) location.href = n.link; });
  box.appendChild(el);
  setTimeout(() => { el.classList.add("out"); setTimeout(() => el.remove(), 400); }, 6500);
}

// ── Запуск (после отрисовки навбара) ─────────────────
export function initNotifications() {
  const btn = document.getElementById("nav-bell");
  if (!btn || !currentUser) return;
  uid = currentUser.uid;
  if (booted) return; booted = true;

  const created = Date.parse(currentUser.metadata?.creationTime || "") || 0;
  st = load() || { items: [], since: {}, read_at: Math.max(created, Date.now() - 3 * 864e5), read_ids: [], synced: false };
  btn.addEventListener("click", (e) => { e.stopPropagation(); toggle(); });
  document.addEventListener("click", (e) => { if (open && !e.target.closest("#ntf, #nav-bell")) toggle(false); });
  paint();   // мгновенно из кэша

  const tick = () => { if (!document.hidden && Date.now() - lastSync > POLL_MS - 5000) sync().catch((e) => console.warn("sync:", e?.message || e)); };
  sync().catch((e) => console.warn("sync:", e?.message || e));
  timer = setInterval(tick, POLL_MS);
  document.addEventListener("visibilitychange", () => { if (!document.hidden && Date.now() - lastSync > 30_000) tick(); });
}

// Удаление собственных старых уведомлений (на будущее: чистка из интерфейса)
export const removeMine = (id) => deleteDoc(doc(db, "inbox", uid, "items", id));
