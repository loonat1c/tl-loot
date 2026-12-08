// ====================================================
// votes.js — голосование за боссов следующего рейда
//
// Хранение:
//   settings/boss_vote            — текущее голосование (читают все, пишет админ)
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
import {
  doc, getDoc, setDoc, updateDoc, deleteDoc, collection, query, where,
  getDocs, onSnapshot, Timestamp, writeBatch,
} from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";

const POLL_REF = () => doc(db, "settings", "boss_vote");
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

function normalizePoll(d) {
  return {
    ...d,
    boss_ids:  Array.isArray(d.boss_ids) ? d.boss_ids : [],
    max_votes: Number(d.max_votes) || 1,
    winners:   Number(d.winners) || Number(d.max_votes) || 1,
    starts_ms: ts(d.starts_at),
    closes_ms: ts(d.closes_at),
  };
}

/** 'none' — голосования нет, 'open' — идёт, 'ended' — завершено */
export function pollState(poll, now = Date.now()) {
  if (!poll || !poll.poll_id) return "none";
  return now < poll.closes_ms ? "open" : "ended";
}

/** Новое голосование (старые голоса остаются в базе под прежним poll_id и в подсчёт не попадают) */
export async function startPoll({ title, boss_ids, max_votes, winners, closes_ms, uid }) {
  const now = Timestamp.now();
  const poll_id = Date.now().toString(36);
  await setDoc(POLL_REF(), {
    poll_id,
    title: title || "Боссы следующего рейда",
    boss_ids, max_votes, winners,
    starts_at: now,
    closes_at: Timestamp.fromMillis(closes_ms),
    created_by: uid || null,
    created_at: now.toDate().toISOString(),
    updated_at: now.toDate().toISOString(),
  });
  return poll_id;
}

/** Правка идущего (или завершённого) голосования: список боссов, лимиты, срок */
export async function updatePoll({ title, boss_ids, max_votes, winners, closes_ms }) {
  await updateDoc(POLL_REF(), {
    title: title || "Боссы следующего рейда",
    boss_ids, max_votes, winners,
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
 * rows: по каждому боссу из голосования — число голосов, доля, место.
 * Голоса за боссов, которых убрали из списка, не учитываются.
 * winners — боссы, прошедшие в рейд (при равенстве на границе проходят все равные: tie = true).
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
  const rows = poll.boss_ids.map((id) => ({ id, count: count.get(id) }));
  const sorted = [...rows].sort((a, b) => b.count - a.count);
  const cut = sorted[Math.min(poll.winners, sorted.length) - 1]?.count ?? 0;
  const top = sorted[0]?.count || 0;
  let place = 0, last = null;
  sorted.forEach((r, i) => { if (r.count !== last) { place = i + 1; last = r.count; } r.place = place; });
  const winnerIds = new Set(sorted.filter((r) => r.count > 0 && r.count >= cut).map((r) => r.id));
  return {
    rows: new Map(rows.map((r) => [r.id, { ...r, pct: voters ? r.count / voters : 0, rel: top ? r.count / top : 0 }])),
    place: new Map(sorted.map((r) => [r.id, r.place])),
    voters, total,
    winnerIds,
    tie: winnerIds.size > poll.winners,
  };
}
