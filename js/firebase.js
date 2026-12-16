// ====================================================
// firebase.js — инициализация Firebase
// Storage не подключаем: картинки хранятся в Firestore,
// а лишний модуль — это лишний запрос при каждой загрузке.
// ====================================================

import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-app.js";
import {
  getFirestore, initializeFirestore, persistentLocalCache, persistentMultipleTabManager,
  terminate, clearIndexedDbPersistence,
} from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-auth.js";

const firebaseConfig = {
  apiKey: "AIzaSyC-FrBsAftRlfa3TZU-YOG4jeVixgxmgj8",
  authDomain: "tl-loot.firebaseapp.com",
  projectId: "tl-loot",
  storageBucket: "tl-loot.firebasestorage.app",
  messagingSenderId: "950256243462",
  appId: "1:950256243462:web:d6fae5068501e778b8c487"
};

const app = initializeApp(firebaseConfig);

// Постоянный кэш Firestore включаем только на странице рейдов: она целиком построена на живых подписках,
// и при повторном заходе они мгновенно отвечают из кэша, а затем обновляются с сервера.
// На остальных страницах (много getDocs с тяжёлыми картинками) кэш только добавил бы лишней работы.
const PERSISTENT = /\/(raids|cp)(\.html)?$/.test(location.pathname);

function makeDb() {
  if (PERSISTENT) {
    try {
      return initializeFirestore(app, { localCache: persistentLocalCache({ tabManager: persistentMultipleTabManager() }) });
    } catch (e) { console.warn("Постоянный кэш Firestore недоступен:", e?.message || e); }
  }
  return getFirestore(app);
}

export const db   = makeDb();
export const auth = getAuth(app);

// При выходе из аккаунта стираем локальные копии данных (вызывается перед редиректом — после этого db использовать нельзя)
export async function clearLocalCache() {
  if (!PERSISTENT) return;
  try { await terminate(db); await clearIndexedDbPersistence(db); } catch (e) { console.warn("Кэш Firestore не очищен:", e?.message || e); }
}
