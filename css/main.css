/* ====================================================
   main.css — TL Loot UI
   Тёмная / Светлая / Throne & Liberty темы
   ==================================================== */
/* ── Сброс ───────────────────────────────────────── */
*, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
/* ════════════════════════════════════════════════════
   ТОКЕНЫ  ·  Liquid Glass
   Три темы: тёмная (по умолчанию), светлая, Throne & Liberty.
   Акцентный цвет подставляет navbar.js (--accent, --accent-rgb).
   ════════════════════════════════════════════════════ */
:root, [data-theme="light"] {
  --bg:          #e8eefb;
  --solid:       #f9fbff;
  --bg-card:     rgba(255,255,255,0.72);
  --bg-card2:    rgba(37,99,235,0.06);
  --bg-hover:    rgba(37,99,235,0.1);
  --border:      rgba(30,64,140,0.15);
  --border-soft: rgba(30,64,140,0.08);

  --text:        #1b2b5e;
  --text-muted:  #4b5a80;
  --text-faint:  #8e9bbd;

  --glass-fill:  linear-gradient(155deg, rgba(255,255,255,0.92) 0%, rgba(255,255,255,0.58) 58%, rgba(236,244,255,0.78) 100%);
  --glass-edge:  inset 0 1px 0 #ffffff, inset 0 0 0 1px rgba(255,255,255,0.6);
  --glass-line:  rgba(37,99,235,0.15);
  --scrim:       rgba(15,27,61,0.36);

  --shadow-sm:   0 1px 2px rgba(30,64,140,0.08), 0 14px 30px -18px rgba(30,64,140,0.38);
  --shadow-md:   0 34px 70px -28px rgba(30,64,140,0.5);

  --accent:      #2563eb;
  --accent-soft: #1d4ed8;
  --accent-rgb:  37,99,235;
  --accent-glow: rgba(37,99,235,0.16);
  --accent-text: #ffffff;
  --radius:      18px;
  --radius-sm:   12px;
  --radius-lg:   26px;
  --font:        'Segoe UI Variable Text', 'Segoe UI', system-ui, -apple-system, 'Helvetica Neue', Arial, sans-serif;
  --font-head:   'Segoe UI Variable Display', 'Segoe UI Variable Text', 'Segoe UI', system-ui, -apple-system, 'Helvetica Neue', Arial, sans-serif;
  --font-brand:  'HeaderFont', var(--font);   /* фирменный шрифт: только название DVScorp */
  --font-mono:   'Cascadia Mono', 'Consolas', monospace;
  --ease:        cubic-bezier(0.22, 1, 0.36, 1);
  --spring:      cubic-bezier(0.34, 1.45, 0.64, 1);

  --success:     #0d9a68;
  --success-bg:  rgba(13,154,104,0.12);
  --danger:      #d62f3f;
  --danger-bg:   rgba(214,47,63,0.1);
  --warning:     #b86e00;
  --warning-bg:  rgba(184,110,0,0.12);

  color-scheme: light;
}
[data-theme="tl"] {
  --bg:          #0a1226;
  --solid:       #121c36;
  --bg-card:     rgba(214,182,120,0.07);
  --bg-card2:    rgba(214,182,120,0.06);
  --bg-hover:    rgba(214,182,120,0.1);
  --border:      rgba(214,182,120,0.26);
  --border-soft: rgba(214,182,120,0.13);

  --text:        #eee5cf;
  --text-muted:  #a1957a;
  --text-faint:  #5f563f;

  --glass-fill:  linear-gradient(155deg, rgba(214,182,120,0.12) 0%, rgba(120,150,210,0.045) 55%, rgba(214,182,120,0.06) 100%);
  --glass-edge:  inset 0 1px 0 rgba(255,236,190,0.3), inset 0 0 0 1px rgba(214,182,120,0.06);
  --glass-line:  rgba(214,182,120,0.28);

  --accent:      #c9aa71;
  --accent-soft: #ecd49a;
  --accent-rgb:  201,170,113;
  --accent-glow: rgba(201,170,113,0.2);
  --accent-text: #0a0e1a;

  --success:     #74c98a;
  --success-bg:  rgba(116,201,138,0.12);
  --danger:      #e8645f;
  --danger-bg:   rgba(232,100,95,0.12);
  --warning:     #ecb04a;
  --warning-bg:  rgba(236,176,74,0.12);

  color-scheme: dark;
}
/* ── Акцентный transition при смене темы ─────────── */
body, .navbar, .card, input, select, textarea, .btn, .badge, .toast {
  transition:
    background-color 0.25s ease,
    border-color 0.25s ease,
    color 0.25s ease,
    box-shadow 0.25s ease;
}
/* ── Кастомный шрифт (woff2, только кириллица + латиница: 11 КБ вместо 896 КБ) ── */
@font-face {
  font-family: 'HeaderFont';
  src: url('/assets/fonts/headerfont.woff2') format('woff2');
  font-weight: normal;
  font-style: normal;
  font-display: swap;
}
/* ── Base ─────────────────────────────────────────── */
body {
  font-family: var(--font);
  background: var(--bg);
  color: var(--text);
  min-height: 100vh;
  line-height: 1.55;
}
h1, h2, h3, h4, h5, h6 {
  font-family: var(--font-head);
  font-weight: 700;
  letter-spacing: -0.012em;
}
/* ── Контейнер ───────────────────────────────────── */
.container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 2rem 1.5rem;
}
/* ── Кнопки ──────────────────────────────────────── */
.btn {
  font-family: var(--font);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.4rem;
  padding: 0.5rem 1.1rem;
  border-radius: var(--radius-sm);
  border: none;
  font-size: 0.9rem;
  font-weight: 500;
  cursor: pointer;
  transition: opacity 0.15s, transform 0.1s, box-shadow 0.15s;
  text-decoration: none;
  line-height: 1.4;
}
.btn:hover {
  opacity: 0.88;
  text-decoration: none;
}
.btn:active { transform: scale(0.97); }
.btn-primary {
  background: var(--accent);
  color: var(--accent-text);
}
.btn-primary:hover {
  opacity: 1;
  box-shadow: 0 4px 14px var(--accent-glow);
  filter: brightness(1.08);
}
.btn-success { background: linear-gradient(180deg, #25b884, #0d9a68); color: #fff; box-shadow: inset 0 1px 0 rgba(255,255,255,0.35), 0 8px 18px -10px #0d9a68; }
.btn-danger  { background: linear-gradient(180deg, #ef5b5b, #d63a3a); color: #fff; box-shadow: inset 0 1px 0 rgba(255,255,255,0.3), 0 8px 18px -10px #d63a3a; }
.btn-ghost {
  background: var(--bg-card2);
  color: var(--text);
  border: 1px solid var(--border);
}
.btn-ghost:hover {
  opacity: 1;
  border-color: var(--accent);
  background: var(--accent-glow);
  color: var(--accent-soft);
}
.btn-sm {
  padding: 0.3rem 0.7rem;
  font-size: 0.8rem;
}
/* ── Карточки ────────────────────────────────────── */
.card {
  background: var(--bg-card);
  border: 1px solid var(--border);
  border-radius: var(--radius);
  padding: 1.25rem;
  box-shadow: var(--shadow-sm);
}
/* ── Формы ───────────────────────────────────────── */
.form-group {
  display: flex;
  flex-direction: column;
  gap: 0.4rem;
  margin-bottom: 1rem;
}
label {
  font-size: 0.85rem;
  color: var(--text-muted);
  font-weight: 500;
}
input, select, textarea {
  background: var(--bg-card2);
  border: 1px solid var(--border);
  border-radius: var(--radius-sm);
  color: var(--text);
  padding: 0.5rem 0.75rem;
  font-family: var(--font);
  font-size: 0.9rem;
  width: 100%;
  transition: border-color 0.15s, box-shadow 0.15s;
}
input:focus, select:focus, textarea:focus {
  outline: none;
  border-color: var(--accent);
  box-shadow: 0 0 0 3px var(--accent-glow);
}
input::placeholder { color: var(--text-faint); }
select option { background: var(--bg-card2); color: var(--text); }
/* ── Бейджи ──────────────────────────────────────── */
.badge {
  display: inline-block;
  padding: 0.2rem 0.55rem;
  border-radius: 4px;
  font-size: 0.72rem;
  font-weight: 600;
  letter-spacing: 0.02em;
}
.badge-purple { background: rgba(124,58,237,0.15); color: #a78bfa; border: 1px solid rgba(124,58,237,0.35); }
.badge-secondary { background: var(--bg-card2); color: var(--text-muted); border: 1px solid var(--border); }
.badge-user { background: rgba(99,102,241,0.15); color: #818cf8; border: 1px solid rgba(99,102,241,0.35); }
.badge-locked { background: var(--danger-bg); color: var(--danger); border: 1px solid rgba(248,113,113,0.3); }
.badge-free { background: var(--success-bg); color: var(--success); border: 1px solid rgba(52,211,153,0.3); }
.badge-frozen { background: var(--warning-bg); color: var(--warning); border: 1px solid rgba(251,191,36,0.3); }
/* ── Утилиты ─────────────────────────────────────── */
.hidden { display: none !important; }
.mt-1 { margin-top: 0.5rem; }
.mt-2 { margin-top: 1rem; }
.mt-3 { margin-top: 1.5rem; }
.flex { display: flex; }
.gap-1 { gap: 0.5rem; }
.gap-2 { gap: 1rem; }
.items-center { align-items: center; }
.justify-between { justify-content: space-between; }
.text-muted { color: var(--text-muted); }
.text-danger { color: var(--danger); }
.text-success { color: var(--success); }
/* ── Уведомления ─────────────────────────────────── */
.toast {
  position: fixed;
  bottom: 1.5rem;
  right: 1.5rem;
  background: var(--bg-card);
  border: 1px solid var(--border);
  border-radius: var(--radius);
  padding: 0.8rem 1.25rem;
  font-size: 0.9rem;
  z-index: 9999;
  animation: slideIn 0.2s ease;
  color: var(--text);
  box-shadow: var(--shadow-md);
  max-width: 320px;
}
.toast.success { border-color: var(--success); color: var(--success); background: var(--success-bg); }
.toast.error { border-color: var(--danger);  color: var(--danger);  background: var(--danger-bg); }
@keyframes slideIn {
  from { transform: translateY(10px); opacity: 0; }
  to   { transform: translateY(0);    opacity: 1; }
}
/* ── Спиннер ─────────────────────────────────────── */
.spinner {
  width: 20px; height: 20px;
  border: 2px solid var(--border);
  border-top-color: var(--accent);
  border-radius: 50%;
  animation: spin 0.6s linear infinite;
  display: inline-block;
}
@keyframes spin { to { transform: rotate(360deg); } }
/* ── Страница логина ─────────────────────────────── */
.login-wrap {
  max-width: 380px;
  margin: 4rem auto;
}
/* ── Заголовки страниц ───────────────────────────── */
.page-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 1.5rem;
  flex-wrap: wrap;
  gap: 0.75rem;
}
.page-header h2 {
  font-size: 1.8rem;
}
/* ── Модальное окно ──────────────────────────────── */
.modal-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0,0,0,0.65);
  z-index: 200;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 1rem;
  opacity: 0;
  visibility: hidden;
  transition: opacity 0.25s, visibility 0.25s;
}
.modal-overlay.open {
  opacity: 1;
  visibility: visible;
}
.modal {
  background: var(--bg-card);
  border: 1px solid var(--border);
  border-radius: var(--radius-lg);
  padding: 1.5rem;
  width: 100%;
  max-width: 520px;
  max-height: 90vh;
  overflow-y: auto;
  transform: scale(0.96) translateY(8px);
  transition: transform 0.25s ease;
  box-shadow: var(--shadow-md);
}
.modal-overlay.open .modal {
  transform: scale(1) translateY(0);
}
.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1.25rem;
}
.modal-header h3 {
  font-size: 1.1rem;
}
.btn-close {
  background: none;
  border: none;
  color: var(--text-muted);
  font-size: 1.25rem;
  cursor: pointer;
  line-height: 1;
  padding: 0.25rem;
  border-radius: 4px;
  transition: background 0.15s, color 0.15s;
}
.btn-close:hover {
  background: var(--bg-card2);
  color: var(--text);
}
/* ── Адаптивность ─────────────────────────────────── */
@media (max-width: 768px) {
.container { padding: 1rem; }
.page-header { flex-direction: column; align-items: flex-start; }
.modal { padding: 1rem; margin: 0.5rem; border-radius: var(--radius); }
}
/* ════════════════════════════════════════════════════
   НАВБАР
   ════════════════════════════════════════════════════ */
.navbar {
  background: var(--bg-card);
  border-bottom: 1px solid var(--border);
  position: sticky;
  top: 0;
  z-index: 100;
  backdrop-filter: blur(16px);
  -webkit-backdrop-filter: blur(16px);
  /* полупрозрачность через bg: */
  background: color-mix(in srgb, var(--bg-card) 92%, transparent);
}
.navbar-inner {
  max-width: 1400px;
  margin: 0 auto;
  padding: 0 1.5rem;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  min-height: 56px;
}
.nav-left {
  display: flex;
  align-items: center;
  gap: 1rem;
  flex-shrink: 0;
}
.nav-brand {
  display: flex;
  align-items: center;
  text-decoration: none;
  transition: opacity 0.2s;
}
.nav-brand:hover { opacity: 0.8; }
.nav-brand .nav-logo {
  height: 40px;
  width: auto;
  display: block;
  filter: drop-shadow(0 0 6px var(--accent-glow));
  transition: filter 0.3s;
}
.nav-brand:hover .nav-logo {
  filter: drop-shadow(0 0 10px var(--accent-glow));
}
/* ── Бургер ──────────────────────────────────────── */
.nav-toggle {
  display: none;
  flex-direction: column;
  gap: 5px;
  background: none;
  border: none;
  padding: 6px;
  cursor: pointer;
  border-radius: var(--radius-sm);
  transition: background 0.2s;
}
.nav-toggle:hover { background: var(--bg-card2); }
.nav-toggle span {
  display: block;
  width: 24px;
  height: 2px;
  background: var(--text-muted);
  border-radius: 2px;
  transition: all 0.3s ease;
}
.nav-toggle.open span:nth-child(1) { transform: rotate(45deg) translate(5px, 5px); background: var(--text); }
.nav-toggle.open span:nth-child(2) { opacity: 0; }
.nav-toggle.open span:nth-child(3) { transform: rotate(-45deg) translate(5px, -5px); background: var(--text); }
/* ── Навигация ───────────────────────────────────── */
.nav-center {
  flex: 1;
  display: flex;
  justify-content: center;
}
.nav-links {
  display: flex;
  align-items: center;
  gap: 0.2rem;
  flex-wrap: nowrap;
}
.nav-links a {
  display: flex;
  align-items: center;
  gap: 0.4rem;
  padding: 0.4rem 0.8rem;
  border-radius: var(--radius-sm);
  color: var(--text-muted);
  text-decoration: none;
  font-size: 0.85rem;
  font-weight: 500;
  transition: color 0.2s, background 0.2s;
  white-space: nowrap;
  position: relative;
}
.nav-links a svg {
  flex-shrink: 0;
  fill: none;
  stroke: currentColor;
}
.nav-links a:hover {
  color: var(--text);
  background: var(--bg-card2);
}
.nav-links a.active {
  color: var(--accent-soft);
  background: var(--accent-glow);
}
.nav-links a.active::after {
  content: '';
  position: absolute;
  bottom: 3px;
  left: 12px;
  right: 12px;
  height: 2px;
  background: var(--accent);
  border-radius: 2px;
}
/* ── Правая часть навбара ────────────────────────── */
.nav-right {
  display: flex;
  align-items: center;
  gap: 0.4rem;
  flex-shrink: 0;
}
/* Профиль */
.btn-profile {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.3rem 0.7rem 0.3rem 0.4rem;
  border-radius: var(--radius-sm);
  text-decoration: none;
  color: var(--text-muted);
  transition: all 0.2s ease;
  background: var(--bg-card2);
  border: 1px solid var(--border);
}
.btn-profile:hover {
  border-color: var(--accent);
  color: var(--text);
  background: var(--bg-card);
}
.btn-profile.active {
  border-color: var(--accent);
  background: var(--accent-glow);
  color: var(--accent-soft);
}
.btn-profile .profile-avatar {
  width: 28px;
  height: 28px;
  border-radius: 50%;
  background: var(--accent);
  color: var(--accent-text);
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 700;
  font-size: 0.78rem;
}
.btn-profile .profile-email {
  font-size: 0.8rem;
  max-width: 100px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
/* ── Переключатель темы (иконка) ─────────────────── */
/* Иконки темы */
/* T&L — специальная иконка */
/* ── Попап выбора цвета/темы ─────────────────────── */
/* ── Попап ───────────────────────────────────────── */
/* Секции попапа */
/* Переключатель тем в попапе */
/* Превью тёмной темы */
/* Превью светлой темы */
/* Превью T&L */
/* Цветовая сетка */
/* ── Кнопка выхода ───────────────────────────────── */
.btn-logout {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 34px;
  height: 34px;
  border-radius: var(--radius-sm);
  background: none;
  border: 1px solid transparent;
  color: var(--text-muted);
  cursor: pointer;
  transition: all 0.2s ease;
}
.btn-logout:hover {
  color: var(--danger);
  background: var(--danger-bg);
  border-color: rgba(248,113,113,0.2);
}
/* ── Войти / Регистрация ─────────────────────────── */
.btn-login {
  padding: 0.35rem 0.9rem;
  border-radius: var(--radius-sm);
  color: var(--text-muted);
  text-decoration: none;
  font-size: 0.85rem;
  font-weight: 500;
  transition: all 0.2s ease;
  border: 1px solid transparent;
}
.btn-login:hover {
  color: var(--text);
  background: var(--bg-card2);
  border-color: var(--border);
}
.btn-register {
  padding: 0.35rem 1.1rem;
  border-radius: var(--radius-sm);
  color: var(--accent-text);
  text-decoration: none;
  font-size: 0.85rem;
  font-weight: 600;
  transition: all 0.2s ease;
  background: var(--accent);
  border: 1px solid var(--accent);
}
.btn-register:hover {
  filter: brightness(1.1);
  transform: translateY(-1px);
  box-shadow: 0 4px 14px var(--accent-glow);
}
/* ════════════════════════════════════════════════════
   АДАПТИВ
   ════════════════════════════════════════════════════ */
@media (max-width: 1200px) {
.nav-links a span { display: none; }
.nav-links a { padding: 0.4rem 0.6rem; }
}
@media (max-width: 992px) {
.nav-toggle { display: flex; }
.nav-center {
    position: absolute;
    top: 100%;
    left: 0;
    right: 0;
    background: var(--bg-card);
    border-bottom: 1px solid var(--border);
    padding: 0;
    max-height: 0;
    overflow: hidden;
    transition: max-height 0.35s ease, padding 0.3s ease;
    box-shadow: 0 8px 24px rgba(0,0,0,0.25);
  }
.nav-center.open {
    max-height: 400px;
    padding: 0.6rem 1rem;
  }
.nav-links {
    flex-direction: column;
    align-items: stretch;
    gap: 0.15rem;
  }
.nav-links a {
    padding: 0.5rem 0.75rem;
    border-radius: var(--radius-sm);
    font-size: 0.9rem;
  }
.nav-links a span { display: inline; }
.nav-links a svg { width: 20px; height: 20px; }
.nav-links a.active::after { display: none; }
}
@media (max-width: 480px) {
.btn-profile .profile-email { display: none; }
.btn-profile { padding: 0.3rem; border-radius: 50%; }
.navbar-inner { padding: 0 0.75rem; }
.nav-brand .nav-logo { height: 34px; }
.btn-register { padding: 0.25rem 0.8rem; font-size: 0.8rem; }
.btn-login { display: none; }
}
/* ═══════════════════════════════════════════════════════════════
   LIQUID GLASS — слой оформления
   Правило производительности: размытие (backdrop-filter) только на
   нескольких крупных поверхностях (навбар, модалки, большие панели).
   Повторяющиеся карточки — «стекло» без размытия: градиент + блик
   по верхней кромке. Выглядит так же, но не нагружает GPU.
   ═══════════════════════════════════════════════════════════════ */
html { scroll-behavior: smooth; -webkit-text-size-adjust: 100%; }
body {
  font-feature-settings: "tnum" 1, "cv11" 1;
  -webkit-font-smoothing: antialiased;
  background: var(--bg);
  isolation: isolate;
}
/* ── Фон: статичные цветовые пятна под акцент ─────── */
body::before {
  content: '';
  position: fixed;
  inset: 0;
  z-index: -2;
  pointer-events: none;
}
body::before, [data-theme="light"] body::before {
  background:
    radial-gradient(58vmax 44vmax at 8% -8%,   rgba(37,99,235,0.26),  transparent 62%),
    radial-gradient(50vmax 40vmax at 98% 2%,   rgba(56,189,248,0.30), transparent 64%),
    radial-gradient(46vmax 38vmax at 2% 64%,   rgba(99,102,241,0.14), transparent 64%),
    radial-gradient(54vmax 44vmax at 92% 98%,  rgba(37,99,235,0.20),  transparent 62%);
}
[data-theme="tl"] body::before {
  background:
    radial-gradient(58vmax 44vmax at 8% -8%,   rgba(201,170,113,0.30), transparent 62%),
    radial-gradient(50vmax 40vmax at 98% 4%,   rgba(70,120,230,0.34),  transparent 64%),
    radial-gradient(46vmax 38vmax at 4% 62%,   rgba(60,100,210,0.18),  transparent 64%),
    radial-gradient(54vmax 44vmax at 90% 98%,  rgba(201,170,113,0.18), transparent 62%);
}
/* ── Пространство ─────────────────────────────────── */
.container { max-width: 1240px; padding: 2.75rem 2rem 4.5rem; }
.page-header { margin-bottom: 2.25rem; gap: 1rem; }
.page-header h2, h1 { letter-spacing: 0.005em; }
.page-header h2 { font-size: 2.1rem; line-height: 1.15; }
h2, h3 { line-height: 1.2; }
p { line-height: 1.65; }
/* ── Общая «стеклянная» поверхность ───────────────── */
html body .card, html body .stat-card, html body .quick-nav-link, html body .item-card, html body .full-card, html body .character-card, html body .raid-list-item, html body .user-card, html body .mod-card, html body .roles-legend .role-item, html body .player-result, html body .boss-result, html body .rank-row, html body .slot-card, html body .char-loot-block, html body .settings-card, html body .tabs, html body .boss-list {
  background: var(--glass-fill);
  border: 1px solid var(--glass-line);
  border-radius: var(--radius);
  box-shadow: var(--glass-edge), var(--shadow-sm);
}
/* Крупные панели — настоящее стекло с размытием (их по 1–3 на экране) */
html body .last-raid-panel, html body .boss-detail, html body .settings-panel, html body .profile-header, html body .auth-container, html body .modal, html body .roll-modal {
  background: var(--glass-fill), color-mix(in srgb, var(--solid) 62%, transparent);
  border: 1px solid var(--glass-line);
  border-radius: var(--radius-lg);
  box-shadow: var(--glass-edge), var(--shadow-md);
  -webkit-backdrop-filter: blur(16px) saturate(150%);
          backdrop-filter: blur(16px) saturate(150%);
}
.card { padding: 1.75rem; }
/* Длинные списки: браузер не отрисовывает то, что за экраном */
.item-card, .character-card, .raid-list-item, .user-card, .player-result, .boss-result, .rank-row, .slot-card {
  content-visibility: auto;
  contain-intrinsic-size: auto 96px;
}
/* ── Блик, идущий за курсором (fx.js ставит --mx/--my) ── */
.glass-sheen { position: relative; }
.glass-sheen::after {
  content: '';
  position: absolute;
  inset: 0;
  border-radius: inherit;
  pointer-events: none;
  opacity: 0;
  transition: opacity 0.35s var(--ease);
  background: radial-gradient(320px circle at var(--mx, 50%) var(--my, 0%),
              rgba(255,255,255,0.13), transparent 62%);
  mix-blend-mode: soft-light;
}
[data-theme="light"] .glass-sheen::after {
  background: radial-gradient(320px circle at var(--mx, 50%) var(--my, 0%),
              rgba(37,99,235,0.14), transparent 62%);
  mix-blend-mode: normal;
}
.glass-sheen:hover::after { opacity: 1; }
/* ── Навбар: плавающая капсула ────────────────────── */
.navbar {
  position: sticky;
  top: 14px;
  width: min(1320px, calc(100% - 28px));
  margin: 14px auto 0;
  border: 1px solid var(--glass-line);
  border-radius: 24px;
  background: var(--glass-fill), color-mix(in srgb, var(--solid) 58%, transparent);
  box-shadow: var(--glass-edge), var(--shadow-md);
  -webkit-backdrop-filter: blur(16px) saturate(150%);
          backdrop-filter: blur(16px) saturate(150%);
  view-transition-name: site-nav;
}
.navbar-inner { padding: 0 0.9rem; min-height: 62px; }
.nav-brand .nav-logo { height: 42px; filter: drop-shadow(0 4px 14px var(--accent-glow)); }
.nav-links { position: relative; gap: 0.15rem; }
.nav-links a {
  position: relative;
  z-index: 1;
  padding: 0.55rem 0.95rem;
  border-radius: 14px;
  font-size: 0.88rem;
  transition: color 0.25s var(--ease), background-color 0.25s var(--ease);
}
.nav-links a:hover { background: transparent; color: var(--text); }
.nav-links a.active {
  color: var(--text);
  background: rgba(var(--accent-rgb), 0.18);
  box-shadow: inset 0 1px 0 rgba(255,255,255,0.16), inset 0 0 0 1px rgba(var(--accent-rgb), 0.28);
}
.nav-links a.active::after { display: none; }
.nav-links a.active svg { color: var(--accent-soft); }
.nav-links a svg { stroke-width: 1.8; transition: transform 0.35s var(--spring); }
.nav-links a:hover svg { transform: translateY(-1px) scale(1.08); }
/* Плавающая подсветка под наведённой ссылкой (fx.js) */
.nav-indicator {
  position: absolute;
  z-index: 0;
  top: 0; left: 0;
  height: 100%;
  width: 0;
  border-radius: 14px;
  background: var(--bg-hover);
  opacity: 0;
  pointer-events: none;
  transition: transform 0.45s var(--ease), width 0.45s var(--ease), opacity 0.25s;
}
.btn-profile {
  background: var(--bg-card2);
  border: 1px solid var(--glass-line);
  border-radius: 14px;
  transition: border-color 0.25s, background-color 0.25s, transform 0.3s var(--spring);
}
.btn-profile:hover { transform: translateY(-1px); background: var(--bg-hover); }
.btn-profile .profile-avatar {
  background: linear-gradient(145deg, color-mix(in srgb, var(--accent) 70%, #fff), var(--accent));
  box-shadow: inset 0 1px 0 rgba(255,255,255,0.4);
}
.btn-logout { border-radius: 14px; }
.btn-login, .btn-register { border-radius: 14px; padding: 0.5rem 1.1rem; }
.btn-register {
  background: linear-gradient(180deg, color-mix(in srgb, var(--accent) 82%, #fff), var(--accent));
  box-shadow: inset 0 1px 0 rgba(255,255,255,0.35), 0 8px 20px -8px var(--accent);
}
/* Попап темы */
/* ── Кнопки ───────────────────────────────────────── */
.btn {
  border-radius: 14px;
  padding: 0.65rem 1.3rem;
  font-weight: 600;
  letter-spacing: 0.005em;
  transition: transform 0.3s var(--spring), box-shadow 0.3s var(--ease),
              background-color 0.25s, border-color 0.25s, filter 0.25s, opacity 0.2s;
}
.btn:hover { opacity: 1; transform: translateY(-1px); }
.btn:active { transform: translateY(0) scale(0.97); transition-duration: 0.1s; }
.btn:focus-visible, .nav-links a:focus-visible, a:focus-visible {
  outline: 2px solid var(--accent-soft);
  outline-offset: 2px;
}
.btn:disabled { opacity: 0.5; cursor: not-allowed; transform: none; }
.btn-sm { padding: 0.42rem 0.9rem; border-radius: 12px; font-size: 0.82rem; }
.btn-primary {
  background: linear-gradient(180deg, color-mix(in srgb, var(--accent) 84%, #fff) 0%, var(--accent) 100%);
  box-shadow: inset 0 1px 0 rgba(255,255,255,0.38), inset 0 -1px 0 rgba(0,0,0,0.18),
              0 10px 24px -10px var(--accent);
}
.btn-primary:hover { box-shadow: inset 0 1px 0 rgba(255,255,255,0.45), 0 14px 30px -10px var(--accent); filter: brightness(1.06); }
.btn-success { background: linear-gradient(180deg, #25b884, #0d9a68); color: #fff; box-shadow: inset 0 1px 0 rgba(255,255,255,0.35), 0 8px 18px -10px #0d9a68; }
.btn-danger { background: linear-gradient(180deg, #ef5b5b, #d63a3a); color: #fff; box-shadow: inset 0 1px 0 rgba(255,255,255,0.3), 0 8px 18px -10px #d63a3a; }
.btn-ghost {
  background: var(--glass-fill);
  border: 1px solid var(--glass-line);
  box-shadow: var(--glass-edge);
  color: var(--text);
}
.btn-ghost:hover { border-color: rgba(var(--accent-rgb), 0.55); background: var(--accent-glow); color: var(--text); }
/* ── Формы ────────────────────────────────────────── */
label { font-size: 0.82rem; color: var(--text-muted); }
.form-group { gap: 0.5rem; margin-bottom: 1.25rem; }
input, select, textarea {
  background: var(--bg-card2);
  border: 1px solid var(--glass-line);
  border-radius: 13px;
  padding: 0.7rem 0.95rem;
  box-shadow: inset 0 1px 2px rgba(0,0,0,0.12);
  transition: border-color 0.25s, box-shadow 0.3s var(--ease), background-color 0.25s;
}
input:hover, select:hover, textarea:hover { border-color: rgba(var(--accent-rgb), 0.4); }
input:focus, select:focus, textarea:focus {
  background: var(--bg-hover);
  border-color: var(--accent);
  box-shadow: 0 0 0 4px var(--accent-glow);
}
select option { background: var(--solid); color: var(--text); }
input[type="checkbox"], input[type="radio"] { accent-color: var(--accent); width: auto; }
/* ── Бейджи ───────────────────────────────────────── */
.badge { border-radius: 999px; padding: 0.22rem 0.7rem; font-size: 0.72rem; letter-spacing: 0.01em; }
/* ── Модальные окна ───────────────────────────────── */
.modal-overlay {
  background: var(--scrim);
  transition: opacity 0.3s var(--ease), visibility 0.3s;
}
.modal {
  padding: 2rem;
  max-width: 560px;
  transform: translateY(18px) scale(0.95);
  transition: transform 0.45s var(--spring);
}
.modal-overlay.open .modal { transform: none; }
.modal-header { margin-bottom: 1.5rem; }
.btn-close { border-radius: 12px; padding: 0.4rem 0.55rem; transition: background 0.2s, color 0.2s, transform 0.3s var(--spring); }
.btn-close:hover { transform: rotate(90deg); }
/* ── Уведомления ──────────────────────────────────── */
.toast {
  background: var(--glass-fill), color-mix(in srgb, var(--solid) 72%, transparent);
  border: 1px solid var(--glass-line);
  border-radius: 16px;
  box-shadow: var(--glass-edge), var(--shadow-md);
  -webkit-backdrop-filter: blur(12px) saturate(150%);
          backdrop-filter: blur(12px) saturate(150%);
  animation: toastIn 0.5s var(--spring);
}
@keyframes toastIn { from { opacity: 0; transform: translateY(16px) scale(0.92); } to { opacity: 1; transform: none; } }
/* ── Выпадающие списки и подсказки: непрозрачные ──── */
.dropdown, .item-tooltip, .loot-select-wrap .dropdown {
  background: var(--solid) !important;
  border: 1px solid var(--glass-line);
  border-radius: 14px;
  box-shadow: var(--shadow-md);
}
/* ── Таблицы ──────────────────────────────────────── */
table { border-collapse: separate; border-spacing: 0; }
th { color: var(--text-muted); font-weight: 600; }
/* ── Скроллбары ───────────────────────────────────── */
* { scrollbar-width: thin; scrollbar-color: rgba(var(--accent-rgb), 0.4) transparent; }
::-webkit-scrollbar { width: 10px; height: 10px; }
::-webkit-scrollbar-thumb { background: rgba(var(--accent-rgb), 0.35); border-radius: 999px; border: 2px solid transparent; background-clip: content-box; }
::selection { background: rgba(var(--accent-rgb), 0.35); }
/* ── Спиннер ──────────────────────────────────────── */
.spinner { border-color: var(--glass-line); border-top-color: var(--accent); }
/* ── Skeleton: общий шиммер ───────────────────────── */
.skeleton, .stat-loading {
  display: inline-block;
  border-radius: 8px;
  background: linear-gradient(100deg, var(--bg-card2) 30%, var(--bg-hover) 50%, var(--bg-card2) 70%);
  background-size: 220% 100%;
  animation: shimmer 1.4s linear infinite;
}
@keyframes shimmer { from { background-position: 100% 0; } to { background-position: -100% 0; } }
/* ── Hover карточек: лёгкий подъём ────────────────── */
@media (hover: hover) {
.item-card, .character-card, .raid-list-item, .quick-nav-link, .stat-card, .boss-result, .player-result {
    transition: transform 0.4s var(--spring), border-color 0.3s, box-shadow 0.4s var(--ease);
  }
.item-card:hover, .character-card:hover, .raid-list-item:hover, .quick-nav-link:hover, .stat-card:hover, .boss-result:hover, .player-result:hover {
    transform: translateY(-3px);
    border-color: rgba(var(--accent-rgb), 0.5);
    box-shadow: var(--glass-edge), 0 18px 40px -18px rgba(var(--accent-rgb), 0.55);
  }
}
/* ── Плавные переходы между страницами (Chrome/Edge/Safari 18+) ── */
@view-transition { navigation: auto; }
::view-transition-old(root) { animation: vt-out 0.22s ease both; }
::view-transition-new(root) { animation: vt-in 0.38s var(--ease) both; }
::view-transition-group(site-nav) { animation-duration: 0s; }
@keyframes vt-out { to   { opacity: 0; } }
@keyframes vt-in { from { opacity: 0; transform: translateY(8px); } }
/* ── Мобильные ────────────────────────────────────── */
@media (max-width: 992px) {
.nav-center {
    background: var(--solid);
    border: 1px solid var(--glass-line);
    border-radius: 20px;
    top: calc(100% + 10px);
    box-shadow: var(--shadow-md);
  }
.nav-center.open { padding: 0.7rem; }
.nav-indicator { display: none; }
}
@media (max-width: 768px) {
.container { padding: 1.5rem 1rem 3rem; }
.page-header h2 { font-size: 1.7rem; }
.modal { padding: 1.35rem; }
/* на телефонах без дрейфа фона — экономим батарею */
.navbar { top: 8px; margin-top: 8px; width: calc(100% - 16px); border-radius: 20px; }
}
/* ── Режим «меньше движения» и слабые устройства ───── */
@media (prefers-reduced-motion: reduce) {
*, *::before, *::after {
    animation-duration: 0.001ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.001ms !important;
    scroll-behavior: auto !important;
  }
}
@supports not ((backdrop-filter: blur(1px)) or (-webkit-backdrop-filter: blur(1px))) {
.navbar, .last-raid-panel, .boss-detail, .settings-panel, .profile-header, .auth-container, .modal, .roll-modal { background: var(--solid); }
}
/* Линейные иконки вместо эмодзи */
.i { width: 1.1em; height: 1.1em; vertical-align: -0.17em; flex-shrink: 0; display: inline-block; }
img.i { object-fit: contain; }
.dice-rolling .i { animation: spin 0.7s linear infinite; }
/* ════════════════════════════════════════════════════
   Бело-синяя тема: затемняем цвета, зашитые в страницах под тёмный фон
   ════════════════════════════════════════════════════ */
html[data-theme="light"] {
  --gold:        #9a6f12;
  --gold-soft:   #7a5a10;
  --gold-dim:    #b08a30;
  --gold-glow:   rgba(154,111,18,0.14);
  --gold-border: rgba(154,111,18,0.32);
  --epic:        #7c3aed;
  --epic2:       #6d28d9;
}
html[data-theme="light"] :is(.item-card.quality-epic .item-name, .fc-quality.epic-label, .effect-name,
  .slot-cell-name.epic-name, .lic-badge.qual, .lic-effect-icon, .lic-effect-name, .lic-rune-tier, .role-badge.admin) { color: #6d28d9; }
html[data-theme="light"] :is(.item-card.quality-epic_ii .item-name, .slot-cell-name.epic2-name) { color: #5b21b6; }
html[data-theme="light"] :is(.badge-beast, .status-badge.rolling, .btn-roll-start) { color: #b45309; }
html[data-theme="light"] :is(.badge-mechanism, .status-badge.closed) { color: #64748b; }
html[data-theme="light"] :is(.slot-cell-name.obtained-name, .lic-obtained-banner) { color: #15803d; }
html[data-theme="light"] :is(.lic-badge.level, .lic-name, .lic-damage-cell-value, .lic-prop-value, .lic-set-name) { color: #8a6a1f; }
html[data-theme="light"] .roll-trophy, html[data-theme="light"] .rank-num.gold { color: #b8860b; }
html[data-theme="light"] .rank-num.silver { color: #64748b; }
/* ═══════════════════════════════════════════════════════════════
   NAVBAR v2 — бренд с названием, «таблетка» ссылок со скользящей
   плашкой под активной страницей, переключатель темы-тумблер
   ═══════════════════════════════════════════════════════════════ */
.navbar { width: min(1240px, calc(100% - 28px)); border-radius: 28px; }
.navbar-inner { max-width: none; min-height: 68px; padding: 0 0.8rem 0 1.1rem; gap: 1.25rem; }
.nav-brand { display: flex; align-items: center; gap: 0.75rem; }
.nav-word {
  font-family: var(--font-brand);
  font-size: 1.4rem; line-height: 1; letter-spacing: 0.02em; color: var(--text);
  transition: color 0.25s;
}
.nav-brand:hover .nav-word { color: var(--accent-soft); }
/* Таблетка со ссылками */
.nav-links {
  position: relative; gap: 2px; padding: 4px; border-radius: 999px;
  background: var(--bg-card2); border: 1px solid var(--border-soft);
  box-shadow: inset 0 1px 2px rgba(0,0,0,0.14);
}
.nav-links a {
  z-index: 1; gap: 0.5rem; padding: 0.55rem 1.1rem; border-radius: 999px;
  font-size: 0.88rem; font-weight: 600; color: var(--text-muted);
  transition: color 0.25s, background-color 0.25s;
}
.nav-links a:hover { color: var(--text); background: var(--bg-hover); }
.nav-links a.active, .nav-links a.active:hover { color: var(--accent-text); background: transparent; box-shadow: none; }
.nav-links a.active svg { color: inherit; }
/* Плашка под активной ссылкой (если JS ещё не отработал — запасной фон) */
.nav-indicator {
  position: absolute; left: 0; top: 0; z-index: 0; border-radius: 999px; pointer-events: none;
  background: linear-gradient(180deg, color-mix(in srgb, var(--accent) 80%, #fff), var(--accent));
  box-shadow: inset 0 1px 0 rgba(255,255,255,0.42), 0 10px 22px -10px var(--accent);
  opacity: 0;
  transition: transform 0.65s var(--spring), width 0.65s var(--spring), opacity 0.3s;
}
.nav-links:not(:has(.nav-indicator)) a.active {
  background: linear-gradient(180deg, color-mix(in srgb, var(--accent) 80%, #fff), var(--accent));
  box-shadow: inset 0 1px 0 rgba(255,255,255,0.42);
}
/* Правая часть */
.nav-right { gap: 0.55rem; }
.btn-profile { padding: 0.25rem 0.95rem 0.25rem 0.25rem; border-radius: 999px; gap: 0.55rem; }
.btn-profile .profile-avatar { width: 30px; height: 30px; font-size: 0.85rem; }
.btn-profile.active { background: var(--bg-card2); }
.btn-logout { width: 38px; height: 38px; display: grid; place-items: center; padding: 0; border-radius: 50%; }
.btn-login, .btn-register { border-radius: 999px; }
/* Тумблер темы */
.theme-switch {
  position: relative; display: flex; align-items: center; justify-content: space-between;
  width: 68px; height: 38px; padding: 0 9px; border-radius: 999px; cursor: pointer;
  border: 1px solid var(--glass-line); background: var(--bg-card2);
  box-shadow: inset 0 1px 2px rgba(0,0,0,0.15);
  transition: border-color 0.25s, transform 0.3s var(--spring);
}
.theme-switch:hover { border-color: rgba(var(--accent-rgb), 0.55); }
.theme-switch:active { transform: scale(0.95); }
.theme-switch:focus-visible { outline: 2px solid var(--accent-soft); outline-offset: 2px; }
.ts-ico { position: relative; z-index: 2; width: 20px; height: 20px; display: grid; place-items: center; color: var(--text-faint); transition: color 0.3s; }
.ts-ico svg { width: 16px; height: 16px; }
.ts-knob {
  position: absolute; left: 3px; top: 3px; z-index: 1; width: 30px; height: 30px; border-radius: 50%;
  background: linear-gradient(180deg, color-mix(in srgb, var(--accent) 80%, #fff), var(--accent));
  box-shadow: inset 0 1px 0 rgba(255,255,255,0.5), 0 6px 14px -6px var(--accent);
  transition: transform 0.55s var(--spring);
}
.ts-tl { color: var(--accent-text); }
html[data-theme="light"] .ts-tl { color: var(--text-faint); }
html[data-theme="light"] .ts-light { color: var(--accent-text); }
html[data-theme="light"] .ts-knob { transform: translateX(30px); }
/* Адаптив */
@media (max-width: 992px) {
.nav-links { padding: 0; border: 0; background: none; box-shadow: none; border-radius: 0; }
.nav-links a { border-radius: 14px; padding: 0.7rem 0.9rem; }
.nav-links a.active, .nav-links a.active:hover {
    color: var(--accent-text);
    background: linear-gradient(180deg, color-mix(in srgb, var(--accent) 80%, #fff), var(--accent));
    box-shadow: inset 0 1px 0 rgba(255,255,255,0.42);
  }
}
@media (max-width: 640px) {
.nav-word { display: none; }
}
@media (max-width: 992px) {
.nav-center { justify-content: stretch; }
.nav-links { width: 100%; }
}

/* ── Колокольчик уведомлений (навбар) ─────────────── */
.nav-bell { position: relative; width: 40px; height: 40px; display: grid; place-items: center; padding: 0; cursor: pointer; color: var(--text-muted); background: var(--bg-card2); border: 1px solid var(--glass-line); border-radius: 14px; transition: border-color 0.25s, background-color 0.25s, color 0.25s, transform 0.3s var(--spring); }
.nav-bell:hover { transform: translateY(-1px); background: var(--bg-hover); color: var(--text); }
.nav-bell:active { transform: scale(0.94); }
.nav-bell svg { width: 20px; height: 20px; fill: none; stroke: currentColor; stroke-width: 1.8; stroke-linecap: round; stroke-linejoin: round; transform-origin: 50% 8%; }
.nav-bell.has { color: var(--accent-soft); border-color: rgba(var(--accent-rgb), 0.45); }
.nav-bell.ring svg { animation: bellRing 1s var(--ease); }
.bell-badge { position: absolute; top: -5px; right: -5px; min-width: 19px; height: 19px; padding: 0 5px; display: grid; place-items: center; border-radius: 999px; font-size: 0.68rem; font-weight: 800; line-height: 1; color: #fff; background: linear-gradient(180deg, #ff6b78, var(--danger)); box-shadow: 0 4px 12px -3px var(--danger), 0 0 0 2px var(--solid); transform: scale(0); transition: transform 0.45s var(--spring); }
.bell-badge.on { transform: scale(1); }
@keyframes bellRing { 0%, 100% { transform: rotate(0); } 15% { transform: rotate(16deg); } 30% { transform: rotate(-14deg); } 45% { transform: rotate(10deg); } 60% { transform: rotate(-7deg); } 75% { transform: rotate(3deg); } }
@media (prefers-reduced-motion: reduce) { .nav-bell.ring svg { animation: none; } }
