// ====================================================
// item-editor.js — форма добавления/редактирования предмета.
// Грузится динамически и только когда админ нажимает «Добавить» или «Изменить»,
// поэтому обычный просмотр каталога не тянет ни код формы, ни её стили.
// ====================================================

import { SLOTS, SLOT_GROUPS, QUALITY, WEAPONS, slotCategory } from "../constants.js";
import { addItem, updateItem, itemBossIds, bossFields } from "./items.js";
import { compressImage, pickFile } from "./images.js";

const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const X = `<svg class="i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 6L6 18M6 6l12 12"/></svg>`;

const CSS = `
.ie .ie-ask{position:absolute;inset:0;z-index:5;display:none;place-items:center;padding:1rem;background:rgba(8,12,24,.45);-webkit-backdrop-filter:blur(4px);backdrop-filter:blur(4px)}
.ie .ie-ask.on{display:grid;animation:ieAsk .2s ease both}
@keyframes ieAsk{from{opacity:0}}
.ie .ie-ask-box{width:min(420px,100%);padding:1.4rem;border-radius:22px;background:var(--glass-fill),color-mix(in srgb,var(--solid) 92%,transparent);border:1px solid var(--glass-line);box-shadow:var(--glass-edge),var(--shadow-md)}
.ie .ie-ask-box h4{font-size:1.15rem;margin-bottom:.4rem}.ie .ie-ask-box p{color:var(--text-muted);margin-bottom:1.1rem}
.ie .ie-ask-btns{display:flex;flex-wrap:wrap;gap:.6rem;justify-content:flex-end}

.ie .bs-chips{display:flex;flex-wrap:wrap;gap:.4rem;margin-bottom:.45rem}.ie .bs-chips:empty{display:none}
.ie .bs-chip{display:inline-flex;align-items:center;gap:.35rem;padding:.2rem .35rem .2rem .7rem;border-radius:999px;font-size:.85rem;font-weight:600;color:var(--accent-soft);background:var(--accent-glow);border:1px solid rgba(var(--accent-rgb),.4)}
.ie .bs-chip button{display:grid;place-items:center;width:20px;height:20px;padding:0;border:0;border-radius:50%;cursor:pointer;color:inherit;background:transparent}
.ie .bs-chip button:hover{background:rgba(var(--accent-rgb),.25)}.ie .bs-chip svg{width:12px;height:12px}

.ie .modal { max-width: 700px; max-height: 90vh; overflow-y: auto; }
.ie .form-section { margin-bottom: 1.4rem; padding-bottom: 1.4rem; border-bottom: 1px solid var(--border-soft); }
.ie .form-section:last-of-type { border: 0; margin-bottom: 0; padding-bottom: 0; }
.ie .section-title { font-size: 0.8rem; font-weight: 700; color: var(--text-muted); margin-bottom: 0.9rem; }
.ie .form-row { display: grid; grid-template-columns: 1fr 1fr; gap: 0.9rem; }
.ie .form-row .form-group { margin-bottom: 0; }
.ie .form-row + .form-row, .ie .form-row + .form-group, .ie .form-group + .form-row { margin-top: 0.9rem; }
.ie textarea { min-height: 84px; resize: vertical; }
.ie .upload { border: 2px dashed var(--glass-line); border-radius: 16px; padding: 0.9rem; text-align: center; cursor: pointer; background: var(--bg-card2); transition: border-color 0.2s, background-color 0.2s; }
.ie .upload:hover { border-color: rgba(var(--accent-rgb), 0.6); background: var(--accent-glow); }
.ie .upload img { width: 84px; height: 84px; object-fit: contain; border-radius: 14px; margin: 0 auto 0.4rem; display: block; background: var(--plate); }
.ie .upload.small img { width: 52px; height: 52px; }
.ie .upload-hint { font-size: 0.78rem; color: var(--text-muted); }
.ie .frow { display: flex; gap: 0.5rem; align-items: center; margin-bottom: 0.4rem; }
.ie .frow input { flex: 1; padding: 0.5rem 0.7rem; font-size: 0.88rem; }
.ie .frow input:first-child { flex: 2; }
.ie .frow.single input { flex: 1; }
.ie .frow-x { flex: none; width: 32px; height: 32px; display: grid; place-items: center; border: 0; border-radius: 10px; background: none; color: var(--danger); cursor: pointer; transition: background-color 0.2s; }
.ie .frow-x:hover { background: var(--danger-bg); }
.ie .add-field { display: inline-flex; align-items: center; gap: 0.35rem; margin-top: 0.3rem; padding: 0.4rem 0.9rem; border-radius: 999px; font: inherit; font-size: 0.8rem; font-weight: 600; cursor: pointer; background: var(--bg-card2); color: var(--text-muted); border: 1px solid var(--glass-line); transition: color 0.2s, border-color 0.2s; }
.ie .add-field:hover { color: var(--accent-soft); border-color: rgba(var(--accent-rgb), 0.5); }
.ie .toggle { display: flex; align-items: center; gap: 0.75rem; }
.ie .toggle-label { font-size: 0.88rem; color: var(--text-muted); }
.ie .sw { position: relative; width: 46px; height: 26px; flex: none; cursor: pointer; }
.ie .sw input { position: absolute; opacity: 0; inset: 0; width: 100%; height: 100%; margin: 0; cursor: pointer; }
.ie .sw i { position: absolute; inset: 0; border-radius: 999px; background: var(--bg-card2); border: 1px solid var(--glass-line); transition: background-color 0.25s; pointer-events: none; }
.ie .sw i::before { content: ''; position: absolute; left: 3px; top: 3px; width: 18px; height: 18px; border-radius: 50%; background: var(--text-muted); transition: transform 0.35s var(--spring), background-color 0.25s; }
.ie .sw input:checked + i { background: var(--accent); }
.ie .sw input:checked + i::before { transform: translateX(20px); background: #fff; }
.ie .set-fields { display: none; margin-top: 0.9rem; padding: 1rem; border-radius: 16px; background: var(--bg-card2); border: 1px solid var(--glass-line); }
.ie .set-fields.on { display: grid; gap: 0.8rem; }
.ie .set-fields .form-group { margin: 0; }
.ie .err { display: none; margin-top: 1rem; color: var(--danger); font-size: 0.88rem; }
.ie .actions { display: flex; gap: 0.75rem; margin-top: 1.5rem; padding-top: 1.1rem; border-top: 1px solid var(--border-soft); }
.ie .actions .btn { min-width: 130px; }
.ie [hidden] { display: none !important; }
@media (max-width: 600px) { .ie .form-row { grid-template-columns: 1fr; } .ie .actions { flex-direction: column; } .ie .actions .btn { width: 100%; } }
`;

const slotOptions = SLOT_GROUPS.map((g) =>
  `<optgroup label="${g.label}">${g.slots.map((id) => `<option value="${id}">${SLOTS.find((s) => s.id === id)?.label}</option>`).join("")}</optgroup>`).join("");

const HTML = `
<div class="modal" role="dialog" aria-modal="true" aria-labelledby="ie-title">
  <div class="modal-header"><h3 id="ie-title"></h3><button class="btn-close" data-act="close" aria-label="Закрыть">${X}</button></div>

  <div class="form-section">
    <div class="section-title">Основное</div>
    <div class="form-row">
      <div class="form-group"><label>Название *</label><input type="text" data-f="name" placeholder="Например: Шлем Тени" /></div>
      <div class="form-group"><label>Слот *</label><select data-f="slot"><option value="">Выберите слот</option>${slotOptions}</select></div>
    </div>
    <div class="form-row">
      <div class="form-group"><label>Качество</label><select data-f="quality">${QUALITY.map((q) => `<option value="${q.id}">${q.label}</option>`).join("")}</select></div>
      <div class="form-group"><label>Уровень предмета</label><input type="number" data-f="level" placeholder="12" min="1" max="99" /></div>
    </div>
    <div class="form-row">
      <div class="form-group"><label>Боссы * <small>(можно несколько)</small></label><div class="bs-chips" data-g="boss-chips"></div><select data-f="boss"><option value="">Добавить босса…</option></select></div>
      <div class="form-group" data-g="weapon-type"><label>Тип оружия</label><select data-f="weapon_type"><option value="">Не выбрано</option>${WEAPONS.map((w) => `<option value="${w.id}">${w.label}</option>`).join("")}</select></div>
    </div>
    <div class="form-row" data-g="damage">
      <div class="form-group"><label data-l="dmin">Урон (мин)</label><input type="number" data-f="damage_min" min="0" step="1" /></div>
      <div class="form-group" data-g="dmax"><label data-l="dmax">Урон (макс)</label><input type="number" data-f="damage_max" min="0" step="1" /></div>
    </div>
    <div class="form-group" style="margin-top:.9rem"><label>Картинка</label>
      <div class="upload" data-act="pick-img"><img class="plate-img" alt="" hidden /><div class="upload-hint">Нажмите, чтобы выбрать картинку<br><small>Сожмётся до 128×128</small></div></div>
    </div>
  </div>

  <div class="form-section"><div class="section-title">Описание</div>
    <div class="form-group"><label>Описание / флейвор</label><textarea data-f="description" rows="4" placeholder="Цитата, история предмета…"></textarea></div>
  </div>

  <div class="form-section"><div class="section-title">Характеристики</div>
    <div data-list="stats"></div><button class="add-field" data-act="add-stat" type="button">+ Добавить характеристику</button>
  </div>

  <div class="form-section" data-g="effect"><div class="section-title">Эффект</div>
    <div class="form-row">
      <div class="form-group"><label>Название эффекта</label><input type="text" data-f="effect_name" placeholder="Например: Глубинное пламя" /></div>
      <div class="form-group"><label>Картинка эффекта</label><div class="upload small" data-act="pick-effect"><img class="plate-img" alt="" hidden /><div class="upload-hint">Выбрать</div></div></div>
    </div>
    <div class="form-group" style="margin-top:.9rem"><label>Описание эффекта</label><input type="text" data-f="effect_desc" placeholder="Описание эффекта…" /></div>
  </div>

  <div class="form-section" data-g="set"><div class="section-title">Сетовый бонус</div>
    <div class="toggle"><label class="sw"><input type="checkbox" data-f="set_on" /><i></i></label><span class="toggle-label">Включить сетовый бонус</span></div>
    <div class="set-fields" data-g="set-fields">
      <div class="form-group"><label>Название бонуса</label><input type="text" data-f="set_name" placeholder="Например: Доспехи Дайгона" /></div>
      <div class="form-group"><label>Эффект за 2 предмета</label><input type="text" data-f="set_2" placeholder="Урон +5%" /></div>
      <div class="form-group"><label>Эффект за 4 предмета</label><input type="text" data-f="set_4" placeholder="Защита +10%" /></div>
    </div>
  </div>

  <div class="form-section"><div class="section-title">Возможные свойства</div>
    <div data-list="props"></div><button class="add-field" data-act="add-prop" type="button">+ Добавить свойство</button>
  </div>

  <div class="err" data-err></div>
  <div class="actions"><button class="btn btn-primary" data-act="save">Сохранить</button><button class="btn btn-ghost" data-act="close">Отмена</button></div>
</div>`;

let root = null, opts = null, imgData = null, effectImg = null, editId = "", bossSel = [], askEl = null, baseline = "";
const q = (s) => root.querySelector(s);
const f = (n) => q(`[data-f="${n}"]`);
const g = (n) => q(`[data-g="${n}"]`);

function ensure() {
  if (root) return;
  const st = document.createElement("style"); st.textContent = CSS; document.head.appendChild(st);
  root = document.createElement("div");
  root.className = "modal-overlay ie hidden";
  root.innerHTML = HTML;
  document.body.appendChild(root);
  askEl = document.createElement("div");
  askEl.className = "ie-ask";
  askEl.innerHTML = `<div class="ie-ask-box" role="alertdialog" aria-modal="true" aria-labelledby="ie-ask-t"><h4 id="ie-ask-t">Закрыть без сохранения?</h4><p>Введённые данные предмета будут потеряны.</p><div class="ie-ask-btns"><button type="button" class="btn btn-ghost" data-act="keep">Продолжить редактирование</button><button type="button" class="btn btn-danger" data-act="discard">Закрыть без сохранения</button></div></div>`;
  root.appendChild(askEl);

  root.addEventListener("click", async (e) => {
    if (e.target === root) return requestClose();
    const act = e.target.closest("[data-act]")?.dataset.act;
    if (act === "close") requestClose();
    else if (act === "keep") hideAsk();
    else if (act === "discard") { hideAsk(); close(); }
    else if (act === "save") save();
    else if (act === "add-stat") addRow("stats", "pair");
    else if (act === "add-prop") addRow("props", "single");
    else if (act === "pick-img") { const file = await pickFile(); if (file) { imgData = await compressImage(file); showImg(q('[data-act="pick-img"]'), imgData); } }
    else if (act === "pick-effect") { const file = await pickFile(); if (file) { effectImg = await compressImage(file); showImg(q('[data-act="pick-effect"]'), effectImg); } }
    else if (e.target.closest(".frow-x")) e.target.closest(".frow").remove();
  });
  f("slot").addEventListener("change", (e) => applySlot(e.target.value));
  f("boss").addEventListener("change", (e) => { if (e.target.value) bossSel.push(e.target.value); paintBosses(); });
  g("boss-chips").addEventListener("click", (e) => { const b = e.target.closest("[data-rm]"); if (!b) return; bossSel = bossSel.filter((id) => id !== b.dataset.rm); paintBosses(); });
  f("set_on").addEventListener("change", (e) => g("set-fields").classList.toggle("on", e.target.checked));
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !root.classList.contains("hidden")) { if (askEl.classList.contains("on")) hideAsk(); else requestClose(); } });
  window.addEventListener("beforeunload", (e) => { if (!root.classList.contains("hidden") && isDirty()) { e.preventDefault(); e.returnValue = ""; } });
}

function showImg(box, src) {
  const img = box.querySelector("img"); img.src = src; img.hidden = false;
  box.querySelector(".upload-hint").hidden = true;
}

function addRow(list, type, data) {
  const row = document.createElement("div");
  row.className = "frow" + (type === "single" ? " single" : "");
  row.innerHTML = (type === "single"
    ? `<input type="text" placeholder="Введите свойство…" />`
    : `<input type="text" placeholder="Название" /><input type="text" placeholder="Значение" />`) +
    `<button class="frow-x" type="button" aria-label="Удалить">${X}</button>`;
  const inputs = row.querySelectorAll("input");
  if (data !== undefined) {
    if (type === "single") inputs[0].value = data;
    else { inputs[0].value = data.label || ""; inputs[1].value = data.value || ""; }
  }
  q(`[data-list="${list}"]`).appendChild(row);
  if (data === undefined) inputs[0].focus();
}

function readRows(list, type) {
  return [...q(`[data-list="${list}"]`).querySelectorAll(".frow")].reduce((acc, row) => {
    const i = row.querySelectorAll("input");
    if (type === "single") { const v = i[0].value.trim(); if (v) acc.push(v); }
    else { const l = i[0].value.trim(), v = i[1].value.trim(); if (l || v) acc.push({ label: l, value: v }); }
    return acc;
  }, []);
}

// Поля формы зависят от категории слота (SLOT_GROUPS в constants.js)
function applySlot(slot) {
  const cat = slotCategory(slot);
  g("weapon-type").hidden = cat !== "weapon";
  g("effect").hidden = cat !== "weapon";
  g("set").hidden = !(cat === "armor" || cat === "jewelry");
  g("damage").hidden = !cat;
  g("dmax").hidden = cat === "jewelry";
  q('[data-l="dmin"]').textContent = cat === "weapon" ? "Урон (мин)" : cat === "armor" ? "Защита (ближний)" : "Защита (магия)";
  q('[data-l="dmax"]').textContent = cat === "weapon" ? "Урон (макс)" : "Защита (дальний)";
  if (cat === "weapon" || !cat) { f("set_on").checked = false; g("set-fields").classList.remove("on"); }
}

// Выбранные боссы — чипсы с крестиком; в списке остаются только ещё не выбранные
function paintBosses() {
  const name = (id) => opts.bosses.find((b) => b.id === id)?.name || "—";
  g("boss-chips").innerHTML = bossSel.map((id) => `<span class="bs-chip">${esc(name(id))}<button type="button" data-rm="${esc(id)}" aria-label="Убрать">${X}</button></span>`).join("");
  f("boss").innerHTML = `<option value="">${bossSel.length ? "Добавить ещё босса…" : "Выберите босса"}</option>` + opts.bosses.filter((b) => !bossSel.includes(b.id)).map((b) => `<option value="${esc(b.id)}">${esc(b.name)}</option>`).join("");
}

function reset() {
  imgData = effectImg = null; editId = ""; bossSel = [];
  root.querySelectorAll("[data-f]").forEach((el) => { if (el.type === "checkbox") el.checked = false; else el.value = ""; });
  f("quality").value = "epic";
  g("set-fields").classList.remove("on");
  ["stats", "props"].forEach((l) => { q(`[data-list="${l}"]`).innerHTML = ""; });
  root.querySelectorAll(".upload").forEach((b) => { b.querySelector("img").hidden = true; b.querySelector("img").removeAttribute("src"); b.querySelector(".upload-hint").hidden = false; });
  q("[data-err]").style.display = "none";
  applySlot("");
}

// Снимок формы: если он отличается от снимка при открытии, закрытие требует подтверждения
const snap = () => JSON.stringify([
  [...root.querySelectorAll("[data-f]")].map((el) => (el.type === "checkbox" ? el.checked : el.value)),
  [...root.querySelectorAll("[data-list] input, [data-list] textarea")].map((el) => el.value),
  imgData ? imgData.length : 0, effectImg ? effectImg.length : 0, bossSel,
]);
const isDirty = () => !!root && snap() !== baseline;
function hideAsk() { askEl.classList.remove("on"); }
function requestClose() { if (isDirty()) { askEl.classList.add("on"); askEl.querySelector('[data-act="keep"]').focus(); } else close(); }

function close() { askEl.classList.remove("on"); root.classList.add("hidden"); root.classList.remove("open"); }
function error(msg) { const e = q("[data-err]"); e.textContent = msg; e.style.display = "block"; }

async function save() {
  const name = f("name").value.trim(), slot = f("slot").value;
  if (!name) return error("Введите название");
  if (!slot) return error("Выберите слот");
  if (!bossSel.length) return error("Выберите хотя бы одного босса");

  const cat = slotCategory(slot);
  const effect = {};
  const en = f("effect_name").value.trim(), ed = f("effect_desc").value.trim();
  if (cat === "weapon" && (en || ed || effectImg)) { effect.name = en; effect.desc = ed; if (effectImg) effect.image = effectImg; }

  const setBonus = {};
  if (cat !== "weapon" && f("set_on").checked) {
    const sn = f("set_name").value.trim(), s2 = f("set_2").value.trim(), s4 = f("set_4").value.trim();
    if (sn || s2 || s4) { setBonus.name = sn; if (s2) setBonus.piece2 = s2; if (s4) setBonus.piece4 = s4; }
  }

  const data = {
    name, slot,
    quality: f("quality").value,
    level: f("level").value.trim(),
    damage_min: f("damage_min").value.trim() || null,
    damage_max: cat === "jewelry" ? null : (f("damage_max").value.trim() || null),
    ...bossFields(bossSel, (id) => opts.bosses.find((b) => b.id === id)?.name),
    description: f("description").value.trim(),
    stats: readRows("stats", "pair"),
    effect: cat === "weapon" ? effect : {},
    set_bonus: setBonus,
    properties: readRows("props", "single"),
    image: imgData || null,
    weapon_type: cat === "weapon" ? (f("weapon_type").value || null) : null,
  };

  const btn = q('[data-act="save"]'); btn.disabled = true; btn.textContent = "Сохранение…";
  try {
    if (editId) await updateItem(editId, data); else await addItem(data);
    close();
    opts.onSaved(editId ? "updated" : "added");
  } catch (e) {
    console.error("Ошибка сохранения:", e);
    error("Ошибка: " + e.message);
  } finally { btn.disabled = false; btn.textContent = "Сохранить"; }
}

/** openItemEditor({ item?, bosses, onSaved(kind) }) */
export function openItemEditor(o) {
  ensure();
  opts = o;
  reset();

  const item = o.item;
  q("#ie-title").textContent = item ? "Редактировать предмет" : "Добавить предмет";
  if (item) {
    editId = item.id;
    f("slot").value = item.slot || ""; applySlot(item.slot || "");
    f("name").value = item.name || ""; bossSel = itemBossIds(item).filter((id) => o.bosses.some((b) => b.id === id));
    f("description").value = item.description || ""; f("quality").value = item.quality || "epic";
    f("level").value = item.level || ""; f("damage_min").value = item.damage_min || ""; f("damage_max").value = item.damage_max || "";
    f("weapon_type").value = item.weapon_type || "";
    f("effect_name").value = item.effect?.name || ""; f("effect_desc").value = item.effect?.desc || "";
    if (item.effect?.image) { effectImg = item.effect.image; showImg(q('[data-act="pick-effect"]'), effectImg); }
    const sb = item.set_bonus;
    if (sb && (sb.name || sb.piece2 || sb.piece4)) { f("set_name").value = sb.name || ""; f("set_2").value = sb.piece2 || ""; f("set_4").value = sb.piece4 || ""; f("set_on").checked = true; g("set-fields").classList.add("on"); }
    (item.stats || []).forEach((s) => addRow("stats", "pair", s));
    (item.properties || []).forEach((p) => addRow("props", "single", p));
    if (item.image) { imgData = item.image; showImg(q('[data-act="pick-img"]'), imgData); }
  }
  root.classList.remove("hidden");
  requestAnimationFrame(() => root.classList.add("open"));
  paintBosses();
  baseline = snap();
}
