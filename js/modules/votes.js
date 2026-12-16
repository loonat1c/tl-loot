// ====================================================
// votes.js — голосование за боссов следующего рейда
//
// Хранение:
//   settings/boss_vote            — текущее голосование (читают все, пишет админ)
//   settings/boss_vote_state      — бонусы боссов за пропуск + архив голосований (читают все, пишет админ)
//   boss_votes/{pollId}_{uid}     — ПРИВАТНЫЙ голос участника: кто голосовал и за кого.
//                                   Читает только сам участник и админ.
//   boss_ballots/{ballotId}       — АНОНИМНЫЙ бюллетень (poll_id + boss_ids, без имени и uid).
//                                   Его читают все: по нему считаются результаты.
//                                   Связь «бюллетень ↔ человек» хранится только в приватном голосе
//                                   (поле ballot_id), поэтому видна лишь админу.
//
// Время завершения хранится как Firestore Timestamp (UTC), а показывается и вводится
// по местному времени каждого участника (часовой пояс браузера).
// ====================================================

import { db } from "../firebase.js";
import { notifyAll } from "./notify.js";
import {
  doc, getDoc, setDoc, updateDoc, deleteDoc, collection, query, where,
  getDocs, onSnapshot, Timestamp, writeBatch,
} from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";

const POLL_REF  = () => doc(db, "settings", "boss_vote");
const STATE_REF = () => doc(db, "settings", "boss_vote_state");
const VOTES    = () => collection(db, "boss_votes");
const BALLOTS  = () => collection(db, "boss_ballots");

// ── Время (местное, по часовому поясу браузера) ──────
const pad2 = (n) => String(n).padStart(2, "0");

/** мс (UTC) → строка для <input type="datetime-local"> в местном времени */
export function toLocalInput(ms) {
  const d = new Date(ms);
  return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}T${pad2(d.getHours())}:${pad2(d.getMinutes())}`;
}

/** значение <input type="datetime-local"> (местное время) → мс (UTC); NaN, если пусто */
export function fromLocalInput(str) {
  const m = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/.exec(str || "");
  return m ? new Date(+m[1], +m[2] - 1, +m[3], +m[4], +m[5]).getTime() : NaN;
}

/** Дата и время в местном поясе; zone = true добавляет «GMT+5» и т.п. */
export const fmtLocal = (ms, opts = { day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" }, zone = false) =>
  new Date(ms).toLocaleString("ru-RU", zone ? { ...opts, timeZoneName: "short" } : opts);

/** Название часового пояса участника, например «Asia/Tashkent» */
export const localZone = () => Intl.DateTimeFormat().resolvedOptions().timeZone || "";

const ts = (v) => (v?.toMillis ? v.toMillis() : v ? new Date(v).getTime() : 0);

// ── Голосование ──────────────────────────────────────
/** Текущее голосование или null. Времена приведены к мс. */
export async function getPoll() {
  const snap = await getDoc(POLL_REF());
  return snap.exists() ? normalizePoll(snap.data()) : null;
}

export function watchPoll(cb, onError) {
  return onSnapshot(POLL_REF(), (s) => cb(s.exists() ? normalizePoll(s.data()) : null), onError);
}

/**
 * Правила справедливого распределения траев (одинаковые для всех, показываются на странице):
 *  SLOTS — траев в рейде по умолчанию; траи делятся между боссами пропорционально весу;
 *  вес босса = голоса + бонус; бонус = +STEP за каждое голосование, где за босса голосовали, а трая он не получил (максимум CAP);
 *  бонус действует только при наличии хотя бы одного голоса; сгорает, если за босса IDLE голосований подряд не голосовали.
 */
export const RULES = { SLOTS: 7, STEP: 1, CAP: 3, IDLE: 3 };

function normalizePoll(d) {
  const bonus = {};
  for (const [id, n] of Object.entries(d.bonus || {})) {
    const v = Math.min(RULES.CAP, Math.max(0, Math.floor(Number(n)) || 0));
    if (v) bonus[id] = v;
  }
  return {
    ...d,
    boss_ids:  Array.isArray(d.boss_ids) ? d.boss_ids : [],
    max_votes: Number(d.max_votes) || 1,
    winners:   Number(d.winners) || Number(d.max_votes) || 1,
    slots:     Math.max(0, Math.floor(Number(d.slots)) || 0),   // 0 — старое голосование без траев
    bonus,                                                       // снимок бонусов на момент запуска: { bossId: +N }
    starts_ms: ts(d.starts_at),
    closes_ms: ts(d.closes_at),
  };
}

/** 'none' — голосования нет, 'open' — идёт, 'ended' — завершено */
export function pollState(poll, now = Date.now()) {
  if (!poll || !poll.poll_id) return "none";
  return now < poll.closes_ms ? "open" : "ended";
}

/** Состояние бонусов и архив: { bonus: {id: {miss, idle}}, history: [...], last_applied } */
export async function getState() {
  const snap = await getDoc(STATE_REF());
  const d = snap.exists() ? snap.data() : {};
  return { bonus: d.bonus || {}, history: Array.isArray(d.history) ? d.history : [], last_applied: d.last_applied || null };
}

async function getBallots(pollId) {
  const s = await getDocs(query(BALLOTS(), where("poll_id", "==", pollId)));
  return s.docs.map((d) => ({ id: d.id, ...d.data() }));
}

/** Запись для архива: итог завершённого голосования */
function archiveEntry(poll, t, names = {}) {
  const rows = [...t.rows.values()]
    .sort((a, b) => b.slots - a.slots || b.weight - a.weight || b.count - a.count)
    .map((r) => ({ id: r.id, name: names[r.id] || "", votes: r.count, bonus: r.bonus, weight: r.weight, quota: Math.round(r.quota * 100) / 100, slots: r.slots, x: r.extra ? 1 : 0 }));
  return { poll_id: poll.poll_id, title: poll.title || "", starts_ms: poll.starts_ms, closes_ms: poll.closes_ms, slots: poll.slots, voters: t.voters, total: t.total, W: t.W, rows };
}

/** Счётчики бонусов после завершённого голосования poll (t — его итог) */
export function advance(cur, poll, t) {
  const next = {};
  for (const id of new Set([...Object.keys(cur), ...poll.boss_ids])) {
    const c = cur[id] || { miss: 0, idle: 0 };
    const r = t.rows.get(id);
    if (r && r.count > 0) {
      if (r.slots > 0) continue;                                                   // получил трай — бонус обнуляется
      next[id] = { miss: Math.min(RULES.CAP, (c.miss || 0) + RULES.STEP), idle: 0 };  // голосовали, но трая нет — +бонус
    } else if (c.miss > 0) {
      const idle = (c.idle || 0) + 1;                                              // за босса не голосовали — идёт отсчёт до сгорания
      if (idle < RULES.IDLE) next[id] = { miss: c.miss, idle };
    }
  }
  return next;
}

/** Нужно ли «закрыть» завершённое голосование (записать в архив и пересчитать бонусы) перед новым */
const needsFinalize = (prev, state) => !!prev && prev.slots > 0 && pollState(prev) === "ended" && state.last_applied !== prev.poll_id;

/** Какие счётчики будут к следующему голосованию (для предпросмотра в панели админа) */
export function project(state, prev, t) {
  return prev && t && needsFinalize(prev, state) ? advance(state.bonus, prev, t) : state.bonus;
}

/**
 * Новое голосование. Если предыдущее завершено по новым правилам — его итоги уходят в архив,
 * а бонусы боссов пересчитываются. edits — ручные правки бонусов { bossId: N } (0 — убрать).
 */
export async function startPoll({ title, boss_ids, max_votes, slots, closes_ms, uid, names = {}, edits = {} }) {
  const [state, prevSnap] = await Promise.all([getState(), getDoc(POLL_REF())]);
  const prev = prevSnap.exists() ? normalizePoll(prevSnap.data()) : null;
  let counters = state.bonus, history = state.history, last = state.last_applied;
  if (needsFinalize(prev, state)) {
    const t = tally(prev, await getBallots(prev.poll_id));
    counters = advance(counters, prev, t);
    history = [archiveEntry(prev, t, names), ...history].slice(0, 300);
    last = prev.poll_id;
  }
  counters = { ...counters };
  for (const [id, n] of Object.entries(edits)) {
    const v = Math.min(RULES.CAP, Math.max(0, Math.floor(Number(n)) || 0));
    if (v) counters[id] = { miss: v, idle: 0 }; else delete counters[id];
  }
  const bonus = {};
  for (const id of boss_ids) { const m = counters[id]?.miss; if (m > 0) bonus[id] = Math.min(RULES.CAP, m); }

  const now = Timestamp.now();
  const poll_id = Date.now().toString(36);
  const batch = writeBatch(db);
  batch.set(STATE_REF(), { bonus: counters, history, last_applied: last, updated_at: now.toDate().toISOString() });
  batch.set(POLL_REF(), {
    poll_id,
    title: title || "Боссы следующего рейда",
    boss_ids, max_votes, slots, winners: slots, bonus,
    starts_at: now,
    closes_at: Timestamp.fromMillis(closes_ms),
    created_by: uid || null,
    created_at: now.toDate().toISOString(),
    updated_at: now.toDate().toISOString(),
  });
  await batch.commit();
  notifyAll({ type: "vote", title: "Началось голосование за боссов", text: `${title || "Боссы следующего рейда"} · до ${new Date(closes_ms).toLocaleString("ru-RU", { day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" })}`, link: "/pages/vote.html" }, uid);
  return poll_id;
}

/** Правка идущего (или завершённого) голосования: список боссов, лимиты, срок. Бонусы не меняются. */
export async function updatePoll({ title, boss_ids, max_votes, slots, closes_ms }) {
  await updateDoc(POLL_REF(), {
    title: title || "Боссы следующего рейда",
    boss_ids, max_votes, slots, winners: slots,
    closes_at: Timestamp.fromMillis(closes_ms),
    updated_at: new Date().toISOString(),
  });
}

export async function endPollNow() {
  await updateDoc(POLL_REF(), { closes_at: Timestamp.now(), updated_at: new Date().toISOString() });
}

export async function deletePoll() {
  await deleteDoc(POLL_REF());
}

// ── Голоса ───────────────────────────────────────────
/** Анонимные бюллетени — по ним считаются результаты (читают все) */
export function watchBallots(pollId, cb, onError) {
  return onSnapshot(
    query(BALLOTS(), where("poll_id", "==", pollId)),
    (s) => cb(s.docs.map((d) => ({ id: d.id, ...d.data() }))),
    onError,
  );
}

/** Приватные голоса с именами — только для админа */
export function watchVoters(pollId, cb, onError) {
  return onSnapshot(
    query(VOTES(), where("poll_id", "==", pollId)),
    (s) => cb(s.docs.map((d) => ({ id: d.id, ...d.data() }))),
    onError,
  );
}

export async function getMyVote(pollId, uid) {
  const snap = await getDoc(doc(db, "boss_votes", `${pollId}_${uid}`));
  return snap.exists() ? snap.data() : null;
}

const newBallotId = () => (crypto.randomUUID ? crypto.randomUUID().replace(/-/g, "") : Date.now().toString(36) + Math.random().toString(36).slice(2, 14).padEnd(12, "0"));

/** Отдать или изменить голос. Повторный вызов перезаписывает прежний выбор. */
export async function submitVote({ poll, uid, character, boss_ids }) {
  const now = new Date().toISOString();
  const id = `${poll.poll_id}_${uid}`;
  const prev = await getDoc(doc(db, "boss_votes", id));
  const prevData = prev.exists() ? prev.data() : null;
  const ballot_id = prevData?.ballot_id || newBallotId();
  const batch = writeBatch(db);
  batch.set(doc(db, "boss_votes", id), {
    poll_id: poll.poll_id,
    user_id: uid,
    character_id: character.id,
    character_name: character.name || "",
    ballot_id,
    boss_ids,
    created_at: prevData?.created_at || now,
    updated_at: now,
  });
  batch.set(doc(db, "boss_ballots", ballot_id), { poll_id: poll.poll_id, boss_ids });
  await batch.commit();
}

export async function removeVote(pollId, uid) {
  const ref = doc(db, "boss_votes", `${pollId}_${uid}`);
  const snap = await getDoc(ref);
  if (!snap.exists()) return;
  const batch = writeBatch(db);
  batch.delete(ref);
  if (snap.data().ballot_id) batch.delete(doc(db, "boss_ballots", snap.data().ballot_id));
  await batch.commit();
}

/**
 * Админ: голоса, поданные до перехода на анонимные бюллетени (без ballot_id), получают бюллетень.
 * Повторный запуск безопасен. Возвращает число перенесённых голосов.
 */
export async function migrateLegacyVotes(votes) {
  const legacy = votes.filter((v) => !v.ballot_id && Array.isArray(v.boss_ids) && v.boss_ids.length);
  for (let i = 0; i < legacy.length; i += 200) {
    const batch = writeBatch(db);
    for (const v of legacy.slice(i, i + 200)) {
      const ballot_id = newBallotId();
      batch.update(doc(db, "boss_votes", v.id), { ballot_id });
      batch.set(doc(db, "boss_ballots", ballot_id), { poll_id: v.poll_id, boss_ids: v.boss_ids });
    }
    await batch.commit();
  }
  return legacy.length;
}

// ── Допуск: хотя бы один одобренный персонаж ─────────
const statusOf = (c) => c.status || (c.approved === true ? "approved" : "pending");

export async function getApprovedCharacter(uid) {
  const snap = await getDocs(query(collection(db, "characters"), where("user_id", "==", uid)));
  const list = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
  const ok = list.filter((c) => statusOf(c) === "approved");
  ok.sort((a, b) => String(a.created_at || "").localeCompare(String(b.created_at || "")));
  return { approved: ok[0] || null, total: list.length };
}

// ── Подсчёт ──────────────────────────────────────────
/**
 * Траи делятся пропорционально весу (метод наибольших остатков), вес = голоса + бонус.
 * Расчёт целочисленный и детерминированный: у всех клиентов результат совпадает.
 * При равных остатках выигрывает босс с большим бонусом, затем с большим числом голосов.
 */
function allocate(poll, rows) {
  const items = rows.map((r, idx) => {
    const pending = poll.bonus[r.id] || 0;
    const bonus = r.count > 0 ? pending : 0;          // бонус работает только если за босса есть хотя бы один голос
    return { ...r, idx, pending, bonus, weight: r.count + bonus, slots: 0, extra: false, quota: 0 };
  });
  const W = items.reduce((n, r) => n + r.weight, 0);
  if (W > 0) {
    let left = poll.slots;
    for (const r of items) {
      const num = poll.slots * r.weight;
      r.slots = Math.floor(num / W); r.quota = num / W; r.rem = num % W;
      left -= r.slots;
    }
    const order = items.filter((r) => r.weight > 0).sort((a, b) => b.rem - a.rem || b.bonus - a.bonus || b.count - a.count || a.idx - b.idx);
    for (const r of order) { if (left <= 0) break; r.slots++; r.extra = true; left--; }
  }
  return { items, W };
}

/**
 * rows: по каждому боссу — голоса, бонус, вес, точная доля, траи, доля, место.
 * Голоса за боссов, которых убрали из списка, не учитываются.
 * Старые голосования (без slots) считаются по-прежнему: в рейд идут боссы с лучшим числом голосов.
 */
export function tally(poll, votes) {
  const allowed = new Set(poll.boss_ids);
  const count = new Map(poll.boss_ids.map((id) => [id, 0]));
  let voters = 0, total = 0;
  for (const v of votes) {
    const ids = [...new Set((v.boss_ids || []).filter((id) => allowed.has(id)))];
    if (!ids.length) continue;
    voters++;
    for (const id of ids) { count.set(id, count.get(id) + 1); total++; }
  }
  const base = poll.boss_ids.map((id) => ({ id, count: count.get(id) }));

  if (poll.slots > 0) {
    const { items, W } = allocate(poll, base);
    const sorted = [...items].sort((a, b) => b.weight - a.weight || b.count - a.count || a.idx - b.idx);
    const top = sorted[0]?.weight || 0;
    let place = 0, last = null;
    sorted.forEach((r, i) => { if (r.weight !== last) { place = i + 1; last = r.weight; } r.place = place; });
    return {
      mode: "slots", slots: poll.slots, W, voters, total, tie: false,
      rows: new Map(items.map((r) => [r.id, { ...r, pct: W ? r.weight / W : 0, rel: top ? r.weight / top : 0, relV: top ? r.count / top : 0, relB: top ? r.bonus / top : 0 }])),
      place: new Map(sorted.map((r) => [r.id, r.place])),
      winnerIds: new Set(items.filter((r) => r.slots > 0).map((r) => r.id)),
    };
  }

  const rows = base;
  const sorted = [...rows].sort((a, b) => b.count - a.count);
  const cut = sorted[Math.min(poll.winners, sorted.length) - 1]?.count ?? 0;
  const top = sorted[0]?.count || 0;
  let place = 0, last = null;
  sorted.forEach((r, i) => { if (r.count !== last) { place = i + 1; last = r.count; } r.place = place; });
  const winnerIds = new Set(sorted.filter((r) => r.count > 0 && r.count >= cut).map((r) => r.id));
  return {
    mode: "legacy", slots: 0, W: total, voters, total,
    rows: new Map(rows.map((r) => [r.id, { ...r, bonus: 0, pending: 0, weight: r.count, quota: 0, slots: 0, extra: false, pct: voters ? r.count / voters : 0, rel: top ? r.count / top : 0, relV: top ? r.count / top : 0, relB: 0 }])),
    place: new Map(sorted.map((r) => [r.id, r.place])),
    winnerIds,
    tie: winnerIds.size > poll.winners,
  };
}
