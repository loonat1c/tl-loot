// ====================================================
// raids.js — рейды v2: сессия, предметы, заявки, ролл, итоги
//
// raids/{id}                 — сессия: date, notes, phase, drops[], participant_ids[]
// raids/{id}/bids/{charId}   — заявка игрока: priorities[], attic[] (до 2, запасные), ready
// raids/{id}/result/final    — зафиксированный результат ролла (пишется один раз)
//
// phase: registration → locked → done
//   registration — игроки ставят приоритеты и жмут «Готово»
//   locked       — регистрация закрыта, ждём ролл
//   done         — ролл проведён, результаты видны всем
// Старые рейды (без version: 2) читаются только для архива.
// ====================================================

import { db } from "../firebase.js";
import {
  collection, doc, getDoc, getDocs, addDoc, setDoc, updateDoc, deleteDoc, deleteField,
  query, orderBy, where, serverTimestamp, writeBatch, runTransaction,
} from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";
import { freeKey } from "./loot-engine.js";
import { refreshHomeStatsQuiet } from "./home-stats.js";
import { notifyAll } from "./notify.js";

const raidRef   = (id) => doc(db, "raids", id);
const bidsCol   = (id) => collection(db, "raids", id, "bids");
const resultRef = (id) => doc(db, "raids", id, "result", "final");

// ── Чтение ───────────────────────────────────────────
export async function getRaids() {
  try {
    const snap = await getDocs(query(collection(db, "raids"), orderBy("deleted", "asc"), orderBy("date", "desc")));
    return snap.docs.map((d) => ({ id: d.id, ...d.data(), drop_count: d.data().drop_count || 0 }));
  } catch (e) {
    console.error("Ошибка получения рейдов:", e);
    return [];
  }
}

export async function getBids(raidId) {
  const snap = await getDocs(bidsCol(raidId));
  return Object.fromEntries(snap.docs.map((d) => [d.id, d.data()]));
}

// Старый формат (рейд → траи → дропы): нужен только для просмотра архива
export async function getRaidTries(raidId) {
  const snap = await getDocs(query(collection(db, "raids", raidId, "tries"), orderBy("order", "asc")));
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
}
export async function getTryDrops(raidId, tryId) {
  const snap = await getDocs(collection(db, "raids", raidId, "tries", tryId, "drops"));
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
}

// ── Сессия ───────────────────────────────────────────
export async function createRaid({ date, notes, participantIds }) {
  const ref = await addDoc(collection(db, "raids"), {
    version: 2,
    date,
    notes: notes || "",
    phase: "registration",
    status: "open",            // для главной страницы: open / closed
    deleted: false,
    archived: false,
    drops: [],
    drop_count: 0,
    participant_ids: participantIds,
    created_at: serverTimestamp(),
    updated_at: serverTimestamp(),
  });
  return ref.id;
}

export const updateRaid = (raidId, data) => updateDoc(raidRef(raidId), { ...data, updated_at: serverTimestamp() });

export const setParticipants = (raidId, ids) => updateRaid(raidId, { participant_ids: ids });

// Предметы меняем транзакцией: два админа не затрут друг друга.
// После изменения готовность у затронутых игроков сбрасывается (см. resetBids) — функции возвращают их число.
export async function addRaidDrops(raidId, newDrops) {
  await runTransaction(db, async (tx) => {
    const snap = await tx.get(raidRef(raidId));
    const drops = [...(snap.data().drops || []), ...newDrops];
    tx.update(raidRef(raidId), { drops, drop_count: drops.length, updated_at: serverTimestamp() });
  });
  return resetBids(raidId, { added: true });
}

export async function removeRaidDrop(raidId, dropId) {
  await runTransaction(db, async (tx) => {
    const snap = await tx.get(raidRef(raidId));
    const drops = (snap.data().drops || []).filter((d) => d.id !== dropId);
    tx.update(raidRef(raidId), { drops, drop_count: drops.length, updated_at: serverTimestamp() });
  });
  return resetBids(raidId, { removedId: dropId });
}

// Список предметов изменился во время регистрации:
//  • добавлен новый предмет — все «готовые» должны подтвердить заявку заново (он мог их заинтересовать);
//  • предмет удалён — он убирается из всех заявок, а у кого он был в приоритетах и кто был «готов» — готовность сбрасывается.
// Игрок увидит пометку notice и подтвердит заявку снова (его следующая запись очищает notice).
async function resetBids(raidId, { added = false, removedId = null }) {
  const snap = await getDocs(bidsCol(raidId));
  const batch = writeBatch(db);
  let reset = 0;
  snap.docs.forEach((d) => {
    const b = d.data(), patch = {};
    if (removedId) {
      const had = (b.priorities || []).includes(removedId);
      if (had) patch.priorities = b.priorities.filter((x) => x !== removedId);
      if ((b.attic || []).includes(removedId)) patch.attic = b.attic.filter((x) => x !== removedId);
      if (had && b.ready) { patch.ready = false; patch.notice = "removed"; reset++; }
    } else if (added && b.ready) { patch.ready = false; patch.notice = "added"; reset++; }
    if (Object.keys(patch).length) batch.update(d.ref, patch);
  });
  await batch.commit();
  return reset;
}

// ── Заявки ───────────────────────────────────────────
// attic пишем, только если им пользуются: пока в правилах Firestore нет этого поля, обычные заявки не ломаются
// hidden: [] — устаревшее поле «скрытых» предметов: правила Firestore до сих пор требуют его в заявке
export function saveBid(raidId, charId, { priorities, attic, ready }, { byAdmin = false } = {}) {
  return setDoc(doc(bidsCol(raidId), charId), {
    priorities, hidden: [], ...(attic ? { attic } : {}), ready: !!ready,
    by_admin: byAdmin,
    notice: null,
    updated_at: serverTimestamp(),
  }, { merge: true });
}

// ── Фазы ─────────────────────────────────────────────
// Закрытие регистрации: заявки (подтверждённые автоматически) и смена фазы — одним батчем
export async function closeRegistration(raidId, bidUpdates = {}) {
  const batch = writeBatch(db);
  Object.entries(bidUpdates).forEach(([cid, u]) => batch.set(doc(bidsCol(raidId), cid), { ...u, updated_at: serverTimestamp() }, { merge: true }));
  batch.update(raidRef(raidId), { phase: "locked", updated_at: serverTimestamp() });
  await batch.commit();
}

// Ролл: один раз, транзакцией. Всё, что нужно для проверки и «замораживания», уходит одной записью.
export async function commitRoll(raidId, { result, locks, loot, userId }) {
  await runTransaction(db, async (tx) => {
    const snap = await tx.get(raidRef(raidId));
    if (snap.data().phase !== "locked") throw new Error("Ролл уже проведён или регистрация не закрыта");
    const raid = snap.data();

    tx.set(resultRef(raidId), { ...result, rolled_by: userId, rolled_at: serverTimestamp() });
    tx.update(raidRef(raidId), { phase: "done", status: "closed", closed_at: serverTimestamp(), updated_at: serverTimestamp() });
    locks.forEach((l) => tx.update(doc(db, "characters", l.player_id), { [`won_items.${l.key}`]: l.item_id }));
    loot.forEach((h) => tx.set(doc(db, "loot_history", h.drop_id), {
      ...h, raid_id: raidId, date: raid.date, roll_type: "main", raid_deleted: false, won_at: serverTimestamp(),
    }));
  });
  refreshHomeStatsQuiet();   // статистика главной
  notifyAll({ type: "raid_done", title: "Рейд завершён", text: "Ролл проведён, итоги уже доступны", link: "/pages/raids.html" }, userId);
}

// Откат результата: «перезапустить ролл» (toPhase = locked) или «открыть редактирование» (registration).
// Снимает блокировки слотов и записи истории, созданные этим роллом.
export async function revertRoll(raidId, toPhase, { skipLocks = false } = {}) {
  const snap = await getDoc(resultRef(raidId));
  const batch = writeBatch(db);

  if (snap.exists()) {
    const { locks = [], loot = [] } = snap.data();
    if (!skipLocks) locks.forEach((l) => batch.update(doc(db, "characters", l.player_id), { [`won_items.${l.key}`]: deleteField() }));
    loot.forEach((h) => batch.delete(doc(db, "loot_history", h.drop_id)));
    batch.delete(resultRef(raidId));
  }
  if (toPhase === "registration") {
    // приоритеты остаются, но каждый должен подтвердить заявку заново
    (await getDocs(bidsCol(raidId))).forEach((d) => batch.update(d.ref, { ready: false }));
  }
  batch.update(raidRef(raidId), { phase: toPhase, status: "open", closed_at: deleteField(), updated_at: serverTimestamp() });
  await batch.commit();
  refreshHomeStatsQuiet();
}

// ── Архив и удаление ────────────────────────────────
export const setArchived = (raidId, archived) =>
  updateRaid(raidId, { archived, archived_at: archived ? serverTimestamp() : null });

async function setHistoryDeleted(raidId, flag) {
  const snap = await getDocs(query(collection(db, "loot_history"), where("raid_id", "==", raidId)));
  if (!snap.size) return;
  const batch = writeBatch(db);
  snap.docs.forEach((d) => batch.update(d.ref, { raid_deleted: flag }));
  await batch.commit();
}

// ── Блокировки слотов при удалении / восстановлении ──
// Удалённый рейд не должен держать слоты игроков: при удалении снимаем блокировки, выставленные его роллом,
// при восстановлении — возвращаем (если слот за это время не занял другой предмет).
async function releaseLocks(raidId) {
  const res = await getDoc(resultRef(raidId));
  const locks = res.exists() ? res.data().locks || [] : [];
  if (!locks.length) return;
  const chars = new Map();
  for (const pid of new Set(locks.map((l) => l.player_id))) chars.set(pid, (await getDoc(doc(db, "characters", pid))).data()?.won_items || {});
  const batch = writeBatch(db);
  locks.forEach((l) => {
    const v = chars.get(l.player_id)?.[l.key];
    if (v === l.item_id || v?.item_id === l.item_id) batch.update(doc(db, "characters", l.player_id), { [`won_items.${l.key}`]: deleteField() });   // чужие блокировки не трогаем
  });
  await batch.commit();
}

// Возвращает число блокировок, которые вернуть не удалось (слот уже занят другим предметом)
async function restoreLocks(raidId) {
  const res = await getDoc(resultRef(raidId));
  const locks = res.exists() ? res.data().locks || [] : [];
  if (!locks.length) return 0;
  const won = new Map();
  for (const pid of new Set(locks.map((l) => l.player_id))) {
    const snap = await getDoc(doc(db, "characters", pid));
    if (snap.exists()) won.set(pid, { ...(snap.data().won_items || {}) });
  }
  const batch = writeBatch(db);
  let skipped = 0;
  locks.forEach((l) => {
    const w = won.get(l.player_id);
    if (!w) { skipped++; return; }
    const slot = l.key.replace(/\d+$/, "");
    const key = !w[l.key] ? l.key : freeKey(w, slot);
    if (!key) { skipped++; return; }
    w[key] = l.item_id;
    batch.update(doc(db, "characters", l.player_id), { [`won_items.${key}`]: l.item_id });
  });
  await batch.commit();
  return skipped;
}

export async function softDeleteRaid(raidId) {
  await releaseLocks(raidId);
  await updateRaid(raidId, { deleted: true, deleted_at: serverTimestamp(), locks_released: true });
  await setHistoryDeleted(raidId, true);
  refreshHomeStatsQuiet();
}

export async function restoreRaid(raidId) {
  const snap = await getDoc(raidRef(raidId));
  const skipped = snap.data()?.locks_released ? await restoreLocks(raidId) : 0;   // у рейдов, удалённых раньше, блокировки не снимались
  await updateRaid(raidId, { deleted: false, deleted_at: null, locks_released: deleteField() });
  await setHistoryDeleted(raidId, false);
  refreshHomeStatsQuiet();
  return skipped;
}

export async function hardDeleteRaid(raidId, version) {
  if (version === 2) {
    const released = (await getDoc(raidRef(raidId))).data()?.locks_released;
    await revertRoll(raidId, "locked", { skipLocks: !!released }).catch(() => {});   // слоты вернуть игрокам (если ещё не возвращены)
    const bids = await getDocs(bidsCol(raidId));
    await Promise.all(bids.docs.map((d) => deleteDoc(d.ref)));
  } else {
    const hist = await getDocs(query(collection(db, "loot_history"), where("raid_id", "==", raidId)));
    await Promise.all(hist.docs.map((d) => deleteDoc(d.ref)));
    for (const t of await getDocs(collection(db, "raids", raidId, "tries")).then((s) => s.docs)) {
      const drops = await getDocs(collection(t.ref, "drops"));
      await Promise.all(drops.docs.map((d) => deleteDoc(d.ref)));
      await deleteDoc(t.ref);
    }
  }
  await deleteDoc(raidRef(raidId));
  refreshHomeStatsQuiet();
}

export const getResult = async (raidId) => {
  const s = await getDoc(resultRef(raidId));
  return s.exists() ? s.data() : null;
};
export { resultRef, bidsCol, raidRef };
