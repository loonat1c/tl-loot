// ====================================================
// cache.js — кэш данных: память + IndexedDB
// Нужен, чтобы каталоги (предметы, боссы) с base64-картинками
// не скачивались из Firestore заново на каждой странице.
// ====================================================

const mem = new Map();          // key -> { t, data }
const inflight = new Map();     // key -> Promise (дедупликация одинаковых запросов)

const DB_NAME = "tl-loot-cache";
const STORE   = "kv";
const HARD_MAX = 7 * 24 * 3600 * 1000; // старше недели не используем даже как «устаревшее»

let dbPromise = null;
function openDb() {
  if (dbPromise) return dbPromise;
  dbPromise = new Promise((resolve) => {
    try {
      const req = indexedDB.open(DB_NAME, 1);
      req.onupgradeneeded = () => req.result.createObjectStore(STORE);
      req.onsuccess = () => resolve(req.result);
      req.onerror   = () => resolve(null);
    } catch { resolve(null); }
  });
  return dbPromise;
}

async function idbGet(key) {
  const db = await openDb();
  if (!db) return null;
  return new Promise((resolve) => {
    try {
      const r = db.transaction(STORE).objectStore(STORE).get(key);
      r.onsuccess = () => resolve(r.result || null);
      r.onerror   = () => resolve(null);
    } catch { resolve(null); }
  });
}

async function idbSet(key, value) {
  const db = await openDb();
  if (!db) return;
  try { db.transaction(STORE, "readwrite").objectStore(STORE).put(value, key); } catch {}
}

async function idbDel(key) {
  const db = await openDb();
  if (!db) return;
  try { db.transaction(STORE, "readwrite").objectStore(STORE).delete(key); } catch {}
}

function load(key, fetcher, persist) {
  if (inflight.has(key)) return inflight.get(key);
  const p = (async () => {
    const data = await fetcher();
    const entry = { t: Date.now(), data };
    mem.set(key, entry);
    if (persist) idbSet(key, entry);
    return data;
  })().finally(() => inflight.delete(key));
  inflight.set(key, p);
  return p;
}

/**
 * cached(key, fetcher, { ttl, persist, swr })
 *  ttl     — сколько мс данные считаются свежими (по умолчанию 30 с)
 *  persist — хранить в IndexedDB между страницами и визитами
 *  swr     — если запись устарела, отдать её сразу, а свежую подгрузить в фоне
 */
export async function cached(key, fetcher, { ttl = 30_000, persist = false, swr = false } = {}) {
  const now = Date.now();

  const m = mem.get(key);
  if (m && now - m.t < ttl) return m.data;

  if (persist) {
    const stored = m || await idbGet(key);
    if (stored && now - stored.t < HARD_MAX) {
      mem.set(key, stored);
      if (now - stored.t < ttl) return stored.data;
      if (swr) {
        load(key, fetcher, persist).catch(() => {});
        return stored.data;
      }
    }
  }

  return load(key, fetcher, persist);
}

export function invalidate(...keys) {
  keys.forEach((k) => { mem.delete(k); inflight.delete(k); idbDel(k); });
}
