// ====================================================
// bosses.js — CRUD для боссов
// ====================================================

import { db } from "../firebase.js";
import {
  collection, doc, addDoc, updateDoc,
  deleteDoc, getDocs, getDoc, query, orderBy,
} from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";
import { cached, invalidate } from "./cache.js";

const COL = () => collection(db, "bosses");

const CACHE_KEY = "bosses:all";
const CACHE_OPTS = { ttl: 10 * 60 * 1000, persist: true, swr: true };

export function getBosses() {
  return cached(CACHE_KEY, async () => {
    const snap = await getDocs(query(COL(), orderBy("name")));
    return snap.docs.map(d => ({ id: d.id, ...d.data() }));
  }, CACHE_OPTS);
}

export async function getBoss(id) {
  const snap = await getDoc(doc(db, "bosses", id));
  return snap.exists() ? { id: snap.id, ...snap.data() } : null;
}

export async function addBoss({ name, level, boss_class, era, description, image, icon, item_ids }) {
  const ref = await addDoc(COL(), {
    name,
    level:       level || "",
    boss_class:  boss_class || "",
    era:         era || "",
    description: description || "",
    image:       image || "",
    icon:        icon || "",
    item_ids:    item_ids || [],
    created_at:  new Date().toISOString(),
  });
  invalidate(CACHE_KEY);
  return ref.id;
}

export async function updateBoss(id, data) {
  await updateDoc(doc(db, "bosses", id), data);
  invalidate(CACHE_KEY);
}

export async function deleteBoss(id) {
  await deleteDoc(doc(db, "bosses", id));
  invalidate(CACHE_KEY);
}
