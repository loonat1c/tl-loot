// ====================================================
// home-stats.js — готовая статистика для главной: документ stats/home
//
// Тяжёлый подсчёт (вся loot_history + дропы старых рейдов) делается только при действиях админа
// (ролл, откат, удаление/восстановление рейда) и пишется в один документ.
// Главная читает этот документ — 1 чтение вместо тысяч.
// Если документа ещё нет (или правила не обновлены) — главная считает сама, как раньше.
// ====================================================

import { db } from "../firebase.js";
import { collection, collectionGroup, getDocs, doc, getDoc, setDoc, serverTimestamp }
  from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";

const statsRef = () => doc(db, "stats", "home");

export async function readHomeStats() {
  try { const s = await getDoc(statsRef()); return s.exists() ? s.data() : null; } catch { return null; }
}

// Полный пересчёт (дорогой — не вызывать при каждом заходе посетителя)
export async function computeHomeStats() {
  const [raidsSnap, lootSnap, dropsSnap] = await Promise.all([
    getDocs(collection(db, "raids")),
    getDocs(collection(db, "loot_history")),
    getDocs(collectionGroup(db, "drops")).catch(() => null),
  ]);
  const raids = raidsSnap.docs.map((d) => ({ id: d.id, ...d.data() })).filter((r) => !r.deleted);
  const ids = new Set(raids.map((r) => r.id));
  const v2Ids = new Set(raids.filter((r) => r.version === 2).map((r) => r.id));

  // Дропы старых рейдов (raids/{raid}/tries/{try}/drops/{drop}): нужны, чтобы отсеять записи истории об уже удалённых дропах
  const liveDrops = new Set();
  dropsSnap?.docs.forEach((d) => {
    const tryRef = d.ref.parent.parent, rid = tryRef?.parent?.parent?.id;
    if (tryRef?.parent?.id === "tries" && ids.has(rid)) liveDrops.add(`${rid}/${tryRef.id}/${d.id}`);
  });

  // Один дроп = одна запись, без записей удалённых рейдов
  const seen = new Set();
  const loot = lootSnap.docs.map((d) => d.data()).filter((d) => {
    if (!ids.has(d.raid_id) || d.raid_deleted) return false;
    if (dropsSnap && d.try_id && !v2Ids.has(d.raid_id) && !liveDrops.has(`${d.raid_id}/${d.try_id}/${d.drop_id}`)) return false;
    const k = d.drop_id ? "d:" + d.drop_id : `l:${d.raid_id}|${d.player_id}|${d.item_id}`;
    if (seen.has(k)) return false;
    seen.add(k);
    return true;
  });

  const perRaid = {};
  raids.forEach((r) => {
    const L = loot.filter((d) => d.raid_id === r.id);
    perRaid[r.id] = { items: L.length, winners: new Set(L.map((d) => d.player_id).filter(Boolean)).size };
  });

  const top = (rows) => {
    const by = {};
    rows.forEach((d) => {
      const k = d.player_id || d.player_nickname; if (!k) return;
      (by[k] ||= { name: d.player_nickname || "—", count: 0 }).count++;
    });
    return Object.values(by).sort((a, b) => b.count - a.count).slice(0, 5);
  };

  return {
    items: loot.length,
    winners: new Set(loot.map((d) => d.player_id).filter(Boolean)).size,
    perRaid,
    topItems: top(loot),
    topT3: top(loot.filter((d) => v2Ids.has(d.raid_id))),
  };
}

// Пересчитать и записать (нужны права модератора — см. firestore.rules)
export async function refreshHomeStats() {
  const data = await computeHomeStats();
  await setDoc(statsRef(), { ...data, updated_at: serverTimestamp() });
  return data;
}

// Для хуков в действиях админа: не должен ломать основное действие
export const refreshHomeStatsQuiet = () => refreshHomeStats().catch((e) => console.warn("stats/home не обновлён:", e?.message || e));
