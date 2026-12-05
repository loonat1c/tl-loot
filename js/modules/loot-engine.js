// ====================================================
// loot-engine.js — чистая логика распределения лута
// Без Firebase и DOM: можно тестировать отдельно.
//
//   1. каждый участник получает один ролл 1–100;
//   2. при равенстве — тай-брейк только между равными (рекурсивно);
//   3. игроки обрабатываются от большего ролла к меньшему;
//   4. игрок берёт первый доступный предмет из своих приоритетов,
//      остальные его заявки аннулируются;
//   5. слот блокируется: 2 оружия, 2 кольца, по 1 предмету остальных;
//   6. один и тот же предмет нельзя получить дважды;
//   7. «чердак» — второй проход по тем же местам (см. distributeAttic).
// ====================================================

const SLOT_CAP = { weapon: 2, ring: 2 };

export const ATTIC_MAX = 2;   // предметов на чердаке у одного игрока

export const capOf = (slot) => SLOT_CAP[slot] || 1;

// Ключи в characters.won_items: weapon1/weapon2, ring1/ring2, остальные — по id слота
export const lockKeys = (slot) =>
  capOf(slot) === 1 ? [slot] : Array.from({ length: capOf(slot) }, (_, i) => slot + (i + 1));

const keyBelongs = (key, slot) => key === slot || (key.startsWith(slot) && /^\d+$/.test(key.slice(slot.length)));

export const usedKeys = (won, slot) =>
  Object.keys(won || {}).filter((k) => won[k] && keyBelongs(k, slot));

// Один и тот же предмет нельзя получить дважды за всё время (won_items хранит id полученных предметов)
export const ownsItem = (won, itemId) =>
  !!itemId && Object.values(won || {}).some((v) => v === itemId || v?.item_id === itemId);

// Чердак: оружие, которое уже получено раньше, на чердак ставить нельзя — иначе можно забрать два одинаковых
const ATTIC_NO_DUP = new Set(['weapon']);
export const atticReason = (won, drop) => (ATTIC_NO_DUP.has(drop?.item_slot) && ownsItem(won, drop.item_id) ? 'Это оружие у вас уже есть' : '');

export const isSlotLocked = (won, slot) => !!slot && usedKeys(won, slot).length >= capOf(slot);

export const freeKey = (won, slot) => lockKeys(slot).find((k) => !won?.[k]) || null;

// Равномерный целый min..max включительно (crypto + отбраковка, без смещения)
export function randInt(min = 1, max = 100) {
  const range = max - min + 1;
  const limit = Math.floor(2 ** 32 / range) * range;
  const buf = new Uint32Array(1);
  let x;
  do { crypto.getRandomValues(buf); x = buf[0]; } while (x >= limit);
  return min + (x % range);
}

function breakTies(group, rnd, depth) {
  group.forEach((r) => r.tb.push(rnd(1, 100)));
  const sub = new Map();
  group.forEach((r) => {
    const v = r.tb[depth];
    if (!sub.has(v)) sub.set(v, []);
    sub.get(v).push(r);
  });
  sub.forEach((g) => { if (g.length > 1) breakTies(g, rnd, depth + 1); });
}

function cmpTb(a, b) {
  for (let i = 0; i < Math.min(a.tb.length, b.tb.length); i++) {
    if (a.tb[i] !== b.tb[i]) return b.tb[i] - a.tb[i];
  }
  return 0;
}

// players: [{ id, name }] → отсортированный порядок с роллами и тай-брейками
export function rollOrder(players, rnd = randInt) {
  const rows = players.map((p) => ({ id: p.id, name: p.name, roll: rnd(1, 100), tb: [] }));
  const byRoll = new Map();
  rows.forEach((r) => {
    if (!byRoll.has(r.roll)) byRoll.set(r.roll, []);
    byRoll.get(r.roll).push(r);
  });
  byRoll.forEach((g) => { if (g.length > 1) breakTies(g, rnd, 0); });
  rows.sort((a, b) => b.roll - a.roll || cmpTb(a, b));
  rows.forEach((r, i) => { r.place = i + 1; });
  return rows;
}

// order — результат rollOrder; drops — [{ id, item_slot }];
// bids — { playerId: [dropId, ...] } (по приоритету); wonByPlayer — { playerId: won_items }
export function distribute({ order, drops, bids, wonByPlayer }) {
  const dropById = new Map(drops.map((d) => [d.id, d]));
  const takenBy = new Map();
  const players = [];
  const assignments = [];

  for (const p of order) {
    const won = wonByPlayer[p.id] || {};
    const trace = [];
    let got = null;
    for (const dropId of bids[p.id] || []) {
      const drop = dropById.get(dropId);
      if (!drop) continue;
      if (got) { trace.push({ drop_id: dropId, outcome: 'annulled' }); continue; }
      if (ownsItem(won, drop.item_id)) { trace.push({ drop_id: dropId, outcome: 'owned' }); continue; }
      if (isSlotLocked(won, drop.item_slot)) { trace.push({ drop_id: dropId, outcome: 'locked' }); continue; }
      if (takenBy.has(dropId)) { trace.push({ drop_id: dropId, outcome: 'taken', by: takenBy.get(dropId) }); continue; }
      takenBy.set(dropId, p.id);
      got = drop;
      trace.push({ drop_id: dropId, outcome: 'won' });
      assignments.push({ drop_id: dropId, player_id: p.id, key: freeKey(won, drop.item_slot) });
    }
    players.push({ id: p.id, won_drop_id: got?.id || null, trace });
  }
  return { players, assignments };
}

// Чердак: запасные предметы («не нужны, но можно взять, если никто не хочет»).
//  • второй проход по тем же местам, без нового ролла, только по предметам, оставшимся после основного распределения;
//  • участвует только тот, кто положил на чердак хотя бы один предмет И ничего не получил в основном распределении
//    (один предмет на человека за рейд);
//  • порядок на чердаке — приоритетный: берётся первый доступный предмет;
//  • блокировки слотов здесь НЕ действуют, слоты чердак не занимает; единственное ограничение — оружие, которое
//    у игрока уже есть, брать нельзя (atticReason).
// mainPlayers — dist.players из distribute(); attic — { playerId: [dropId, ...] }
export function distributeAttic({ order, drops, mainPlayers, attic, wonByPlayer = {} }) {
  const dropById = new Map(drops.map((d) => [d.id, d]));
  const dropIds = new Set(dropById.keys());
  const winners = new Set(mainPlayers.filter((p) => p.won_drop_id).map((p) => p.id));
  const takenBy = new Map(mainPlayers.filter((p) => p.won_drop_id).map((p) => [p.won_drop_id, p.id]));
  const players = [];
  const assignments = [];

  for (const p of order) {
    const ids = (attic[p.id] || []).filter((id) => dropIds.has(id)).slice(0, ATTIC_MAX);
    if (!ids.length) continue;                       // не клал на чердак — в розыгрыше чердака не участвует
    const trace = [];
    let got = null;
    for (const dropId of ids) {
      if (winners.has(p.id)) { trace.push({ drop_id: dropId, outcome: 'main_won' }); continue; }
      if (got) { trace.push({ drop_id: dropId, outcome: 'annulled' }); continue; }
      if (atticReason(wonByPlayer[p.id], dropById.get(dropId))) { trace.push({ drop_id: dropId, outcome: 'owned' }); continue; }
      if (takenBy.has(dropId)) { trace.push({ drop_id: dropId, outcome: 'taken', by: takenBy.get(dropId) }); continue; }
      takenBy.set(dropId, p.id);
      got = dropId;
      trace.push({ drop_id: dropId, outcome: 'won' });
      assignments.push({ drop_id: dropId, player_id: p.id });
    }
    players.push({ id: p.id, items: ids, won_drop_id: got, trace });
  }
  return { players, assignments };
}
