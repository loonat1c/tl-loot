// ====================================================
// fx.js — мелкие эффекты интерфейса (без зависимостей)
//  · блик стекла, следующий за курсором
//  · плавающая подсветка в навбаре
//  · count-up для чисел
// ====================================================

const SHEEN_SELECTOR = [
  ".card", ".stat-card", ".quick-nav-link", ".last-raid-panel",
  ".item-card", ".full-card", ".character-card", ".raid-list-item",
  ".boss-detail", ".profile-header", ".settings-card",
].join(",");

const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
const canHover     = matchMedia("(hover: hover) and (pointer: fine)").matches;

// ── Блик на стекле ───────────────────────────────────
function initSheen() {
  if (reduceMotion || !canHover) return;

  let raf = 0, target = null, x = 0, y = 0;

  document.addEventListener("pointermove", (e) => {
    const el = e.target.closest?.(SHEEN_SELECTOR);
    if (!el) return;
    if (!el.classList.contains("glass-sheen")) {
      // не вешаем блик на элементы, у которых ::after уже занят страницей
      const after = getComputedStyle(el, "::after").content;
      if (after && after !== "none" && after !== "normal") return;
      if (getComputedStyle(el).position === "static") return;
      el.classList.add("glass-sheen");
    }
    const r = el.getBoundingClientRect();
    target = el; x = e.clientX - r.left; y = e.clientY - r.top;
    if (!raf) raf = requestAnimationFrame(() => {
      raf = 0;
      target.style.setProperty("--mx", x + "px");
      target.style.setProperty("--my", y + "px");
    });
  }, { passive: true });
}

// ── Подсветка под наведённой ссылкой навбара ─────────
export function initNavIndicator() {
  const links = document.querySelector(".nav-links");
  if (!links || links.querySelector(".nav-indicator") || reduceMotion || !canHover) return;

  const ind = document.createElement("span");
  ind.className = "nav-indicator";
  links.prepend(ind);

  const moveTo = (a) => {
    ind.style.width = a.offsetWidth + "px";
    ind.style.height = a.offsetHeight + "px";
    ind.style.transform = `translate(${a.offsetLeft}px, ${a.offsetTop}px)`;
    ind.classList.add("on");
  };
  links.querySelectorAll("a").forEach((a) => {
    a.addEventListener("pointerenter", () => moveTo(a));
    a.addEventListener("focus", () => moveTo(a));
  });
  links.addEventListener("pointerleave", () => ind.classList.remove("on"));
}

// ── Count-up ─────────────────────────────────────────
// countUp(el, 1280, v => fmt(v))
export function countUp(el, to, format = (v) => String(v), duration = 900) {
  if (!el) return;
  if (reduceMotion || !isFinite(to) || to <= 0) { el.textContent = format(to); return; }
  const t0 = performance.now();
  const step = (now) => {
    const p = Math.min(1, (now - t0) / duration);
    const eased = 1 - Math.pow(1 - p, 4);
    el.textContent = format(Math.round(to * eased));
    if (p < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

export function initFx() {
  initSheen();
}
