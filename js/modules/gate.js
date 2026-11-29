// ====================================================
// gate.js — заглушка «Готовим обновление».
// Показывается всем, кроме администратора. Грузит свой CSS только когда нужна.
// ВАЖНО: это защита интерфейса, а не данных — данные закрываются правилами Firestore.
// ====================================================

import { logout } from "./auth.js";

const esc = (s) => String(s ?? "").replace(/[&<>"']/g, c => ({ "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;" }[c]));

const SPHERES = [
  // x, y, диаметр, цвет, длительность, задержка, смещение, параллакс
  ["6%",  "62%", "clamp(120px,18vmax,260px)", "",    "15s", "-3s",  "40px,-50px", 1.4],
  ["78%", "10%", "clamp(150px,22vmax,320px)", "alt", "18s", "-9s",  "-50px,40px", 0.8],
  ["68%", "66%", "clamp(70px,10vmax,150px)",  "",    "12s", "-5s",  "-30px,-45px", 2.2],
  ["16%", "12%", "clamp(60px,8vmax,120px)",   "alt", "11s", "-2s",  "35px,30px",  2.6],
  ["44%", "78%", "clamp(90px,12vmax,190px)",  "alt", "16s", "-8s",  "30px,-35px", 1.1],
  ["88%", "44%", "clamp(40px,5vmax,80px)",    "",    "9s",  "-1s",  "-25px,30px", 3],
  ["30%", "38%", "clamp(34px,4vmax,64px)",    "alt", "10s", "-6s",  "20px,-30px", 3.2],
  ["54%", "6%",  "clamp(46px,6vmax,96px)",    "",    "13s", "-4s",  "-30px,25px", 2],
];

// Вращающаяся стеклянная сфера: каркас из меридианов, которые «поворачиваются» за счёт сжатия по X
const GLOBE = `<svg class="gate-globe" viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" aria-hidden="true">
  <defs><radialGradient id="gg" cx="35%" cy="28%" r="80%">
    <stop offset="0" style="stop-color:#fff;stop-opacity:.85"/><stop offset=".35" style="stop-color:var(--accent);stop-opacity:.28"/><stop offset="1" style="stop-color:var(--accent);stop-opacity:.06"/>
  </radialGradient></defs>
  <circle cx="24" cy="24" r="19" fill="url(#gg)"/>
  <ellipse class="mer m1" cx="24" cy="24" rx="19" ry="19"/>
  <ellipse class="mer m2" cx="24" cy="24" rx="19" ry="19"/>
  <ellipse class="mer m3" cx="24" cy="24" rx="19" ry="19"/>
  <ellipse cx="24" cy="24" rx="19" ry="6"/>
  <path d="M7.5 15.5Q24 21 40.5 15.5M7.5 32.5Q24 27 40.5 32.5" opacity=".55"/>
  <ellipse class="shine" cx="17" cy="14" rx="4.5" ry="2.4" transform="rotate(-35 17 14)" fill="#fff" stroke="none" opacity=".7"/>
</svg>`;

function markup(user) {
  const spheres = SPHERES.map(([x, y, d, alt, t, dl, off, k]) => {
    const [dx, dy] = off.split(",");
    return `<i class="sph ${alt}" style="--x:${x};--y:${y};--d:${d};--t:${t};--dl:${dl};--dx:${dx};--dy:${dy};--k:${k}"></i>`;
  }).join("");

  const body = user
    ? `<h1 class="gate-title">Обновление ещё готовится</h1>
       <p class="gate-sub">Зайдите позже: как только всё будет готово, сайт снова откроется.</p>
       <div class="gate-who">Вы вошли как ${esc(user.email)}</div>
       <div class="gate-actions"><button class="btn btn-ghost" id="gate-switch">Войти в другой аккаунт</button></div>`
    : `<h1 class="gate-title">Готовим сферическое обновление</h1>
       <p class="gate-sub">Скоро здесь станет ещё красивее и быстрее. Если вы из команды, войдите в аккаунт.</p>
       <div class="gate-actions"><a class="btn btn-primary" href="/pages/login.html">Войти</a></div>`;

  return `<div class="spheres" aria-hidden="true">${spheres}</div>
    <div class="gate-card">
      <div class="gate-brand"><img src="/assets/img/logo.webp" alt="" />DVScorp</div>
      ${GLOBE}${body}
      <div class="gate-progress" aria-hidden="true"><i></i></div>
    </div>`;
}

async function loadCss() {
  if (document.getElementById("gate-css")) return;
  await new Promise((res) => {
    const l = document.createElement("link");
    l.id = "gate-css"; l.rel = "stylesheet"; l.href = "/css/gate.css";
    l.onload = l.onerror = res;
    document.head.appendChild(l);
  });
}

export async function showGate(user) {
  await loadCss();
  let root = document.getElementById("gate-root");
  if (!root) { root = document.createElement("div"); root.id = "gate-root"; document.body.appendChild(root); }
  root.className = "gate";
  root.innerHTML = markup(user);

  document.getElementById("gate-switch")?.addEventListener("click", async () => {
    try { await logout(); } catch {}
    location.href = "/pages/login.html";
  });

  // лёгкий параллакс сфер за курсором
  if (matchMedia("(hover: hover) and (pointer: fine)").matches) {
    root.addEventListener("pointermove", (e) => {
      root.style.setProperty("--px", ((e.clientX / innerWidth) - 0.5) * 36);
      root.style.setProperty("--py", ((e.clientY / innerHeight) - 0.5) * 36);
    }, { passive: true });
  }
  requestAnimationFrame(() => root.classList.add("on"));
}

export function hideGate() {
  document.documentElement.classList.remove("gate-lock");
  document.getElementById("gate-root")?.remove();
}
