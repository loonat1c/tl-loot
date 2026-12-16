// ====================================================
// navbar.js — навбар и переключатель темы (бело-синяя / T&L)
// ====================================================

import { initAuth, authReady, currentUser, currentRole, logout, canWrite, isModerator, isAdmin } from "./auth.js";
import { initFx, initNavIndicator } from "./fx.js";
import { initNotifications } from "./notifications.js";

const THEME_KEY = "tl_theme_v2";   // новый ключ: у всех по умолчанию бело-синяя тема
const NAV_KEY   = "tl_nav4:";      // кэш разметки навбара (его читает boot.js)

let navbarInitialized = false;
let currentTheme = "light";

// Всегда возвращает true (оставлено для совместимости со страницами, которые ждут результат)
export async function initNavbar() {
  if (navbarInitialized) return true;
  navbarInitialized = true;

  // тему boot.js уже применил до отрисовки — здесь только синхронизируем состояние
  currentTheme = localStorage.getItem(THEME_KEY) === "tl" ? "tl" : "light";

  await initAuth();
  await authReady;

  // Подсказка админских кнопок: страницы рисуют их сразу, не дожидаясь проверки роли
  try { localStorage.setItem("tl_admin_hint", isAdmin() ? "1" : "0"); } catch {}

  const nav = document.getElementById("main-nav");
  if (!nav) return true;

  // Рисуем во временном элементе и подменяем DOM только если разметка изменилась:
  // навбар, показанный из кэша boot.js, остаётся на месте — без «моргания».
  const probe = document.createElement("nav");
  renderNav(probe);
  const norm = (h) => h.replace(/<span class="nav-indicator[^>]*><\/span>/, "").replace(/>\s+</g, "><").trim();
  if (norm(probe.innerHTML) !== norm(nav.innerHTML)) nav.innerHTML = probe.innerHTML;
  updateRoleElements();
  setupMobileMenu();
  setupThemeControls();
  initNavIndicator();
  initFx();
  initNotifications();

  // Запоминаем готовую разметку (вместе с положением плашки, когда она доехала):
  // на следующей странице boot.js покажет её мгновенно
  setTimeout(() => {
    try {
      const c = nav.cloneNode(true);   // без счётчика колокольчика: он считается заново
      c.querySelector('.bell-badge')?.classList.remove('on'); c.querySelector('.bell-badge')?.replaceChildren();
      c.querySelector('#nav-bell')?.classList.remove('has', 'ring');
      localStorage.setItem(NAV_KEY + location.pathname, c.innerHTML);
    } catch {}
  }, 900);
  return true;
}

function applyTheme(theme) {
  currentTheme = theme;
  document.documentElement.setAttribute("data-theme", theme);
  try { localStorage.setItem(THEME_KEY, theme); } catch {}
}

// ── Рендер навбара ─────────────────────────────────
function renderNav(nav) {
  const isAuth      = !!currentUser;
  const email       = currentUser?.email || "";
  const isUserAdmin = isAdmin();

  const p          = window.location.pathname;
  const isItems    = p.includes('items.html');
  const isAdmin_p  = p.includes('admin.html');
  const isRaid     = p.includes('raids.html');
  const isBosses   = p.includes('bosses.html');
  const isProfile  = p.includes('profile.html');
  const isCp       = p.includes('cp.html');

  nav.innerHTML = `
    <div class="navbar-inner">

      <div class="nav-left">
        <a href="/index.html" class="nav-brand" aria-label="На главную">
          <img src="/assets/img/logo.webp" alt="TL Loot" class="nav-logo" width="38" height="42" decoding="async" />
          <span class="nav-word">DVScorp</span>
        </a>
        <button class="nav-toggle" id="nav-toggle" aria-label="Меню">
          <span></span><span></span><span></span>
        </button>
      </div>

      <div class="nav-center" id="nav-menu">
        <div class="nav-links">
          <a href="/pages/raids.html" class="${isRaid ? 'active' : ''}">
            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14.5 17.5L3 6V3h3l11.5 11.5"/><path d="M13 19l6-6"/><path d="M16 16l4 4"/><path d="M19 21l2-2"/><path d="M14.5 6.5L18 3h3v3l-3.5 3.5"/><path d="M5 14l4 4"/><path d="M7 17l-3 3"/><path d="M3 19l2 2"/></svg>
            <span>Рейды</span>
          </a>
          <a href="/pages/items.html" class="${isItems ? 'active' : ''}">
            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 3h12l4 6-10 13L2 9z"/><path d="M11 3L8 9l4 13 4-13-3-6"/><path d="M2 9h20"/></svg>
            <span>Предметы</span>
          </a>
          <a href="/pages/bosses.html" class="${isBosses ? 'active' : ''}">
            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="9" cy="12" r="1"/><circle cx="15" cy="12" r="1"/><path d="M8 20v2h8v-2"/><path d="M12.5 17l-.5-1-.5 1h1z"/><path d="M16 20a2 2 0 001.56-3.25 8 8 0 10-11.12 0A2 2 0 008 20"/></svg>
            <span>Боссы</span>
          </a>
          <a href="/pages/cp.html" class="${isCp ? 'active' : ''}">
            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 00-3-3.9M16 3.1a4 4 0 010 7.8"/></svg>
            <span>КП</span>
          </a>
          ${isAuth && isModerator() ? `
            <a href="/pages/admin.html" class="${isAdmin_p ? 'active' : ''}">
              <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="M9 12l2 2 4-4"/></svg>
              <span>Админка</span>
            </a>
          ` : ''}
        </div>
      </div>

      <div class="nav-right">
        ${isAuth ? `
          <button class="nav-bell" id="nav-bell" type="button" aria-label="Уведомления" aria-expanded="false" title="Уведомления">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M18 8a6 6 0 10-12 0c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.7 21a2 2 0 01-3.4 0"/></svg>
            <span class="bell-badge"></span>
          </button>
          <a href="/pages/profile.html" class="btn-profile ${!isProfile ? 'active' : ''}" id="btn-profile">
            <span class="profile-avatar">${email.charAt(0).toUpperCase()}</span>
            <span class="profile-email">${email.split('@')[0]}</span>
          </a>
        ` : `
          <a href="/pages/login.html"    class="btn-login">Войти</a>
          <a href="/pages/register.html" class="btn-register">Регистрация</a>
        `}

        <!-- Переключатель темы -->
        <button class="theme-switch" id="theme-toggle" role="switch" aria-checked="${currentTheme === 'light'}" aria-label="Сменить тему" title="Тема: T&L / бело-синяя">
          <span class="ts-ico ts-tl"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 18l2-11 5 5 3-8 3 8 5-5 2 11z"/><path d="M2 21h20"/></svg></span>
          <span class="ts-ico ts-light"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg></span>
          <span class="ts-knob"></span>
        </button>

        ${isAuth ? `
          <button class="btn-logout" id="btn-logout" title="Выйти">
            <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor"><path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4" stroke-width="2" stroke-linecap="round"/><path d="M16 17l5-5-5-5" stroke-width="2" stroke-linecap="round"/><path d="M21 12H9" stroke-width="2" stroke-linecap="round"/></svg>
          </button>
        ` : ''}
      </div>

    </div>
  `;

  // Выход
  document.getElementById("btn-logout")?.addEventListener("click", async () => {
    Object.keys(localStorage).filter(k => k.startsWith(NAV_KEY)).forEach(k => localStorage.removeItem(k));
    try { localStorage.setItem("tl_admin_hint", "0"); } catch {}
    await logout();
    window.location.href = "/index.html";
  });
}

// ── Мобильное меню ─────────────────────────────────
function updateRoleElements() {
  document.querySelectorAll("[data-role='admin']").forEach(el =>
    el.classList.toggle("hidden", currentRole !== "admin")
  );
  document.querySelectorAll("[data-role='moderator']").forEach(el =>
    el.classList.toggle("hidden", !canWrite())
  );
}

function setupMobileMenu() {
  const toggle = () => {
    const menu   = document.getElementById("nav-menu");
    const btn    = document.getElementById("nav-toggle");
    if (!menu || !btn) return;
    const isOpen = menu.classList.toggle("open");
    btn.classList.toggle("open", isOpen);
  };

  document.getElementById("nav-toggle")?.addEventListener("click", toggle);

  document.addEventListener("click", e => {
    const menu = document.getElementById("nav-menu");
    const btn  = document.getElementById("nav-toggle");
    if (menu && btn && !btn.contains(e.target) && !menu.contains(e.target)) {
      menu.classList.remove("open");
      btn.classList.remove("open");
    }
  });

  document.querySelectorAll("#nav-menu a").forEach(link =>
    link.addEventListener("click", () => {
      if (window.innerWidth <= 992) {
        document.getElementById("nav-menu")?.classList.remove("open");
        document.getElementById("nav-toggle")?.classList.remove("open");
      }
    })
  );
}

// ── Переключатель темы ─────────────────────────────
function setupThemeControls() {
  const btn = document.getElementById("theme-toggle");
  if (!btn) return;
  btn.addEventListener("click", () => {
    const next = currentTheme === 'tl' ? 'light' : 'tl';
    applyTheme(next);
    btn.setAttribute("aria-checked", String(next === 'light'));
  });
}
