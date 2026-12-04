// ====================================================
// items.js — CRUD для предметов
// ====================================================

import { db } from "../firebase.js";
import {
  collection, doc, addDoc, updateDoc,
  deleteDoc, getDocs, getDoc, query, orderBy,
} from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";
import { cached, invalidate } from "./cache.js";

const COL = () => collection(db, "items");

// Каталог предметов тяжёлый (картинки в base64) — держим в кэше.
// Свежим считаем 10 минут, дальше отдаём сразу и обновляем в фоне.
const CACHE_KEY = "items:all";
const CACHE_OPTS = { ttl: 10 * 60 * 1000, persist: true, swr: true };

export function getItems() {
  return cached(CACHE_KEY, async () => {
    const snap = await getDocs(query(COL(), orderBy("name")));
    return snap.docs.map(d => ({ id: d.id, ...d.data() }));
  }, CACHE_OPTS);
}

/** Все боссы предмета. Источник правды — boss_ids; boss_id (первый) и boss_name (имена через запятую) держим для совместимости */
export const itemBossIds = (it) => (it?.boss_ids?.length ? it.boss_ids : it?.boss_id ? [it.boss_id] : []);
export function bossFields(ids, nameOf) {
  const list = [...new Set(ids)].filter(Boolean);
  return { boss_ids: list, boss_id: list[0] || null, boss_name: list.map(nameOf).filter(Boolean).join(", ") };
}

export async function getItem(id) {
  const snap = await getDoc(doc(db, "items", id));
  return snap.exists() ? { id: snap.id, ...snap.data() } : null;
}

export async function addItem({ 
  name, 
  slot, 
  quality, 
  description, 
  image,
  boss_id,
  boss_ids,
  boss_name,
  weapon_type = null,
  level = null,
  damage_min = null,
  damage_max = null,
  stats = [],
  effect = {},
  set_bonus = {},
  properties = []
}) {
  const ref = await addDoc(COL(), {
    name,
    slot,
    quality:     quality || "epic",
    description: description || "",
    image:       image || null,
    boss_id:     boss_id || null,
    boss_ids:    boss_ids?.length ? boss_ids : (boss_id ? [boss_id] : []),
    boss_name:   boss_name || "",
    weapon_type: weapon_type || null,
    level:       level || null,
    damage_min:  damage_min || null,
    damage_max:  damage_max || null,
    stats:       stats || [],
    effect:      effect || {},
    set_bonus:   set_bonus || {},
    properties:  properties || [],
    created_at:  new Date().toISOString(),
  });
  invalidate(CACHE_KEY);
  return ref.id;
}

export async function updateItem(id, data) {
  const cleanData = {};
  for (const [key, value] of Object.entries(data)) {
    if (value !== undefined) {
      cleanData[key] = value;
    }
  }
  await updateDoc(doc(db, "items", id), cleanData);
  invalidate(CACHE_KEY);
}

export async function deleteItem(id) {
  await deleteDoc(doc(db, "items", id));
  invalidate(CACHE_KEY);
}
