<!DOCTYPE html>
<html lang="ru">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <meta name="theme-color" content="#e8eefb" />
  <title>Предметы — DVScorp</title>
  <link rel="preconnect" href="https://www.gstatic.com" crossorigin />
  <link rel="preconnect" href="https://firestore.googleapis.com" crossorigin />
  <link rel="modulepreload" href="https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js" />
  <link rel="preload" href="/assets/fonts/headerfont.woff2" as="font" type="font/woff2" crossorigin />
  <link rel="stylesheet" href="../css/main.css" />
  <style>
    /* ══════════════════════════════════════════════════
       ПРЕДМЕТЫ · каталог со стеклянными карточками и панелью деталей
       Все цвета — через токены темы (бело-синяя / T&L).
    ══════════════════════════════════════════════════ */

    /* Подложка под иконку предмета: светлая на белой теме, глубокая синяя на T&L */
    :root { --plate: linear-gradient(145deg, #ffffff, #d9e4fa); }
    [data-theme="tl"] { --plate: linear-gradient(145deg, #2a3656, #131b33); }

    /* Цвет качества: --q (текст), --qr (rgb для обводки и свечения).
       Эпическое и Эпическое II — голубые, без анимации. Эпическое III — фиолетовое, с анимацией. */
    .q-epic, .q-epic_ii { --q: #1d4ed8; --qr: 37, 99, 235; }
    .q-epic_iii         { --q: #7e22ce; --qr: 168, 85, 247; }
    [data-theme="tl"] .q-epic, [data-theme="tl"] .q-epic_ii { --q: #6ea8ff; --qr: 59, 130, 246; }
    [data-theme="tl"] .q-epic_iii { --q: #d8b4fe; }

    /* ── Заголовок ── */
    .ip-head { display: flex; align-items: flex-end; justify-content: space-between; gap: 1rem; margin-bottom: 1.8rem; }
    .items { --title-a: #1e3a8a; --title-b: #38bdf8; }
    [data-theme="tl"] .items { --title-a: var(--text); --title-b: var(--accent-soft); }
    .ip-head h1 {
      font-family: var(--font-brand); font-weight: normal; font-size: clamp(2.8rem, 6vw, 4.6rem); line-height: 1; letter-spacing: 0.01em;
      background: linear-gradient(100deg, var(--title-a) 30%, var(--title-b) 100%);
      -webkit-background-clip: text; background-clip: text; color: transparent;
    }
    .ip-sub { margin-top: 0.45rem; color: var(--text-muted); }

    /* ── Панель фильтров (липкая, стекло) ── */
    .bar {
      position: sticky; top: 94px; z-index: 20; display: grid; gap: 0.85rem; margin-bottom: 2rem; padding: 1rem 1.1rem;
      border-radius: 24px; border: 1px solid var(--glass-line);
      background: var(--glass-fill), color-mix(in srgb, var(--solid) 62%, transparent);
      box-shadow: var(--glass-edge), var(--shadow-sm);
      -webkit-backdrop-filter: blur(16px) saturate(150%); backdrop-filter: blur(16px) saturate(150%);
    }
    .bar-top { display: flex; flex-wrap: wrap; gap: 0.7rem; align-items: center; }
    .bar-bottom { display: flex; flex-wrap: wrap; justify-content: space-between; gap: 0.8rem; }
    .search { position: relative; flex: 1 1 260px; min-width: 200px; }
    .search svg { position: absolute; left: 0.9rem; top: 50%; width: 17px; height: 17px; transform: translateY(-50%); stroke: var(--text-faint); fill: none; stroke-width: 2; stroke-linecap: round; pointer-events: none; }
    .search input { width: 100%; padding-left: 2.6rem; }
    .bar select { width: auto; min-width: 150px; }

    .chips { display: flex; flex-wrap: wrap; gap: 0.45rem; }
    .chip {
      display: inline-flex; align-items: center; gap: 0.5rem; padding: 0.42rem 0.95rem; border-radius: 999px; cursor: pointer;
      font: inherit; font-size: 0.84rem; font-weight: 600; color: var(--text-muted);
      background: var(--bg-card2); border: 1px solid var(--border-soft);
      transition: color 0.25s, background-color 0.25s, border-color 0.25s, transform 0.3s var(--spring), box-shadow 0.3s;
    }
    .chip:hover { color: var(--text); border-color: rgba(var(--accent-rgb), 0.4); }
    .chip:active { transform: scale(0.95); }
    .chip.on { color: var(--accent-text); background: linear-gradient(180deg, color-mix(in srgb, var(--accent) 80%, #fff), var(--accent)); border-color: transparent; box-shadow: inset 0 1px 0 rgba(255,255,255,0.4), 0 8px 18px -8px var(--accent); }
    .chip b { font-weight: 700; font-size: 0.74rem; opacity: 0.75; }
    .chip .dot { width: 9px; height: 9px; border-radius: 50%; background: rgb(var(--qr)); box-shadow: 0 0 8px rgba(var(--qr), 0.7); }
    .chip.on .dot { box-shadow: 0 0 0 2px rgba(255,255,255,0.7); }

    /* ── Разделы и сетка ── */
    .sec { margin-bottom: 2.6rem; }
    .sec-h { display: flex; align-items: center; gap: 0.9rem; margin-bottom: 1.1rem; }
    .sec-h h2 { font-size: 1.15rem; }
    .sec-h span { color: var(--text-muted); font-size: 0.85rem; }
    .sec-h::after { content: ''; flex: 1; height: 1px; background: linear-gradient(90deg, var(--glass-line), transparent); }
    .grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(290px, 1fr)); gap: 1rem; }

    /* ── Слайдер раздела: страницы 3×3 (на узких экранах 2×3 и 1×3) ── */
    .sl-nav { order: 1; display: flex; align-items: center; gap: 0.45rem; }
    .sl-nav[hidden] { display: none; }
    .sl-pg { min-width: 3.2rem; text-align: right; color: var(--text-muted); font-size: 0.82rem; font-variant-numeric: tabular-nums; }
    .sl-b { width: 34px; height: 34px; display: grid; place-items: center; padding: 0; cursor: pointer; color: var(--text); border-radius: 12px; border: 1px solid var(--glass-line); background: var(--glass-fill), color-mix(in srgb, var(--solid) 70%, transparent); -webkit-backdrop-filter: blur(10px); backdrop-filter: blur(10px); transition: transform 0.3s var(--spring), border-color 0.2s, opacity 0.2s; }
    .sl-b svg { width: 16px; height: 16px; fill: none; stroke: currentColor; stroke-width: 2.2; stroke-linecap: round; stroke-linejoin: round; }
    .sl-b:hover:not(:disabled) { transform: translateY(-1px) scale(1.06); border-color: rgba(var(--accent-rgb), 0.55); }
    .sl-b:active:not(:disabled) { transform: scale(0.94); }
    .sl-b:disabled { opacity: 0.35; cursor: default; }
    .track { display: flex; gap: 1.2rem; margin: -0.6rem; padding: 0.6rem; scroll-padding: 0.6rem; overflow-x: auto; scroll-snap-type: x mandatory; overscroll-behavior-x: contain; scrollbar-width: none; }
    .track::-webkit-scrollbar { display: none; }
    .pg { flex: 0 0 100%; min-width: 0; scroll-snap-align: start; display: grid; grid-template-columns: repeat(var(--cols, 3), minmax(0, 1fr)); gap: 1rem; align-content: start; }

    /* ── Рамка предмета ── */
    .plate {
      position: relative; isolation: isolate; display: grid; place-items: center; flex: none; overflow: hidden;
      width: 68px; height: 68px; border-radius: 16px;
      background: var(--plate); border: 1.5px solid rgba(var(--qr), 0.6);
      box-shadow: inset 0 1px 0 rgba(255,255,255,0.45), 0 0 18px -6px rgba(var(--qr), 0.7);
    }
    .plate.lg { width: 96px; height: 96px; border-radius: 22px; }
    .plate img { width: 100%; height: 100%; object-fit: contain; padding: 5px; }
    .plate svg { width: 26px; height: 26px; stroke: var(--text-faint); fill: none; stroke-width: 1.6; stroke-linecap: round; stroke-linejoin: round; }

    /* Эпическое III — единственная анимированная подложка: вращающееся золотое кольцо.
       Анимируется только transform у псевдоэлемента, поэтому это почти бесплатно для GPU. */
    .q-epic_iii .plate { border: 0; box-shadow: 0 0 20px -5px rgba(168, 85, 247, 0.85); }
    .q-epic_iii .plate::before {
      content: ''; position: absolute; inset: -60%; z-index: -2;
      background: conic-gradient(#7c3aed, #d946ef 25%, #a78bfa 50%, #7c3aed 75%, #d946ef);
      animation: spin 3.4s linear infinite;
    }
    .q-epic_iii .plate::after { content: ''; position: absolute; inset: 2px; z-index: -1; border-radius: inherit; background: var(--plate); }
    @keyframes spin { to { transform: rotate(360deg); } }

    /* ── Карточка предмета ── */
    .it {
      display: flex; align-items: center; gap: 1rem; height: 122px; padding: 0 1.1rem; border-radius: 22px; cursor: pointer; text-align: left;
      content-visibility: auto; contain-intrinsic-size: auto 122px;
      animation: rise 0.55s var(--ease) both; animation-delay: calc(var(--i, 0) * 35ms);
      transition: transform 0.4s var(--spring), border-color 0.3s, box-shadow 0.4s var(--ease);
    }
    .no-anim .it { animation: none; }
    @keyframes rise { from { opacity: 0; transform: translateY(14px) scale(0.98); } }
    .it:hover, .it:focus-visible { transform: translateY(-3px); border-color: rgba(var(--qr), 0.55); box-shadow: var(--glass-edge), 0 18px 36px -18px rgba(var(--qr), 0.65); outline: none; }
    .it:active { transform: scale(0.985); }
    .it-main { display: grid; align-content: center; gap: 0.38rem; min-width: 0; flex: 1; }
    /* всегда резервируем две строки под название: плитки не «прыгают» от длины текста */
    .it-name { height: 2.5em; font-size: 0.98rem; line-height: 1.25; color: var(--q); overflow: hidden; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; }
    .it-meta { display: flex; flex-wrap: nowrap; gap: 0.35rem; overflow: hidden; }
    .tag { white-space: nowrap; font-size: 0.7rem; font-weight: 600; padding: 0.12rem 0.55rem; border-radius: 999px; color: var(--text-muted); background: var(--bg-card2); border: 1px solid var(--border-soft); }
    .it-boss { display: flex; align-items: center; gap: 0.4rem; margin-top: 0.2rem; font-size: 0.78rem; color: var(--text-muted); min-width: 0; }
    .it-boss img, .it-boss svg { width: 18px; height: 18px; flex: none; border-radius: 6px; object-fit: cover; }
    .it-boss svg { stroke: currentColor; fill: none; stroke-width: 1.7; stroke-linecap: round; stroke-linejoin: round; }
    .it-boss span { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .pw { position: relative; flex: none; }
    .qb { position: absolute; right: -7px; bottom: -7px; font-size: 0.68rem; font-weight: 800; padding: 0.1rem 0.5rem; border-radius: 999px; color: rgb(var(--qr)); background: rgba(var(--qr), 0.14); border: 1px solid rgba(var(--qr), 0.35); }
    .q-epic_ii .qb { color: #fff; background: linear-gradient(135deg, #3b82f6, #1d4ed8); border-color: #60a5fa; }
    .q-epic_iii .qb { color: #fff; background: linear-gradient(135deg, #a855f7, #7c3aed); border-color: #c084fc; }
    .it-act { position: absolute; right: 0.6rem; bottom: 0.55rem; display: flex; gap: 0.3rem; opacity: 0; transform: translateY(4px); transition: opacity 0.25s, transform 0.3s var(--spring); }
    .it:hover .it-act, .it:focus-within .it-act { opacity: 1; transform: none; }
    .ib { width: 30px; height: 30px; display: grid; place-items: center; border: 1px solid var(--glass-line); border-radius: 10px; cursor: pointer; color: var(--text-muted); background: var(--solid); transition: color 0.2s, border-color 0.2s; }
    .ib:hover { color: var(--accent-soft); border-color: rgba(var(--accent-rgb), 0.5); }
    .ib.del:hover { color: var(--danger); border-color: var(--danger); }
    .ib svg { width: 15px; height: 15px; }

    /* Скелетон и пустое состояние */
    .sk { height: 122px; border-radius: 22px; background: linear-gradient(100deg, var(--bg-card2) 30%, var(--bg-hover) 50%, var(--bg-card2) 70%); background-size: 220% 100%; animation: shimmer 1.4s linear infinite; }
    .empty { display: grid; justify-items: center; gap: 0.8rem; padding: 4rem 1rem; text-align: center; color: var(--text-muted); }
    .empty-ic { width: 64px; height: 64px; display: grid; place-items: center; border-radius: 22px; background: var(--bg-card2); border: 1px solid var(--glass-line); }
    .empty-ic svg { width: 28px; height: 28px; stroke: var(--text-faint); fill: none; stroke-width: 1.5; stroke-linecap: round; }

    /* ── Панель деталей ── */
    .dr-ov { position: fixed; inset: 0; z-index: 890; background: var(--scrim); opacity: 0; visibility: hidden; transition: opacity 0.35s, visibility 0.35s; }
    .dr-ov.on { opacity: 1; visibility: visible; }
    .dr {
      position: fixed; z-index: 900; top: 14px; right: 14px; bottom: 14px; width: min(470px, calc(100vw - 28px)); overflow-y: auto; padding: 1.7rem;
      border-radius: 30px; border: 1px solid var(--glass-line);
      background: var(--glass-fill), color-mix(in srgb, var(--solid) 80%, transparent);
      box-shadow: var(--glass-edge), var(--shadow-md);
      -webkit-backdrop-filter: blur(16px) saturate(150%); backdrop-filter: blur(16px) saturate(150%);
      transform: translateX(calc(100% + 40px)); visibility: hidden; transition: transform 0.6s var(--spring), visibility 0.6s;
    }
    .dr.on { transform: none; visibility: visible; }
    .dr-x svg { width: 18px; height: 18px; }
    .dr-x { position: absolute; top: 1rem; right: 1rem; width: 36px; height: 36px; display: grid; place-items: center; padding: 0; border-radius: 12px; color: var(--text); background: var(--bg-card2); border: 1px solid var(--glass-line); }
    .dr-h { display: flex; align-items: center; gap: 1.2rem; padding-right: 2.2rem; }
    .dr-name { font-size: 1.35rem; line-height: 1.2; color: var(--q); }
    .dr-tags { display: flex; flex-wrap: wrap; gap: 0.4rem; margin-top: 0.7rem; }
    .dr .tag { font-size: 0.8rem; padding: 0.2rem 0.7rem; }
    .tag.q { color: var(--q); border-color: rgba(var(--qr), 0.4); background: rgba(var(--qr), 0.12); }
    .dr-sec { margin-top: 1.4rem; padding-top: 1.3rem; border-top: 1px solid var(--border-soft); animation: rise 0.5s var(--ease) both; animation-delay: calc(0.1s + var(--k, 0) * 60ms); }
    .dr-lab { font-size: 0.86rem; font-weight: 700; color: var(--text-muted); margin-bottom: 0.7rem; }
    .dr-dmg { display: flex; justify-content: space-between; align-items: baseline; padding: 0.9rem 1.1rem; border-radius: 16px; background: rgba(var(--qr), 0.1); border: 1px solid rgba(var(--qr), 0.25); }
    .dr-dmg span { color: var(--text-muted); font-size: 0.95rem; }
    .dr-dmg b { font-size: 1.35rem; color: var(--q); }
    .row { display: flex; justify-content: space-between; gap: 1rem; padding: 0.5rem 0; border-bottom: 1px solid var(--border-soft); font-size: 0.96rem; }
    .row:last-child { border: 0; }
    .row span { color: var(--text-muted); }
    .fx { display: flex; gap: 0.9rem; align-items: flex-start; padding: 1rem; border-radius: 16px; background: var(--bg-card2); border: 1px solid var(--glass-line); }
    .fx img { width: 44px; height: 44px; border-radius: 12px; object-fit: contain; background: var(--plate); flex: none; }
    .fx b { display: block; margin-bottom: 0.2rem; }
    .fx p { font-size: 0.93rem; color: var(--text-muted); line-height: 1.5; }
    .pieces { display: grid; gap: 0.4rem; margin-top: 0.5rem; font-size: 0.93rem; color: var(--text-muted); }
    .pieces i { font-style: normal; font-weight: 700; color: var(--accent-soft); margin-right: 0.35rem; }
    .props { display: flex; flex-wrap: wrap; gap: 0.4rem; }
    .flavor { font-style: italic; color: var(--text-muted); line-height: 1.6; font-size: 0.97rem; }
    .it-boss .more { flex: none; padding: 0 0.35rem; border-radius: 999px; font-size: 0.68rem; color: var(--accent-soft); background: var(--accent-glow); }
    .dr-bosses { display: grid; gap: 0.6rem; }
    .dr-boss { display: flex; align-items: center; gap: 0.8rem; font-weight: 600; }
    .dr-boss img { width: 40px; height: 40px; border-radius: 12px; object-fit: cover; }
    .dr-act { display: flex; gap: 0.6rem; margin-top: 1.6rem; }

    @media (max-width: 760px) {
      .bar { top: 82px; padding: 0.85rem; border-radius: 20px; }
      .bar select { flex: 1 1 140px; }
      .grid { grid-template-columns: 1fr; }
      .ip-head { flex-direction: column; align-items: stretch; }
      .dr { top: auto; left: 10px; right: 10px; bottom: 10px; width: auto; max-height: 88vh; padding: 1.3rem; transform: translateY(calc(100% + 30px)); }
    }
    @media (prefers-reduced-motion: reduce) { .q-epic_iii .plate::before { animation: none; } .it, .dr-sec { animation: none; } }
  </style>
</head>
<body>

<nav class="navbar" id="main-nav"></nav>
<script src="/js/boot.js"></script>

<main class="container items">
  <header class="ip-head">
    <div>
      <h1>Предметы</h1>
      <p class="ip-sub" id="sub">Каталог лута гильдии</p>
    </div>
    <button class="btn btn-primary hidden" id="btn-add">+ Добавить предмет</button>
  </header>

  <section class="bar" aria-label="Фильтры">
    <div class="bar-top">
      <label class="search">
        <svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="8"/><path d="M21 21l-4.3-4.3"/></svg>
        <input type="search" id="f-search" placeholder="Поиск по названию или боссу" autocomplete="off" />
      </label>
      <select id="f-slot" aria-label="Слот"></select>
      <select id="f-boss" aria-label="Босс"></select>
      <button class="btn btn-ghost btn-sm hidden" id="btn-reset">Сбросить</button>
    </div>
    <div class="bar-bottom">
      <div class="chips" id="cats" role="group" aria-label="Категория"></div>
      <div class="chips" id="quals" role="group" aria-label="Качество"></div>
    </div>
  </section>

  <div id="grid" class="no-anim"><div class="grid"><i class="sk"></i><i class="sk"></i><i class="sk"></i><i class="sk"></i><i class="sk"></i><i class="sk"></i><i class="sk"></i><i class="sk"></i><i class="sk"></i></div></div>
</main>

<div class="dr-ov" id="dr-ov"></div>
<aside class="dr" id="dr" aria-hidden="true" role="dialog" aria-label="Карточка предмета"></aside>

<script type="module">
  import { initNavbar } from "../js/modules/navbar.js";
  import { authReady } from "../js/modules/auth.js";
  import { getItems, deleteItem, itemBossIds } from "../js/modules/items.js";
  import { getBosses } from "../js/modules/bosses.js";
  import { SLOTS, SLOT_GROUPS, QUALITY, WEAPONS, ERAS, slotCategory, damageLabel } from "../js/constants.js";

  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const plural = (n, a, b, c) => { const m = n % 10, h = n % 100; return m === 1 && h !== 11 ? a : (m >= 2 && m <= 4 && (h < 12 || h > 14)) ? b : c; };
  const ico = (d) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  const BAG = ico('<path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z"/><path d="M3 6h18"/><path d="M16 10a4 4 0 01-8 0"/>');
  const SKULL = ico('<circle cx="9" cy="12" r="1"/><circle cx="15" cy="12" r="1"/><path d="M8 20v2h8v-2"/><path d="M16 20a2 2 0 001.56-3.25 8 8 0 10-11.12 0A2 2 0 008 20"/>');
  const PENCIL = ico('<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 013 3L7 19l-4 1 1-4z"/>');
  const TRASH = ico('<path d="M3 6h18"/><path d="M8 6V4h8v2"/><path d="M19 6l-1 14H6L5 6"/>');
  const CLOSE = ico('<path d="M18 6L6 18M6 6l12 12"/>');

  const SLOT = Object.fromEntries(SLOTS.map((s) => [s.id, s.label]));
  const WTYPE = Object.fromEntries(WEAPONS.map((w) => [w.id, w.label]));
  const QUAL = Object.fromEntries(QUALITY.map((x) => [x.id, x.label]));

  // Данные грузятся параллельно с проверкой роли
  const loadAll = () => Promise.all([getBosses(), getItems()]).then((v) => ({ v }), (e) => ({ e }));
  const early = loadAll();
  await initNavbar();
  const admin = (await authReady)?.role === "admin";

  // ── Состояние ──
  let items = [], bosses = [];
  const bossById = new Map();
  const F = { q: "", cat: "", slot: "", quality: "epic_iii", boss: "" };   // по умолчанию — Эпическое III
  let shownList = [];

  if (admin) {
    const add = $("btn-add");
    add.classList.remove("hidden");
    add.addEventListener("click", () => edit(null));
    add.addEventListener("pointerenter", () => import("../js/modules/item-editor.js"), { once: true });
  }

  const bossIcon = (b) => b?.icon ? `/assets/img/bosses/${b.icon.replace(/\.png$/i, ".webp")}` : "";

  // ── Фильтры ──
  const matches = (it, skip) => {
    if (F.q && !(it.name?.toLowerCase().includes(F.q) || it.boss_name?.toLowerCase().includes(F.q))) return false;
    if (skip !== "quality" && F.quality && (it.quality || "epic") !== F.quality) return false;
    if (F.boss && !itemBossIds(it).includes(F.boss)) return false;
    return true;
  };
  const inCat = (it) => !F.cat || slotCategory(it.slot) === F.cat;

  // В фильтре вместо слота «Оружие» — виды оружия (значение w:<тип>); остальные слоты как были
  const slotOk = (it) => !F.slot || (F.slot.startsWith("w:") ? it.slot === "weapon" && it.weapon_type === F.slot.slice(2) : it.slot === F.slot);
  const slotCat = (v) => slotCategory(v.startsWith("w:") ? "weapon" : v);
  const slotOpts = (g) => g.slots.map((s) => s === "weapon"
    ? WEAPONS.map((w) => `<option value="w:${w.id}">${w.label}</option>`).join("")
    : `<option value="${s}">${SLOT[s]}</option>`).join("");

  function buildSlotSelect() {
    const groups = SLOT_GROUPS.filter((g) => !F.cat || g.id === F.cat);
    $("f-slot").innerHTML = `<option value="">${F.cat === "weapon" ? "Все виды оружия" : "Все слоты"}</option>` + groups.map((g) =>
      F.cat ? slotOpts(g) : `<optgroup label="${g.label}">${slotOpts(g)}</optgroup>`).join("");
    $("f-slot").value = F.slot;
  }

  function buildBossSelect() {
    // все боссы из базы (а не только те, у кого уже есть предметы), по эпохам: Т4 → Т1
    const opt = (b) => `<option value="${esc(b.id)}">${esc(b.name)}</option>`;
    const byName = (a, b) => (a.name || "").localeCompare(b.name || "", "ru");
    const groups = ERAS.map((e) => [e.label, bosses.filter((b) => b.era === e.id).sort(byName)]);
    groups.push(["Без эпохи", bosses.filter((b) => !ERAS.some((e) => e.id === b.era)).sort(byName)]);
    $("f-boss").innerHTML = `<option value="">Все боссы</option>` +
      groups.filter(([, l]) => l.length).map(([label, l]) => `<optgroup label="${esc(label)}">${l.map(opt).join("")}</optgroup>`).join("");
    $("f-boss").value = F.boss;
  }

  function buildChips() {
    // счётчики считаем по остальным фильтрам, чтобы цифры на чипах были честными
    const catCount = {}, qualCount = {};
    let all = 0;
    for (const it of items) {
      if (matches(it, "") && slotOk(it)) { const c = slotCategory(it.slot); catCount[c] = (catCount[c] || 0) + 1; all++; }
      if (matches(it, "quality") && inCat(it) && slotOk(it)) { const k = it.quality || "epic"; qualCount[k] = (qualCount[k] || 0) + 1; }
    }
    $("cats").innerHTML = [{ id: "", label: "Все", n: all }, ...SLOT_GROUPS.map((g) => ({ id: g.id, label: g.label, n: catCount[g.id] || 0 }))]
      .map((c) => `<button class="chip${F.cat === c.id ? " on" : ""}" data-cat="${c.id}">${c.label} <b>${c.n}</b></button>`).join("");
    $("quals").innerHTML = [...QUALITY].reverse().map((x) =>
      `<button class="chip q-${x.id}${F.quality === x.id ? " on" : ""}" data-q="${x.id}"><i class="dot"></i>${x.label} <b>${qualCount[x.id] || 0}</b></button>`).join("");
  }

  // Порядок в разделах: Эпическое III → II → обычное; внутри качества — по слоту, затем по названию
  const Q_RANK = { epic_iii: 0, epic_ii: 1, epic: 2 };
  const SLOT_RANK = Object.fromEntries(SLOTS.map((s, i) => [s.id, i]));
  const byQuality = (a, b) =>
    (Q_RANK[a.quality || "epic"] ?? 3) - (Q_RANK[b.quality || "epic"] ?? 3) ||
    (SLOT_RANK[a.slot] ?? 99) - (SLOT_RANK[b.slot] ?? 99) ||
    (a.name || "").localeCompare(b.name || "", "ru");

  // ── Карточки ──
  const bossesOf = (it) => itemBossIds(it).map((id) => bossById.get(id)).filter(Boolean);
  function tile(it, i) {
    const q = it.quality || "epic", bs = bossesOf(it), b = bs[0], icon = bossIcon(b);
    const wt = slotCategory(it.slot) === "weapon" && it.weapon_type ? WTYPE[it.weapon_type] : "";
    return `<article class="it card q-${q}" data-id="${esc(it.id)}" tabindex="0" role="button" style="--i:${Math.min(i, 14)}">
      <span class="pw"><span class="plate">${it.image ? `<img src="${esc(it.image)}" alt="" width="68" height="68" loading="lazy" decoding="async">` : BAG}</span>${q === "epic_ii" ? `<span class="qb">II</span>` : q === "epic_iii" ? `<span class="qb">III</span>` : ""}</span>
      <span class="it-main">
        <b class="it-name" title="${esc(it.name)}">${esc(it.name || "Без названия")}</b>
        <span class="it-meta"><span class="tag">${esc(SLOT[it.slot] || it.slot)}</span>${wt ? `<span class="tag">${esc(wt)}</span>` : ""}</span>
        <span class="it-boss">${icon ? `<img src="${esc(icon)}" alt="" width="18" height="18" loading="lazy" decoding="async">` : SKULL}<span title="${esc(bs.map((x) => x.name).join(", "))}">${esc(b?.name || it.boss_name || "—")}${bs.length > 1 ? ` <b class="more">+${bs.length - 1}</b>` : ""}</span></span>
      </span>
      ${admin ? `<span class="it-act"><span class="ib" data-edit="${esc(it.id)}" role="button" tabindex="0" title="Изменить">${PENCIL}</span><span class="ib del" data-del="${esc(it.id)}" role="button" tabindex="0" title="Удалить">${TRASH}</span></span>` : ""}
    </article>`;
  }

  let ready = false;
  function render(animate = false) {
    shownList = items.filter((it) => matches(it, "") && inCat(it) && slotOk(it));
    const grid = $("grid");
    grid.classList.toggle("no-anim", !animate);

    const active = F.q || F.cat || F.slot || F.quality || F.boss;
    $("btn-reset").classList.toggle("hidden", !active);
    $("sub").textContent = items.length
      ? (active ? `Найдено ${shownList.length} из ${items.length}` : `${items.length} ${plural(items.length, "предмет", "предмета", "предметов")} · ${new Set(items.map((i) => i.boss_id)).size} ${plural(new Set(items.map((i) => i.boss_id)).size, "босс", "босса", "боссов")}`)
      : "Каталог лута гильдии";

    buildChips();

    if (!shownList.length) {
      grid.innerHTML = `<div class="empty"><div class="empty-ic">${ico('<circle cx="11" cy="11" r="8"/><path d="M21 21l-4.3-4.3"/>')}</div><b>${items.length ? "Ничего не найдено" : "Предметов пока нет"}</b><span>${items.length ? "Попробуйте изменить фильтры" : "Каталог пуст"}</span></div>`;
      return;
    }

    const cols = pageCols(), size = cols * 3, ARROW = (d) => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
    grid.innerHTML = SLOT_GROUPS.map((g) => {
      const part = shownList.filter((it) => slotCategory(it.slot) === g.id).sort(byQuality);
      if (!part.length) return "";
      const pages = [];
      for (let i = 0; i < part.length; i += size) pages.push(part.slice(i, i + size));
      return `<section class="sec"><div class="sec-h"><h2>${g.label}</h2><span>${part.length}</span>
        <div class="sl-nav"${pages.length < 2 ? " hidden" : ""}><span class="sl-pg">1 / ${pages.length}</span><button class="sl-b" data-dir="-1" aria-label="Назад" disabled>${ARROW("M15 18l-6-6 6-6")}</button><button class="sl-b" data-dir="1" aria-label="Вперёд">${ARROW("M9 6l6 6-6 6")}</button></div></div>
        <div class="track">${pages.map((pg) => `<div class="pg" style="--cols:${cols}">${pg.map((it, j) => tile(it, j)).join("")}</div>`).join("")}</div></section>`;
    }).join("");
  }

  // ── Слайдер: стрелки и индикатор страницы ──
  const mq = [matchMedia("(max-width: 760px)"), matchMedia("(max-width: 1050px)")];
  const pageCols = () => (mq[0].matches ? 1 : mq[1].matches ? 2 : 3);
  mq.forEach((m) => m.addEventListener("change", () => { if (ready) render(false); }));
  const stepOf = (track) => track.firstElementChild.getBoundingClientRect().width + parseFloat(getComputedStyle(track).columnGap || 0);
  function syncSlider(track) {
    const sec = track.closest(".sec"), n = track.children.length, i = Math.min(n - 1, Math.round(track.scrollLeft / stepOf(track)));
    sec.querySelector(".sl-pg").textContent = `${i + 1} / ${n}`;
    sec.querySelector('[data-dir="-1"]').disabled = i <= 0;
    sec.querySelector('[data-dir="1"]').disabled = i >= n - 1;
  }
  let raf = 0;
  $("grid").addEventListener("scroll", (e) => { const t = e.target; if (!t.classList?.contains("track")) return; cancelAnimationFrame(raf); raf = requestAnimationFrame(() => syncSlider(t)); }, true);
  $("grid").addEventListener("click", (e) => {
    const b = e.target.closest(".sl-b"); if (!b) return;
    const track = b.closest(".sec").querySelector(".track");
    track.scrollBy({ left: Number(b.dataset.dir) * stepOf(track), behavior: "smooth" });
  });

  // ── Панель деталей ──
  const dr = $("dr"), ov = $("dr-ov");
  let lastFocus = null;

  function detail(it) {
    const q = it.quality || "epic", cat = slotCategory(it.slot), bs = bossesOf(it);
    const stats = (it.stats || []).map((s) => typeof s === "object" ? [s.label || "", s.value || ""] : [s, ""]);
    const sb = it.set_bonus || {}, fx = it.effect || {}, props = it.properties || [];
    const dmg = it.damage_min || it.damage_max;
    let k = 0;
    const sec = (html) => `<div class="dr-sec" style="--k:${k++}">${html}</div>`;
    return `<div class="q-${q}">
      <button class="btn-close dr-x" data-close aria-label="Закрыть">${CLOSE}</button>
      <div class="dr-h">
        <span class="plate lg">${it.image ? `<img src="${esc(it.image)}" alt="">` : BAG}</span>
        <div>
          <h2 class="dr-name">${esc(it.name || "Без названия")}</h2>
          <div class="dr-tags">
            <span class="tag q">${esc(QUAL[q] || q)}</span>
            ${it.level ? `<span class="tag">Ур. ${esc(it.level)}</span>` : ""}
            <span class="tag">${esc(SLOT[it.slot] || it.slot)}</span>
            ${cat === "weapon" && it.weapon_type ? `<span class="tag">${esc(WTYPE[it.weapon_type] || it.weapon_type)}</span>` : ""}
          </div>
        </div>
      </div>
      ${dmg ? sec(`<div class="dr-dmg"><span>${esc(damageLabel(it.slot))}</span><b>${esc(it.damage_min || 0)}${it.damage_max ? ` — ${esc(it.damage_max)}` : ""}</b></div>`) : ""}
      ${stats.length ? sec(`<div class="dr-lab">Характеристики</div>${stats.map(([l, v]) => `<div class="row"><span>${esc(l)}</span><b>${esc(v)}</b></div>`).join("")}`) : ""}
      ${cat === "weapon" && (fx.name || fx.desc) ? sec(`<div class="dr-lab">Эффект</div><div class="fx">${fx.image ? `<img src="${esc(fx.image)}" alt="">` : ""}<div>${fx.name ? `<b>${esc(fx.name)}</b>` : ""}${fx.desc ? `<p>${esc(fx.desc)}</p>` : ""}</div></div>`) : ""}
      ${cat !== "weapon" && sb.name ? sec(`<div class="dr-lab">Сетовый бонус</div><b>${esc(sb.name)}</b><div class="pieces">${sb.piece2 ? `<div><i>(2)</i>${esc(sb.piece2)}</div>` : ""}${sb.piece4 ? `<div><i>(4)</i>${esc(sb.piece4)}</div>` : ""}</div>`) : ""}
      ${props.length ? sec(`<div class="dr-lab">Возможные свойства</div><div class="props">${props.map((p) => `<span class="tag">${esc(typeof p === "object" ? p.label || "" : p)}</span>`).join("")}</div>`) : ""}
      ${it.description ? sec(`<p class="flavor">${esc(it.description)}</p>`) : ""}
      ${sec(`<div class="dr-lab">${bs.length > 1 ? "Выпадает с боссов" : "Выпадает с"}</div><div class="dr-bosses">${(bs.length ? bs : [{ name: it.boss_name || "—" }]).map((x) => `<div class="dr-boss">${bossIcon(x) ? `<img src="${esc(bossIcon(x))}" alt="">` : ""}${esc(x.name)}</div>`).join("")}</div>`)}
      ${admin ? `<div class="dr-act"><button class="btn btn-ghost" data-edit="${esc(it.id)}">Изменить</button><button class="btn btn-danger" data-del="${esc(it.id)}">Удалить</button></div>` : ""}
    </div>`;
  }

  function openDrawer(id) {
    const it = items.find((i) => i.id === id); if (!it) return;
    lastFocus = document.activeElement;
    dr.innerHTML = detail(it);
    dr.scrollTop = 0;
    dr.classList.add("on"); ov.classList.add("on"); dr.setAttribute("aria-hidden", "false");
    dr.querySelector("[data-close]").focus({ preventScroll: true });
  }
  function closeDrawer() {
    dr.classList.remove("on"); ov.classList.remove("on"); dr.setAttribute("aria-hidden", "true");
    lastFocus?.focus?.({ preventScroll: true });
  }

  // ── Редактирование / удаление (редактор грузится по требованию) ──
  function toast(msg, type = "success") {
    const t = document.createElement("div"); t.className = `toast ${type}`; t.textContent = msg;
    document.body.appendChild(t); setTimeout(() => t.remove(), 3000);
  }
  async function reload() { items = await getItems(); buildBossSelect(); render(); }
  async function edit(id) {
    const { openItemEditor } = await import("../js/modules/item-editor.js");
    closeDrawer();
    openItemEditor({ item: id ? items.find((i) => i.id === id) : null, bosses, onSaved: async (kind) => { toast(kind === "added" ? "Предмет добавлен" : "Предмет обновлён"); await reload(); } });
  }
  async function remove(id) {
    const it = items.find((i) => i.id === id);
    if (!it || !confirm(`Удалить «${it.name}»?`)) return;
    try { await deleteItem(id); closeDrawer(); toast("Предмет удалён"); await reload(); }
    catch (e) { console.error(e); toast("Ошибка удаления", "error"); }
  }

  // ── События (делегирование: один обработчик на страницу) ──
  $("grid").addEventListener("click", (e) => {
    const ed = e.target.closest("[data-edit]"), de = e.target.closest("[data-del]");
    if (ed) return edit(ed.dataset.edit);
    if (de) return remove(de.dataset.del);
    const card = e.target.closest(".it"); if (card) openDrawer(card.dataset.id);
  });
  $("grid").addEventListener("keydown", (e) => {
    if (e.key !== "Enter" && e.key !== " ") return;
    const ed = e.target.closest("[data-edit]"), de = e.target.closest("[data-del]"), card = e.target.closest(".it");
    if (ed) { e.preventDefault(); edit(ed.dataset.edit); } else if (de) { e.preventDefault(); remove(de.dataset.del); } else if (card) { e.preventDefault(); openDrawer(card.dataset.id); }
  });
  dr.addEventListener("click", (e) => {
    if (e.target.closest("[data-close]")) return closeDrawer();
    const ed = e.target.closest("[data-edit]"), de = e.target.closest("[data-del]");
    if (ed) edit(ed.dataset.edit); else if (de) remove(de.dataset.del);
  });
  ov.addEventListener("click", closeDrawer);
  addEventListener("keydown", (e) => { if (e.key === "Escape") closeDrawer(); });

  $("cats").addEventListener("click", (e) => { const b = e.target.closest("[data-cat]"); if (!b) return; F.cat = b.dataset.cat; if (F.slot && F.cat && slotCat(F.slot) !== F.cat) F.slot = ""; buildSlotSelect(); render(true); });
  $("quals").addEventListener("click", (e) => { const b = e.target.closest("[data-q]"); if (!b) return; F.quality = F.quality === b.dataset.q ? "" : b.dataset.q; render(true); });
  $("f-slot").addEventListener("change", (e) => { F.slot = e.target.value; render(true); });
  $("f-boss").addEventListener("change", (e) => { F.boss = e.target.value; render(true); });
  let timer = 0;
  $("f-search").addEventListener("input", (e) => { clearTimeout(timer); timer = setTimeout(() => { F.q = e.target.value.trim().toLowerCase(); render(); }, 120); });
  $("btn-reset").addEventListener("click", () => {
    Object.assign(F, { q: "", cat: "", slot: "", quality: "", boss: "" });
    $("f-search").value = ""; buildSlotSelect(); $("f-boss").value = ""; render(true);
  });

  // ── Старт: боссы и предметы грузятся параллельно (оба из кэша IndexedDB) ──
  {
    const res = await (early ?? loadAll());
    if (res.e) {
      console.error("Ошибка загрузки предметов:", res.e);
      $("grid").innerHTML = `<div class="empty"><b>Не удалось загрузить предметы</b><span>Обновите страницу</span></div>`;
    } else {
      [bosses, items] = res.v;
      bosses.forEach((b) => bossById.set(b.id, b));
      ready = true; buildSlotSelect(); buildBossSelect(); render(false);   // первая отрисовка без анимации: скелетон просто сменяется карточками
    }
  }
</script>
</body>
</html>
