// ====================================================
// home-cp.js — плитка КП на главной: только количество.
// КП приватны, поэтому берём публичную сводку stats/cps (её обновляет админ), а не сами КП.
// ====================================================

import { getCpStats } from "./cp.js";

const $ = (id) => document.getElementById(id);
const plural = (n, a, b, c) => { const m = n % 10, h = n % 100; return m === 1 && h !== 11 ? a : (m >= 2 && m <= 4 && (h < 12 || h > 14)) ? b : c; };

export async function initHomeCp({ authReady, getUser }) {
  if (!$("cp-count")) return;
  await authReady;
  if (!getUser()) { $("cp-count").textContent = "—"; $("cp-hint").textContent = "Войдите, чтобы увидеть раздел"; return; }
  try {
    const { count = 0, members = 0 } = await getCpStats();
    $("cp-count").textContent = count;
    $("cp-hint").textContent = `${plural(count, "команда", "команды", "команд")} · ${members} ${plural(members, "игрок", "игрока", "игроков")} в составе`;
  } catch (e) { console.warn("КП:", e?.message || e); $("cp-count").textContent = "—"; }
}
