// ====================================================
// notify.js — отправка уведомлений (без интерфейса, импортируется откуда угодно)
//
// Три «почтовых ящика», чтобы не плодить записи на каждого получателя и не требовать составных индексов:
//   broadcasts/{id}            — всем (старт голосования, завершение рейда)
//   cps/{cpId}/events/{id}     — участникам одной КП (активности)
//   inbox/{uid}/items/{id}     — одному человеку (итог модерации состава)
// Ошибка отправки никогда не ломает основное действие.
// ====================================================

import { db } from "../firebase.js";
import { collection, addDoc } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";

const pack = (n, by) => ({
  type: n.type || "info",
  title: String(n.title || "").slice(0, 140),
  text: String(n.text || "").slice(0, 300),
  link: n.link || "",
  ts: Date.now(),
  by: by || null,
  audience: n.audience || "all",     // "mods" — только Модераторам КП
  joint_id: n.joint_id || "",        // связь с совместной активностью (для правил)
});
const quiet = (p) => p.catch((e) => { console.warn("Уведомление не отправлено:", e?.message || e); return null; });

export const notifyAll  = (n, by) => quiet(addDoc(collection(db, "broadcasts"), pack(n, by)));
export const notifyCp   = (cpId, n, by) => quiet(addDoc(collection(db, "cps", cpId, "events"), { ...pack(n, by), cp_id: cpId }));
export const notifyUser = (uid, n, by) => uid ? quiet(addDoc(collection(db, "inbox", uid, "items"), pack(n, by))) : Promise.resolve(null);
