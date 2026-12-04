<!DOCTYPE html>
<html lang="ru">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <meta name="theme-color" content="#e8eefb" />
  <title>Рейды — DVScorp</title>
  <link rel="preconnect" href="https://www.gstatic.com" crossorigin />
  <link rel="preconnect" href="https://firestore.googleapis.com" crossorigin />
  <link rel="modulepreload" href="https://www.gstatic.com/firebasejs/10.12.0/firebase-app.js" />
  <link rel="modulepreload" href="https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js" />
  <link rel="modulepreload" href="https://www.gstatic.com/firebasejs/10.12.0/firebase-auth.js" />
  <link rel="preload" href="/assets/fonts/headerfont.woff2" as="font" type="font/woff2" crossorigin />
  <link rel="stylesheet" href="../css/main.css" />
  <link rel="icon" type="image/png" href="/assets/img/favicon.png" />
  <style>
    /* ══════════════════════════════════════════════
       РЕЙДЫ v2 · заявки → ролл → итоги · Liquid Glass
       Цвета — только токены темы. Подложка предметов (--plate)
       светлая на светлой теме, тёмная на «tl»: фото не затемняем.
    ══════════════════════════════════════════════ */
    [hidden] { display: none !important; }

    :root { --plate: linear-gradient(145deg, #ffffff, #d9e4fa); }
    [data-theme="tl"] { --plate: linear-gradient(145deg, #2a3656, #131b33); }
    .raids, .rv { --title-a: #1e3a8a; --title-b: #38bdf8; --bar-b: #38bdf8; --orb-b: 56, 189, 248; --num-a: #38bdf8; --num-b: var(--accent); }
    [data-theme="tl"] .raids, [data-theme="tl"] .rv { --title-a: #fbefcf; --title-b: #c08a3e; --bar-b: var(--accent-soft); --orb-b: 236, 212, 154; --num-a: #fbefcf; --num-b: #c9aa71; }
    :where(.raids, .modal-overlay) :focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }

    /* ── Поверхности ── */
    .glass { background: var(--glass-fill), color-mix(in srgb, var(--solid) 62%, transparent); border: 1px solid var(--glass-line); border-radius: var(--radius-lg); box-shadow: var(--glass-edge), var(--shadow-md); -webkit-backdrop-filter: blur(16px) saturate(150%); backdrop-filter: blur(16px) saturate(150%); }
    .tile { background: var(--glass-fill); border: 1px solid var(--glass-line); border-radius: var(--radius); box-shadow: var(--glass-edge), var(--shadow-sm); }

    /* ── Шапка ── */
    .r-head { display: flex; flex-wrap: wrap; align-items: flex-end; justify-content: space-between; gap: 1.25rem 2rem; margin-bottom: 1.6rem; }
    .r-title { width: fit-content; font-family: var(--font-brand); font-weight: normal; font-size: clamp(2.8rem, 6vw, 4.6rem); line-height: 1; letter-spacing: 0.01em; background: linear-gradient(100deg, var(--title-a) 30%, var(--title-b) 100%); -webkit-background-clip: text; background-clip: text; color: transparent; }
    .r-sub { margin-top: 0.6rem; color: var(--text-muted); min-height: 1.55em; }
    .r-tools { display: flex; flex-wrap: wrap; align-items: center; gap: 0.75rem; }
    .seg { display: inline-flex; flex-wrap: wrap; gap: 2px; padding: 3px; border-radius: 999px; background: var(--glass-fill); border: 1px solid var(--glass-line); box-shadow: var(--glass-edge); }
    .seg button { position: relative; border: 0; background: transparent; color: var(--text-muted); font: inherit; font-size: 0.84rem; font-weight: 600; padding: 0.5rem 1rem; border-radius: 999px; cursor: pointer; transition: color 0.25s, background-color 0.3s var(--ease), box-shadow 0.3s; }
    .seg button:hover { color: var(--text); }
    .seg button[aria-pressed="true"] { color: var(--accent-text); background: linear-gradient(180deg, color-mix(in srgb, var(--accent) 84%, #fff), var(--accent)); box-shadow: inset 0 1px 0 rgba(255,255,255,0.38), 0 8px 18px -10px var(--accent); }
    .seg .cnt { margin-left: 0.4rem; opacity: 0.75; font-weight: 500; }

    /* ── Выбор рейда ── */
    .chips-wrap { position: relative; margin-bottom: 0.6rem; }
    .chips { position: relative; display: flex; gap: 0.6rem; overflow-x: auto; padding: 0.3rem 0.2rem 0.9rem; scrollbar-width: none; scroll-snap-type: x proximity; scroll-padding: 0 0.2rem;
      -webkit-mask-image: linear-gradient(90deg, transparent 0, #000 var(--ml, 0px), #000 calc(100% - var(--mr, 0px)), transparent 100%); mask-image: linear-gradient(90deg, transparent 0, #000 var(--ml, 0px), #000 calc(100% - var(--mr, 0px)), transparent 100%); }
    .chips-wrap.can-l .chips { --ml: 56px; } .chips-wrap.can-r .chips { --mr: 56px; }
    .chip { scroll-snap-align: start; }
    .arr { position: absolute; top: calc(50% - 0.45rem); transform: translateY(-50%); z-index: 3; width: 40px; height: 40px; display: grid; place-items: center; border-radius: 50%; cursor: pointer; color: var(--text); background: var(--glass-fill), color-mix(in srgb, var(--solid) 70%, transparent); border: 1px solid var(--glass-line); box-shadow: var(--glass-edge), var(--shadow-md); -webkit-backdrop-filter: blur(12px); backdrop-filter: blur(12px); transition: transform 0.3s var(--spring), border-color 0.2s, opacity 0.3s; }
    .arr:hover { border-color: var(--accent); transform: translateY(-50%) scale(1.08); }
    .arr.l { left: -8px; } .arr.r { right: -8px; }
    .arr .ic { width: 18px; height: 18px; }
    .chips::-webkit-scrollbar { display: none; }
    .chip { flex: none; display: grid; gap: 0.15rem; min-width: 150px; padding: 0.7rem 1rem; text-align: left; font: inherit; color: var(--text); cursor: pointer; transition: transform 0.4s var(--spring), border-color 0.3s, box-shadow 0.4s var(--ease), background-color 0.3s; }
    .chip:hover { transform: translateY(-2px); border-color: rgba(var(--accent-rgb), 0.5); }
    .chip[aria-pressed="true"] { border-color: var(--accent); background: var(--accent-glow); box-shadow: 0 0 0 3px var(--accent-glow), var(--shadow-sm); }
    .chip b { font-size: 0.95rem; }
    .chip small { color: var(--text-muted); font-size: 0.76rem; display: flex; align-items: center; gap: 0.4rem; }
    .chip.del { opacity: 0.55; border-style: dashed; }

    /* ── Hero ── */
    .hero { position: relative; overflow: hidden; padding: 1.8rem 2rem 1.6rem; margin-bottom: 1.4rem; }
    .hero::before, .hero::after { content: ''; position: absolute; z-index: -1; border-radius: 50%; filter: blur(46px); pointer-events: none; opacity: 0.55; }
    .hero::before { width: 320px; height: 320px; right: -80px; top: -140px; background: radial-gradient(circle, rgba(var(--accent-rgb), 0.55), transparent 70%); animation: drift 16s ease-in-out infinite alternate; }
    .hero::after { width: 260px; height: 260px; left: 10%; bottom: -150px; background: radial-gradient(circle, rgba(var(--orb-b), 0.45), transparent 70%); animation: drift 21s ease-in-out infinite alternate-reverse; }
    @keyframes drift { to { transform: translate(-40px, 30px) scale(1.15); } }
    .hero-top { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: flex-start; gap: 1.2rem; }
    .hero h2 { font-size: clamp(1.6rem, 3.2vw, 2.2rem); }
    .hero .note { margin-top: 0.35rem; color: var(--text-muted); max-width: 60ch; }
    .meta { display: flex; flex-wrap: wrap; gap: 0.5rem; margin-top: 0.9rem; }
    .pill { display: inline-flex; align-items: center; gap: 0.35rem; padding: 0.28rem 0.8rem; border-radius: 999px; font-size: 0.78rem; font-weight: 600; background: var(--bg-card2); border: 1px solid var(--border-soft); color: var(--text-muted); }
    .pill.ok { background: var(--success-bg); color: var(--success); border-color: transparent; }
    .pill.wait { background: var(--warning-bg); color: var(--warning); border-color: transparent; }
    .pill.bad { background: var(--danger-bg); color: var(--danger); border-color: transparent; }
    .pill.acc { background: var(--accent-glow); color: var(--accent-soft); border-color: transparent; }
    .acts { display: flex; flex-wrap: wrap; gap: 0.55rem; justify-content: flex-end; }

    .steps { display: flex; align-items: center; margin-top: 1.5rem; }
    .step { flex: none; display: flex; align-items: center; gap: 0.6rem; color: var(--text-faint); font-size: 0.85rem; font-weight: 600; transition: color 0.4s; }
    .step i { width: 30px; height: 30px; border-radius: 50%; display: grid; place-items: center; font-style: normal; font-size: 0.78rem; border: 1.5px solid var(--glass-line); background: var(--bg-card2); transition: background-color 0.5s var(--ease), border-color 0.4s, box-shadow 0.4s; }
    .step.done { color: var(--text-muted); }
    .step.done i { background: var(--accent); border-color: transparent; color: var(--accent-text); }
    .step.now { color: var(--text); }
    .step.now i { border-color: var(--accent); color: var(--accent-soft); box-shadow: 0 0 0 4px var(--accent-glow); animation: ping 2.4s ease-in-out infinite; }
    @keyframes ping { 50% { box-shadow: 0 0 0 8px rgba(var(--accent-rgb), 0.06); } }
    .bar { flex: 1; min-width: 20px; height: 2px; margin: 0 0.9rem; border-radius: 2px; background: var(--glass-line); position: relative; overflow: hidden; }
    .bar::after { content: ''; position: absolute; inset: 0; background: var(--accent); transform-origin: left; transform: scaleX(var(--p, 0)); transition: transform 0.9s var(--ease); }

    /* ── Табы ── */
    .tabs { margin: 0 0 1.4rem; }
    .pane.fresh .it, .pane.fresh .tile.rise { animation: rise 0.5s var(--ease) both; animation-delay: calc(min(var(--i, 0), 14) * 35ms); }
    @keyframes rise { from { opacity: 0; transform: translateY(14px) scale(0.98); } to { opacity: 1; transform: none; } }

    /* ── Предметы ── */
    /* Цвет качества (как на странице «Предметы»): --q — текст, --qr — rgb для обводки и свечения.
       Эпическое и Эпическое II — голубые и статичные. Эпическое III — фиолетовое с вращающимся кольцом. */
    .q-epic, .q-epic_ii { --q: #0369a1; --qr: 14, 165, 233; }
    .q-epic_iii { --q: #7e22ce; --qr: 168, 85, 247; }
    [data-theme="tl"] .q-epic, [data-theme="tl"] .q-epic_ii { --q: #7dd3fc; }
    [data-theme="tl"] .q-epic_iii { --q: #d8b4fe; }
    .pw { position: relative; flex: none; display: block; }
    .qi { position: relative; isolation: isolate; display: grid; place-items: center; overflow: hidden; width: 46px; height: 46px; border-radius: 13px; background: var(--plate); border: 1.5px solid rgba(var(--qr, 14, 165, 233), 0.6); box-shadow: inset 0 1px 0 rgba(255,255,255,0.45), 0 0 18px -6px rgba(var(--qr, 14, 165, 233), 0.7); }
    .qi img { width: 100%; height: 100%; object-fit: contain; padding: 3px; }
    .qi.noimg::after { content: '?'; font-weight: 700; color: var(--text-faint); }
    /* Эпическое III: анимируется только transform у псевдоэлемента — почти бесплатно для GPU */
    .q-epic_iii .qi { border: 0; box-shadow: 0 0 20px -5px rgba(168, 85, 247, 0.85); }
    .q-epic_iii .qi::before { content: ''; position: absolute; inset: -60%; z-index: -2; background: conic-gradient(#7c3aed, #d946ef 25%, #a78bfa 50%, #7c3aed 75%, #d946ef); animation: spin 3.4s linear infinite; }
    .q-epic_iii .qi .in { position: absolute; inset: 2px; z-index: -1; border-radius: inherit; background: var(--plate); }
    .qi .in { display: none; }
    .q-epic_iii .qi .in { display: block; }
    @keyframes spin { to { transform: rotate(360deg); } }
    .qb { position: absolute; right: -6px; bottom: -6px; z-index: 1; font-size: 0.62rem; font-weight: 800; line-height: 1; padding: 0.14rem 0.42rem; border-radius: 999px; color: rgb(var(--qr)); background: color-mix(in srgb, var(--solid) 80%, rgba(var(--qr), 0.3)); border: 1px solid rgba(var(--qr), 0.4); }
    .q-epic_iii .qb { color: #fff; background: linear-gradient(135deg, #a855f7, #7c3aed); border-color: #c084fc; }

    .it { display: flex; align-items: center; gap: 0.8rem; padding: 0.55rem 0.7rem 0.55rem 0.55rem; border-radius: 18px; background: var(--bg-card2); border: 1px solid var(--border-soft); transition: transform 0.4s var(--spring), border-color 0.3s, box-shadow 0.4s var(--ease), opacity 0.3s, background-color 0.3s; }
    .it:hover { transform: translateY(-2px); border-color: rgba(var(--accent-rgb), 0.5); box-shadow: 0 14px 28px -16px rgba(var(--accent-rgb), 0.6); }
    .it.off { opacity: 0.55; } .it.off:hover { transform: none; box-shadow: none; border-color: var(--border-soft); }
    .it.me { border-color: rgba(var(--accent-rgb), 0.6); background: var(--accent-glow); }
    .it.moved { animation: flash 0.7s var(--ease); }
    @keyframes flash { 0% { background: var(--accent-glow); transform: scale(1.02); } 100% { transform: none; } }
    .it-main { flex: 1; min-width: 0; display: grid; }
    .it-name { color: var(--q, var(--text)); font-weight: 600; font-size: 0.92rem; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .it-sub { font-size: 0.76rem; color: var(--text-muted); display: flex; flex-wrap: wrap; align-items: center; gap: 0.1rem 0.5rem; }
    .it-boss { font-size: 0.74rem; color: var(--text-muted); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .prop { padding: 0.04rem 0.55rem; border-radius: 999px; background: var(--accent-glow); color: var(--accent-soft); font-size: 0.7rem; font-weight: 600; }
    .grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); gap: 0.7rem; }
    .it .acts { flex: none; gap: 0.35rem; flex-wrap: nowrap; }
    .ibtn { width: 34px; height: 34px; display: grid; place-items: center; flex: none; border-radius: 11px; border: 1px solid var(--glass-line); background: var(--glass-fill); box-shadow: var(--glass-edge); color: var(--text-muted); cursor: pointer; transition: color 0.2s, border-color 0.2s, background-color 0.2s, transform 0.3s var(--spring); }
    .ibtn:hover { color: var(--text); border-color: rgba(var(--accent-rgb), 0.55); background: var(--accent-glow); transform: translateY(-1px); }
    .ibtn.add { color: var(--accent-soft); }
    .ibtn.danger:hover { color: var(--danger); border-color: var(--danger); background: var(--danger-bg); }
    .ibtn:disabled { opacity: 0.35; pointer-events: none; }
    .ic { width: 17px; height: 17px; flex: none; }
    .num { width: 30px; height: 30px; flex: none; display: grid; place-items: center; border-radius: 10px; font-weight: 700; font-size: 0.85rem; color: var(--accent-text); background: linear-gradient(180deg, color-mix(in srgb, var(--accent) 84%, #fff), var(--accent)); box-shadow: inset 0 1px 0 rgba(255,255,255,0.38); }
    .grip { color: var(--text-faint); cursor: grab; display: grid; place-items: center; width: 18px; flex: none; }
    .prio .it[draggable="true"] { cursor: grab; }
    .it.dragging { opacity: 0.4; }
    .it.over-top { box-shadow: 0 -3px 0 0 var(--accent); }
    .it.over-bot { box-shadow: 0 3px 0 0 var(--accent); }

    /* ── Редактор заявки ── */
    .ed { display: grid; grid-template-columns: minmax(0, 1.1fr) minmax(0, 1fr); gap: 1.4rem; align-items: start; }
    .ed > section { padding: 1.3rem; }
    .prio { position: sticky; top: 96px; }
    .col-h { display: flex; justify-content: space-between; align-items: baseline; gap: 1rem; margin-bottom: 0.9rem; }
    .col-h h3 { font-size: 1.05rem; }
    .col-h small { color: var(--text-muted); }
    .stack { display: grid; gap: 0.55rem; }
    .empty { display: grid; place-items: center; gap: 0.4rem; padding: 2rem 1rem; text-align: center; color: var(--text-muted); border: 1.5px dashed var(--glass-line); border-radius: var(--radius); }
    .more { margin-top: 0.9rem; border-top: 1px solid var(--border-soft); padding-top: 0.7rem; }
    .more summary { cursor: pointer; color: var(--text-muted); font-size: 0.85rem; font-weight: 600; list-style: none; display: flex; align-items: center; gap: 0.4rem; }
    .more summary::-webkit-details-marker { display: none; }
    .more summary::before { content: '▸'; transition: transform 0.3s var(--ease); display: inline-block; }
    .more[open] summary::before { transform: rotate(90deg); }
    .more .stack { margin-top: 0.7rem; }
    .why { display: inline-flex; align-items: center; gap: 0.3rem; padding: 0.12rem 0.6rem 0.12rem 0.45rem; border-radius: 999px; background: var(--danger-bg); color: var(--danger); font-size: 0.74rem; font-weight: 700; border: 1px solid color-mix(in srgb, var(--danger) 35%, transparent); }
    .why .ic { width: 13px; height: 13px; }
    .it.lockd { border-color: color-mix(in srgb, var(--danger) 45%, transparent); background: color-mix(in srgb, var(--danger-bg) 55%, var(--bg-card2)); }
    .it.lockd:hover { transform: none; box-shadow: none; border-color: var(--danger); }
    .locked-h { display: flex; align-items: center; gap: 0.45rem; color: var(--danger); font-size: 0.85rem; font-weight: 700; margin-bottom: 0.7rem; }
    .banner { display: flex; align-items: center; gap: 0.6rem; padding: 0.7rem 1rem; margin-bottom: 1rem; border-radius: var(--radius-sm); background: var(--warning-bg); color: var(--warning); font-size: 0.88rem; font-weight: 600; }
    .who { display: flex; flex-wrap: wrap; align-items: center; gap: 0.7rem; margin-bottom: 1rem; }
    .who select { width: auto; min-width: 220px; }
    .ready-bar { position: sticky; bottom: 14px; z-index: 20; margin-top: 1.3rem; display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 0.8rem 1.2rem; padding: 0.85rem 1rem 0.85rem 1.4rem; border-radius: 22px; }
    .ready-bar .st { display: grid; line-height: 1.3; }
    .ready-bar .st b { font-size: 0.95rem; }
    .ready-bar .st small { color: var(--text-muted); }
    .ready-bar.is-ready { border-color: rgba(13,154,104,0.5); }
    .btn .ic { width: 16px; height: 16px; }

    /* ── Участники ── */
    .progress { height: 8px; border-radius: 999px; background: var(--bg-card2); overflow: hidden; margin: 0.7rem 0 1.2rem; }
    .progress i { display: block; height: 100%; width: var(--w, 0%); border-radius: inherit; background: linear-gradient(90deg, var(--accent), var(--bar-b)); transition: width 0.9s var(--ease); }
    .av { width: 40px; height: 40px; flex: none; display: grid; place-items: center; border-radius: 14px; font-weight: 700; color: var(--accent-text); background: linear-gradient(145deg, color-mix(in srgb, var(--accent) 70%, #fff), var(--accent)); box-shadow: inset 0 1px 0 rgba(255,255,255,0.4); }

    /* ── Итоги ── */
    .sumrow { display: grid; grid-template-columns: repeat(auto-fit, minmax(170px, 1fr)); gap: 0.8rem; margin-bottom: 1.4rem; }
    .sum { padding: 1rem 1.2rem; }
    .sum b { display: block; font-size: 1.9rem; line-height: 1.1; font-variant-numeric: tabular-nums; }
    .sum span { color: var(--text-muted); font-size: 0.82rem; }
    .win { display: inline-flex; align-items: center; gap: 0.35rem; font-size: 0.78rem; font-weight: 700; color: var(--success); }
    .win.none { color: var(--text-faint); font-weight: 500; }
    .rank { display: grid; gap: 0.5rem; }
    .rrow { border-radius: 18px; background: var(--bg-card2); border: 1px solid var(--border-soft); transition: border-color 0.3s, background-color 0.3s; }
    .rrow[open] { border-color: rgba(var(--accent-rgb), 0.4); }
    .rrow.me { border-color: rgba(var(--accent-rgb), 0.6); background: var(--accent-glow); }
    .rrow summary { display: grid; grid-template-columns: 38px minmax(0, 1fr) auto minmax(0, 1.1fr); align-items: center; gap: 0.9rem; padding: 0.6rem 0.9rem; cursor: pointer; list-style: none; }
    .rrow summary::-webkit-details-marker { display: none; }
    .place { font-weight: 800; color: var(--text-muted); font-variant-numeric: tabular-nums; text-align: center; }
    .rrow:nth-child(-n+3) .place { color: var(--accent-soft); }
    .rname { font-weight: 600; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .rollnum { font-size: 1.35rem; font-weight: 800; min-width: 3ch; text-align: right; font-variant-numeric: tabular-nums; color: var(--accent-soft); }
    .tb { font-size: 0.7rem; color: var(--text-muted); font-weight: 600; margin-left: 0.4rem; }
    .rget { display: flex; align-items: center; gap: 0.6rem; min-width: 0; }
    .rget .qi { width: 34px; height: 34px; border-radius: 10px; }
    .rget .nm { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 0.88rem; min-width: 0; }
    .trace { padding: 0.2rem 1rem 0.9rem 4rem; display: grid; gap: 0.35rem; font-size: 0.84rem; }
    .trace li { list-style: none; display: flex; align-items: center; gap: 0.6rem; color: var(--text-muted); }
    .trace .o { font-weight: 700; font-size: 0.78rem; }
    .o.won { color: var(--success); } .o.locked, .o.owned, .o.taken { color: var(--danger); } .o.annulled { color: var(--text-faint); }
    .winner-card { animation: pop 0.7s var(--spring) both; }
    @keyframes pop { from { transform: scale(0.9); opacity: 0; } }
    .skeleton-box { height: 220px; border-radius: var(--radius); background: var(--bg-card2); animation: shimmer 1.4s ease-in-out infinite; }
    @keyframes shimmer { 50% { opacity: 0.5; } }

    /* ── Модалки ── */
    .modal.wide { max-width: 640px; }
    .modal-head { display: flex; justify-content: space-between; align-items: center; gap: 1rem; margin-bottom: 1.2rem; }
    .modal-head h3 { font-size: 1.2rem; }
    .people { display: grid; grid-template-columns: repeat(auto-fill, minmax(160px, 1fr)); gap: 0.45rem; max-height: 300px; overflow-y: auto; padding: 0.2rem; }
    .pp { display: flex; align-items: center; gap: 0.5rem; padding: 0.5rem 0.7rem; border-radius: 13px; cursor: pointer; user-select: none; font-size: 0.88rem; border: 1px solid var(--glass-line); background: var(--bg-card2); transition: border-color 0.2s, background-color 0.2s, transform 0.3s var(--spring); }
    .pp:hover { transform: translateY(-1px); }
    .pp.on { border-color: var(--accent); background: var(--accent-glow); color: var(--accent-soft); font-weight: 600; }
    .pp .ic { opacity: 0; transition: opacity 0.2s; } .pp.on .ic { opacity: 1; }
    .row-tools { display: flex; flex-wrap: wrap; gap: 0.5rem; margin: 0.7rem 0; align-items: center; }
    .row-tools input { flex: 1; min-width: 140px; }
    .picker { max-height: 280px; overflow-y: auto; display: grid; gap: 0.4rem; margin-top: 0.7rem; padding: 0.2rem; }
    .picker .it { cursor: pointer; padding: 0.4rem 0.6rem 0.4rem 0.4rem; }
    .picker .it.sel { border-color: var(--accent); background: var(--accent-glow); }
    .picker .qi { width: 38px; height: 38px; border-radius: 11px; }
    .props { display: flex; flex-wrap: wrap; gap: 0.4rem; margin-top: 0.6rem; }
    .props button { font: inherit; font-size: 0.82rem; padding: 0.35rem 0.8rem; border-radius: 999px; border: 1px solid var(--glass-line); background: var(--bg-card2); color: var(--text); cursor: pointer; transition: all 0.2s; }
    .props button:hover { border-color: var(--accent); }
    .props button.on { background: var(--accent); color: var(--accent-text); border-color: transparent; }
    .lbl { font-size: 0.74rem; text-transform: uppercase; letter-spacing: 0.06em; color: var(--text-muted); margin: 1rem 0 0.3rem; font-weight: 600; }
    .err { color: var(--danger); font-size: 0.85rem; min-height: 1.2em; margin-top: 0.6rem; }
    .foot { display: flex; gap: 0.6rem; justify-content: flex-end; margin-top: 1.3rem; flex-wrap: wrap; }
    .ask { max-width: 440px; } .ask p { color: var(--text-muted); white-space: pre-line; line-height: 1.6; }


    /* ── Шоу ролла (общий экран) ── */
    .rv { position: fixed; inset: 0; z-index: 150; display: flex; flex-direction: column; padding: clamp(1rem, 3vw, 2.2rem); overflow: hidden; opacity: 0; transition: opacity 0.5s var(--ease); background: radial-gradient(120% 90% at 50% 0%, rgba(var(--accent-rgb), 0.28), transparent 60%), color-mix(in srgb, var(--solid) 72%, transparent); -webkit-backdrop-filter: blur(26px) saturate(160%); backdrop-filter: blur(26px) saturate(160%); }
    .rv.in { opacity: 1; }
    .rv::before, .rv::after { content: ''; position: absolute; z-index: -1; border-radius: 50%; filter: blur(60px); pointer-events: none; }
    .rv::before { width: 420px; height: 420px; left: -120px; top: 30%; background: radial-gradient(circle, rgba(var(--orb-b),.5), transparent 70%); animation: drift 14s ease-in-out infinite alternate; }
    .rv::after { width: 480px; height: 480px; right: -140px; bottom: -160px; background: radial-gradient(circle, rgba(var(--accent-rgb),.55), transparent 70%); animation: drift 18s ease-in-out infinite alternate-reverse; }
    .rv-top { display: flex; align-items: center; gap: 1.2rem; max-width: 1180px; width: 100%; margin: 0 auto 1rem; }
    .rv-k { font-family: var(--font-brand); font-size: clamp(1.6rem, 3.4vw, 2.4rem); letter-spacing: .02em; flex: none; background: linear-gradient(100deg, var(--title-a) 30%, var(--title-b)); -webkit-background-clip: text; background-clip: text; color: transparent; }
    .rv-bar { flex: 1; height: 6px; border-radius: 99px; background: var(--bg-card2); overflow: hidden; }
    .rv-bar i { display: block; height: 100%; width: var(--w, 0%); border-radius: inherit; background: linear-gradient(90deg, var(--accent), var(--bar-b)); transition: width .7s var(--ease); }
    .rv-body { flex: 1; min-height: 0; display: grid; grid-template-columns: minmax(0, 1.25fr) minmax(0, 1fr); gap: 1.2rem; max-width: 1180px; width: 100%; margin: 0 auto; }
    .rv-main { display: grid; grid-template-rows: auto minmax(0, 1fr); gap: 1rem; min-height: 0; }
    .rv-stage { position: relative; text-align: center; padding: 1.4rem 1rem 1.2rem; min-height: 250px; display: grid; align-content: center; justify-items: center; gap: .2rem; }
    .rv-num { font-size: clamp(4.2rem, 13vw, 8.4rem); line-height: 1.15; height: 1.15em; font-weight: 800; font-variant-numeric: tabular-nums; min-width: 2ch; background: linear-gradient(180deg, var(--num-a), var(--num-b)); -webkit-background-clip: text; background-clip: text; color: transparent; filter: drop-shadow(0 10px 28px rgba(var(--accent-rgb), .45)); }
    .rv-num:has(.reel) { background: none; }
    .rv-num .reel i { background: linear-gradient(180deg, var(--num-a), var(--num-b)); -webkit-background-clip: text; background-clip: text; color: transparent; }
    .reel { display: inline-block; height: 1.15em; line-height: 1.15; overflow: hidden; vertical-align: top; -webkit-mask-image: linear-gradient(transparent 0, #000 22%, #000 78%, transparent 100%); mask-image: linear-gradient(transparent 0, #000 22%, #000 78%, transparent 100%); }
    .reel .strip { display: flex; flex-direction: column; will-change: transform; }
    .reel i { display: block; height: 1.15em; font-style: normal; text-align: inherit; }
    .rv-num.settle { animation: pop .55s var(--spring); }
    .rv-name { font-size: clamp(1.3rem, 3vw, 2rem); font-weight: 700; }
    .rv-sub { color: var(--text-muted); font-size: .95rem; min-height: 1.5em; }
    .rv-sub b { color: var(--accent-soft); font-variant-numeric: tabular-nums; }
    .rv-prize { display: flex; align-items: center; justify-content: center; gap: .8rem; min-height: 54px; margin-top: .5rem; font-weight: 700; }
    .rv-prize.pop { animation: pop .6s var(--spring); }
    .rv-prize .qi { width: 54px; height: 54px; border-radius: 15px; }
    .rv-prize .none { color: var(--text-faint); font-weight: 500; }
    .rv-list { position: relative; display: grid; gap: .4rem; overflow-y: auto; overflow-x: hidden; align-content: start; padding: .35rem .45rem; scrollbar-width: thin; }
    .rv-row { display: grid; grid-template-columns: 34px minmax(0, 1fr) 104px minmax(0, 1fr); gap: .7rem; align-items: center; padding: .45rem .8rem; border-radius: 14px; background: var(--bg-card2); border: 1px solid var(--border-soft); color: var(--text-muted); font-size: .9rem; transition: background-color .5s var(--ease), border-color .5s, box-shadow .5s, color .5s; }
    .rv-row .place { text-align: center; font-weight: 800; }
    .rv-row .rname { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .rv-row .rroll { display: flex; align-items: baseline; justify-content: flex-end; gap: .4rem; white-space: nowrap; overflow: hidden; font-variant-numeric: tabular-nums; }
    .rv-row .rn { display: inline-block; height: 1.15em; line-height: 1.15; font-weight: 800; min-width: 2.4ch; text-align: right; }
    .rv-row .rtb { display: inline-block; height: 1.15em; line-height: 1.15; font-style: normal; font-size: .72rem; color: var(--text-muted); min-width: 3.2ch; }
    .rv-row .rtb::before { content: '↳ '; float: left; }
    .rv-row .rgot { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; min-width: 0; }
    .rv-row.on { color: var(--text); background: var(--glass-fill); border-color: var(--glass-line); box-shadow: var(--glass-edge); }
    .rv-row.on .rn { color: var(--accent-soft); }
    .rv-row.me.on { border-color: var(--accent); background: var(--accent-glow); }
    .rv-row.tie { border-color: #f59e0b; box-shadow: 0 0 0 2px rgba(245,158,11,.25); }
    .rv-row.cur { border-color: var(--accent); box-shadow: inset 0 0 0 2px rgba(var(--accent-rgb), .55); background: var(--accent-glow); color: var(--text); }
    .rv-row.won .rgot { color: var(--success); font-weight: 700; }
    .rv-label { font-size: .8rem; text-transform: uppercase; letter-spacing: .12em; color: var(--text-muted); font-weight: 700; min-height: 1.2em; }
    .rv-dice svg { width: 92px; height: 92px; color: var(--accent); animation: tumble 2.4s ease-in-out infinite; }
    @keyframes tumble { 0%, 100% { transform: rotate(-12deg) scale(1); } 50% { transform: rotate(14deg) scale(1.08); } }
    .rv-items { display: grid; gap: .5rem; overflow-y: auto; overflow-x: hidden; align-content: start; padding: .2rem; scrollbar-width: thin; }
    .rv-items h4 { font-size: .8rem; text-transform: uppercase; letter-spacing: .08em; color: var(--text-muted); margin: .2rem .2rem .3rem; }
    .rv-it { display: flex; align-items: center; gap: .7rem; padding: .45rem .7rem .45rem .45rem; border-radius: 16px; background: var(--bg-card2); border: 1px solid var(--border-soft); opacity: .55; filter: saturate(.5); transition: all .6s var(--ease); }
    .rv-it .qi { width: 40px; height: 40px; border-radius: 12px; }
    .rv-it b { display: block; font-size: .88rem; }
    .rv-it small { color: var(--text-muted); font-size: .76rem; }
    .rv-it.want { opacity: 1; filter: none; border-color: rgba(var(--accent-rgb), .45); }
    .rv-n { display: grid; place-items: center; flex: none; width: 24px; height: 24px; border-radius: 8px; font-size: .78rem; font-weight: 800; color: var(--accent-text); background: var(--accent); }
    .rv-sep { margin-top: .9rem !important; padding-top: .8rem; border-top: 1px dashed var(--glass-line); }
    .rv-none { padding: .8rem; text-align: center; color: var(--text-muted); font-size: .85rem; border: 1px dashed var(--glass-line); border-radius: 14px; }
    .rv-it.gone { opacity: .5; filter: grayscale(.6); border-style: dashed; }
    .rv-it.gone b { text-decoration: line-through; }
    .rv-it.mine { border-color: var(--success); background: var(--success-bg); }
    .rv-it.mine small { color: var(--success); }
    .rv-it.off { opacity: .6; }
    .rv-it.lit { opacity: 1; filter: none; border-color: rgba(var(--accent-rgb), .6); background: var(--accent-glow); animation: pop .6s var(--spring); }
    .rv-it.lit small { color: var(--success); font-weight: 700; }
    .rv-it.none { opacity: .4; }
    .rv-skip { position: absolute; right: clamp(1rem, 3vw, 2.2rem); top: clamp(1rem, 3vw, 2.2rem); z-index: 2; }
    .burst { position: absolute; left: 50%; top: 40%; pointer-events: none; }
    .burst i { position: absolute; width: 9px; height: 9px; border-radius: 50%; background: var(--c); animation: burst 1.1s var(--ease) forwards; }
    @keyframes burst { from { transform: translate(0, 0) scale(1); opacity: 1; } to { transform: translate(var(--x), var(--y)) scale(.2); opacity: 0; } }
    @media (max-width: 900px) { .rv-body { grid-template-columns: 1fr; grid-template-rows: auto minmax(0, 1fr); overflow-y: auto; } .rv-items { max-height: none; overflow: visible; } .rv-top { padding-right: 7rem; } .rv-stage { min-height: 210px; } }

    /* ── Адаптив ── */
    @media (max-width: 900px) { .ed { grid-template-columns: 1fr; } .prio { position: static; } .hero { padding: 1.4rem 1.2rem; } .acts { justify-content: flex-start; } }
    @media (max-width: 640px) {
      .step span { display: none; } .grid { grid-template-columns: 1fr; }
      .rrow summary { grid-template-columns: 30px minmax(0, 1fr) auto; } .rrow summary .rget { grid-column: 2 / -1; }
      .trace { padding-left: 1rem; } .ready-bar { bottom: 8px; }
    }
    @media (prefers-reduced-motion: reduce) { *, *::before, *::after { animation: none !important; transition-duration: 0.01ms !important; } }
  </style>
</head>
<body>

<nav class="navbar" id="main-nav"></nav>
<script src="/js/boot.js"></script>

<main class="container raids">
  <header class="r-head">
    <div>
      <h1 class="r-title">Рейды</h1>
      <p class="r-sub" id="sub">Загружаем…</p>
    </div>
    <div class="r-tools">
      <div class="seg" id="seg-view" role="group" aria-label="Раздел">
        <button data-view="active" aria-pressed="true">Активные<span class="cnt" id="cnt-active"></span></button>
        <button data-view="archive" aria-pressed="false">Архив<span class="cnt" id="cnt-archive"></span></button>
      </div>
      <button class="btn btn-primary" id="btn-new" hidden></button>
    </div>
  </header>

  <div class="chips-wrap" id="chips-wrap">
    <button class="arr l" data-a="chips-prev" aria-label="Назад" hidden></button>
    <div class="chips" id="chips"></div>
    <button class="arr r" data-a="chips-next" aria-label="Вперёд" hidden></button>
  </div>
  <div id="detail"><div class="skeleton-box"></div></div>
</main>

<div class="modal-overlay" id="ov"><div class="modal" id="ov-box"></div></div>
<div class="modal-overlay" id="ask" style="z-index:210"><div class="modal ask">
  <div class="modal-head"><h3 id="ask-t"></h3></div>
  <p id="ask-m"></p>
  <div class="foot"><button class="btn btn-ghost" id="ask-no">Отмена</button><button class="btn btn-primary" id="ask-yes">Да</button></div>
</div></div>

<script type="module">
  import { initNavbar } from "../js/modules/navbar.js";
  import { initAuth, authReady, currentUser, isAdmin, canManageRaids } from "../js/modules/auth.js";
  import {
    getBids, getRaidTries, getTryDrops, createRaid, updateRaid, setParticipants, addRaidDrops, removeRaidDrop,
    saveBid, closeRegistration, commitRoll, revertRoll, setArchived, softDeleteRaid, restoreRaid, hardDeleteRaid,
    raidRef, bidsCol, resultRef,
  } from "../js/modules/raids.js";
  import { rollOrder, distribute, isSlotLocked, ownsItem } from "../js/modules/loot-engine.js";
  import { getBosses } from "../js/modules/bosses.js";
  import { getItems, itemBossIds } from "../js/modules/items.js";
  import { SLOTS } from "../js/constants.js";
  import { collection, getDocs, query, orderBy, doc, onSnapshot } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";
  import { db } from "../js/firebase.js";

  initNavbar();
  await initAuth();
  await authReady;
  if (!currentUser) { location.href = "/pages/login.html"; throw new Error("redirect"); }

  const manage = canManageRaids();   // админ / глава гильдии / модератор
  const admin  = isAdmin();

  // ═══════════════ утилиты ═══════════════
  const $ = (s, r = document) => r.querySelector(s);
  const esc = (v) => String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const P = {
    plus: "M12 5v14M5 12h14", left: "M15 18l-6-6 6-6", right: "M9 18l6-6-6-6", x: "M18 6L6 18M6 6l12 12", up: "M18 15l-6-6-6 6", down: "M6 9l6 6 6-6",
    eyeoff: "M3 3l18 18M10.6 10.6a2 2 0 002.8 2.8M9.9 5.1A9.8 9.8 0 0112 5c5 0 9 4.5 10 7a13 13 0 01-3.2 4.2M6.6 6.6C4.4 8 2.8 10.2 2 12c1 2.5 5 7 10 7 1.5 0 2.9-.4 4.1-1",
    eye: "M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12zM12 15a3 3 0 100-6 3 3 0 000 6z",
    lock: "M5 11h14v10H5zM8 11V7a4 4 0 018 0v4", check: "M20 6L9 17l-5-5",
    dice: "M7 3h10a4 4 0 014 4v10a4 4 0 01-4 4H7a4 4 0 01-4-4V7a4 4 0 014-4z", gem: "M6 3h12l4 6-10 13L2 9zM2 9h20M12 22L8 9l4-6 4 6",
    users: "M17 21v-2a4 4 0 00-4-4H7a4 4 0 00-4 4v2M10 11a4 4 0 100-8 4 4 0 000 8zM21 21v-2a4 4 0 00-3-3.9M16 3.1a4 4 0 010 7.8",
    archive: "M3 4h18v4H3zM5 8v12h14V8M10 12h4", undo: "M3 7v6h6M3.5 13A9 9 0 1112 21",
    trash: "M3 6h18M8 6V4h8v2M6 6l1 14h10l1-14", search: "M11 19a8 8 0 100-16 8 8 0 000 16zM21 21l-4.3-4.3",
    trophy: "M8 21h8M12 17v4M7 4h10v5a5 5 0 01-10 0V4zM7 6H4v1a3 3 0 003 3M17 6h3v1a3 3 0 01-3 3",
    grip: "M9 6h.01M15 6h.01M9 12h.01M15 12h.01M9 18h.01M15 18h.01", pencil: "M12 20h9M16.5 3.5a2.1 2.1 0 013 3L7 19l-4 1 1-4z",
    refresh: "M21 12a9 9 0 11-3-6.7L21 8M21 3v5h-5", play: "M7 4l13 8-13 8z",
  };
  // у кубика точки рисуются заливкой — на маленьком размере он читается как кубик, а не как квадрат
  const X = { dice: ["8.3,8.3", "15.7,8.3", "12,12", "8.3,15.7", "15.7,15.7"].map((c) => `<circle cx="${c.split(",")[0]}" cy="${c.split(",")[1]}" r="1.35" fill="currentColor" stroke="none"/>`).join("") };
  const ic = (n, c = "") => `<svg class="ic ${c}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${P[n]}"/>${X[n] || ""}</svg>`;
  const slotLabel = (s) => SLOTS.find((x) => x.id === s)?.label || s || "—";
  const fmtDate = (s) => s ? new Date(s + "T00:00:00").toLocaleDateString("ru-RU", { day: "numeric", month: "long", year: "numeric" }) : "—";
  const fmtShort = (s) => s ? new Date(s + "T00:00:00").toLocaleDateString("ru-RU", { day: "numeric", month: "short" }) : "—";
  const plural = (n, a, b, c) => { const m = Math.abs(n) % 100, d = m % 10; return `${n} ${m > 10 && m < 20 ? c : d > 1 && d < 5 ? b : d === 1 ? a : c}`; };
  const uid = () => crypto.randomUUID().slice(0, 8);
  const rid = (fn) => { let q = 0; return (...a) => { cancelAnimationFrame(q); q = requestAnimationFrame(() => fn(...a)); }; };

  function toast(msg, type = "success") {
    const t = document.createElement("div");
    t.className = `toast ${type}`; t.textContent = msg;
    document.body.appendChild(t);
    setTimeout(() => t.remove(), 3200);
  }

  // Модалка-форма и подтверждение
  const ov = $("#ov"), ovBox = $("#ov-box"), askEl = $("#ask");
  const openSheet = (html, cls = "") => { ovBox.className = "modal " + cls; ovBox.innerHTML = html; ov.classList.add("open"); };
  const closeSheet = () => { ov.classList.remove("open"); };
  ov.addEventListener("pointerdown", (e) => { if (e.target === ov) closeSheet(); });
  let askDone = null;
  const ask = (title, text, yes = "Подтвердить", danger = false) => new Promise((res) => {
    $("#ask-t").textContent = title; $("#ask-m").textContent = text;
    const y = $("#ask-yes"); y.textContent = yes; y.className = "btn " + (danger ? "btn-danger" : "btn-primary");
    askDone = res; askEl.classList.add("open");
  });
  const endAsk = (v) => { askEl.classList.remove("open"); askDone?.(v); askDone = null; };
  $("#ask-yes").onclick = () => endAsk(true);
  $("#ask-no").onclick = () => endAsk(false);
  askEl.addEventListener("pointerdown", (e) => { if (e.target === askEl) endAsk(false); });
  document.addEventListener("keydown", (e) => { if (e.key !== "Escape") return; askEl.classList.contains("open") ? endAsk(false) : RV ? stopReveal(true) : closeSheet(); });

  // ═══════════════ состояние ═══════════════
  let dragId = null;
  const S = {
    raids: [], chars: [], items: new Map(), bosses: [],
    view: "active", showDeleted: false,
    raid: null, bids: {}, drafts: {}, result: null, legacy: null,
    tab: "", editChar: null, justRolled: false, saving: "", busy: false, ready: false, painted: null, paneKey: "", lastPhase: {}, flash: "",
  };
  let unsubs = [];

  const isApproved = (c) => c.status === "approved" || c.approved === true;
  const charById = (id) => S.chars.find((c) => c.id === id);
  const isLegacy = (r) => r.version !== 2;
  const isArchived = (r) => isLegacy(r) || !!r.archived;
  const myChars = () => S.chars.filter((c) => c.user_id === currentUser.uid);
  const participants = () => (S.raid?.participant_ids || []).map(charById).filter(Boolean);
  const myParticipants = () => participants().filter((c) => c.user_id === currentUser.uid);
  const dropsOf = () => S.raid?.drops || [];
  const dropMap = () => new Map(dropsOf().map((d) => [d.id, d]));
  const itemImg = (itemId) => S.items.get(itemId)?.image || "";

  async function loadChars() {
    const snap = await getDocs(query(collection(db, "characters"), orderBy("name")));
    S.chars = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
    S.charsAt = Date.now();
  }

  const NOTICE = { added: "В рейд добавили предметы — проверьте заявку и снова нажмите «Готово»", removed: "Из вашей заявки убрали предмет — проверьте приоритеты и подтвердите заявку заново" };

  // ═══════════════ заявка (черновик с автосохранением) ═══════════════
  function draft(cid) {
    if (!S.drafts[cid]) {
      const b = S.bids[cid] || {};
      S.drafts[cid] = { priorities: [...(b.priorities || [])], hidden: [...(b.hidden || [])], ready: !!b.ready, dirty: false, timer: 0 };
    }
    return S.drafts[cid];
  }
  // Возвращает true, только если изменилось то, что видно на экране: эхо собственной записи (тот же порядок,
  // та же готовность) не перерисовывает страницу — иначе она сбивала бы перетаскивание.
  function applyBid(cid, data) {
    const was = S.bids[cid];
    S.bids[cid] = data || {};
    // админ изменил список предметов: игрок должен подтвердить заявку заново
    if (!manage && was?.ready && data && !data.ready && data.notice) toast(NOTICE[data.notice], "error");
    const d = S.drafts[cid];
    const same = (a, b) => JSON.stringify(a || []) === JSON.stringify(b || []);
    let changed = !!was?.ready !== !!data?.ready || (was?.priorities || []).length !== (data?.priorities || []).length || (was?.notice || null) !== (data?.notice || null);
    if (d && !d.dirty) {
      if (!same(d.priorities, data?.priorities) || !same(d.hidden, data?.hidden) || d.ready !== !!data?.ready) changed = true;
      d.priorities = [...(data?.priorities || [])]; d.hidden = [...(data?.hidden || [])]; d.ready = !!data?.ready;
    }
    return changed || !was;
  }

  async function flush(cid) {
    const d = S.drafts[cid]; if (!d || !S.raid) return;
    clearTimeout(d.timer);
    const ver = d.ver;
    try {
      S.saving = "saving"; paintSave();
      await saveBid(S.raid.id, cid, { priorities: d.priorities, hidden: d.hidden, ready: d.ready }, { byAdmin: charById(cid)?.user_id !== currentUser.uid });
      if (d.ver === ver) d.dirty = false;
      S.saving = "saved"; paintSave();
    } catch (e) {
      S.saving = "error"; paintSave();
      toast(e.code === "permission-denied" ? "Нет прав на запись заявки (проверьте правила Firestore)" : "Не удалось сохранить: " + e.message, "error");
    }
  }
  // каждое действие сохраняется сразу: если админ закроет регистрацию, выбранное уже в базе
  function mutate(cid, fn, { flash = "" } = {}) {
    const d = draft(cid); fn(d); d.dirty = true; d.ver = (d.ver || 0) + 1;
    flush(cid);
    S.flash = flash;
    paintPane(false);
  }
  function lockReason(ch, drop) {
    if (ownsItem(ch.won_items, drop.item_id)) return "Этот предмет уже получен ранее";
    if (!isSlotLocked(ch.won_items, drop.item_slot)) return "";
    return drop.item_slot === "weapon" ? "Уже получено 2 оружия" : drop.item_slot === "ring" ? "Уже получено 2 кольца" : `Слот «${slotLabel(drop.item_slot)}» уже занят`;
  }

  // ═══════════════ подписки ═══════════════
  // Список рейдов — один живой запрос: новые рейды, фазы и предметы обновляются у всех без перезагрузки.
  function teardown() { unsubs.forEach((u) => u()); unsubs = []; Object.values(S.drafts).forEach((d) => clearTimeout(d.timer)); S.bids = {}; S.drafts = {}; S.result = null; S.legacy = null; }

  const visibleRaids = () => S.raids.filter((r) => S.view === "archive"
    ? (r.deleted ? admin && S.showDeleted : isArchived(r))
    : !r.deleted && !isArchived(r));

  function selectRaid(id) {
    teardown();
    S.raid = S.raids.find((r) => r.id === id) || null;
    S.tab = ""; S.editChar = null; S.painted = null;
    if (Date.now() - (S.charsAt || 0) > 60000) loadChars().then(paintAll).catch(() => {});   // свежие блокировки слотов (не чаще раза в минуту — экономим чтения)
    if (S.raid) S.lastPhase[S.raid.id] = S.raid.phase;
    if (S.raid && isLegacy(S.raid)) loadLegacy(S.raid);
    else if (S.raid) {
      const rid_ = S.raid.id;
      unsubs.push(onSnapshot(resultRef(rid_), (snap) => { S.result = snap.exists() ? snap.data() : null; paintAll(); }));
      // Админ видит все заявки, игрок — только свои (чужие приоритеты скрыты до итогов)
      if (manage) unsubs.push(onSnapshot(bidsCol(rid_), (snap) => { let ch = false; snap.docChanges().forEach((c) => { ch = applyBid(c.doc.id, c.type === "removed" ? null : c.doc.data()) || ch; }); if (ch) paintAll(); }));
      else (S.raid.participant_ids || []).filter((cid) => charById(cid)?.user_id === currentUser.uid).forEach((cid) =>
        unsubs.push(onSnapshot(doc(bidsCol(rid_), cid), (snap) => { if (applyBid(cid, snap.exists() ? snap.data() : null)) paintAll(); })));
      S.tab = defaultTab();
    }
    paintAll();
  }
  const pickDefault = () => selectRaid(visibleRaids()[0]?.id);

  async function onRaidsSnapshot(snap) {
    S.raids = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
    if (!S.ready) { S.ready = true; pickDefault(); return; }
    if (S.raid) {
      const cur = S.raids.find((r) => r.id === S.raid.id);
      if (!cur || !visibleRaids().some((r) => r.id === cur.id)) { pickDefault(); return; }   // рейд ушёл в архив/удалён
      const prev = S.lastPhase[cur.id]; S.lastPhase[cur.id] = cur.phase;
      S.raid = cur;
      if (prev && prev !== cur.phase) {
        if (cur.phase !== "done") stopReveal();               // админ перезапустил ролл
        await loadChars();                                    // won_items могли измениться
        if (cur.phase === "done") { S.justRolled = true; S.tab = "results"; }
        else if (S.tab === "results") S.tab = defaultTab();
      }
      if (!S.tab) S.tab = defaultTab();
    }
    paintAll();
  }

  async function loadLegacy(raid) {
    const tries = await getRaidTries(raid.id).catch(() => []);
    const drops = await Promise.all(tries.map((t) => getTryDrops(raid.id, t.id).catch(() => [])));
    if (S.raid?.id !== raid.id) return;
    S.legacy = tries.map((t, i) => ({ ...t, drops: drops[i] }));
    paintAll();
  }

  function defaultTab() {
    if (!S.raid) return "";
    if (S.raid.phase === "done") return "results";
    return myParticipants().length || manage ? "bid" : "people";
  }

  // ═══════════════ рендер ═══════════════
  const byName = (a, b) => (a.name || "").localeCompare(b.name || "", "ru");
  const saveText = () => ({ saving: "сохраняем…", saved: "сохранено", error: "ошибка сохранения" }[S.saving] || "изменения сохраняются сами");
  const paintSave = () => { const e = $("#savest"); if (e) e.textContent = saveText(); };
  const btn = (a, icon, label, kind = "ghost", extra = "") => `<button class="btn btn-sm btn-${kind}" data-a="${a}" ${extra}>${ic(icon)} ${label}</button>`;
  const PH = { registration: ["acc", "Идёт регистрация"], locked: ["wait", "Регистрация закрыта"], done: ["ok", "Лут распределён"] };

  const paintAll = rid(doPaintAll);
  function doPaintAll() {
    const act = S.raids.filter((r) => !r.deleted && !isArchived(r));
    const arc = S.raids.filter((r) => !r.deleted && isArchived(r));
    $("#cnt-active").textContent = act.length || "";
    $("#cnt-archive").textContent = arc.length || "";
    $("#sub").textContent = S.view === "archive" ? "Прошлые рейды и их результаты" : "Приоритеты → ролл → распределение. Один предмет на игрока за рейд.";
    document.querySelectorAll("#seg-view button").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.view === S.view)));
    const nb = $("#btn-new"); nb.hidden = !manage; nb.innerHTML = `${ic("plus")} Новый рейд`;
    paintChips();
    paintDetail();
  }

  function updateArrows() {
    const c = $("#chips"), w = $("#chips-wrap"); if (!c || !w) return;
    const l = c.scrollLeft > 10, r = c.scrollLeft + c.clientWidth < c.scrollWidth - 10;
    w.classList.toggle("can-l", l); w.classList.toggle("can-r", r);
    w.querySelector(".arr.l").hidden = !l; w.querySelector(".arr.r").hidden = !r;
  }
  function paintChips() {
    const list = visibleRaids();
    const del = admin && S.view === "archive" ? `<button class="chip tile" data-a="toggle-deleted" aria-pressed="${S.showDeleted}"><b>${S.showDeleted ? "Скрыть удалённые" : "Показать удалённые"}</b><small>только для админа</small></button>` : "";
    $("#chips").innerHTML = list.map((r) => {
      const [k, label] = isLegacy(r) ? ["", "Старый формат"] : r.archived ? ["", "Архив"] : PH[r.phase] || PH.registration;
      return `<button class="chip tile ${r.deleted ? "del" : ""}" data-raid="${r.id}" aria-pressed="${S.raid?.id === r.id}"><b>${fmtShort(r.date)}</b><small><span class="pill ${k}">${label}</span>${isLegacy(r) ? "" : plural(r.drop_count || 0, "предмет", "предмета", "предметов")}</small></button>`;
    }).join("") + del;
    requestAnimationFrame(() => {
      const cur = $('.chip[aria-pressed="true"][data-raid]'), c = $("#chips");
      if (cur && S.scrollChip !== S.raid?.id) { S.scrollChip = S.raid?.id; c.scrollTo({ left: Math.max(0, cur.offsetLeft - (c.clientWidth - cur.offsetWidth) / 2), behavior: "smooth" }); }
      updateArrows();
    });
  }

  function heroHTML() {
    const r = S.raid, legacy = isLegacy(r), ph = r.phase;
    const ps = legacy ? [] : participants();
    const readyN = ps.filter((c) => S.bids[c.id]?.ready).length;
    const mine = myParticipants();
    const pills = [];
    if (legacy) pills.push(`<span class="pill">Рейд старого формата</span>`);
    else {
      const [k, l] = PH[ph] || PH.registration;
      pills.push(`<span class="pill ${k}">${l}</span>`, `<span class="pill">${ic("gem")} ${plural(r.drop_count || dropsOf().length, "предмет", "предмета", "предметов")}</span>`, `<span class="pill">${ic("users")} ${plural(ps.length, "участник", "участника", "участников")}</span>`);
      if (manage && ph !== "done") pills.push(`<span class="pill ${readyN === ps.length && ps.length ? "ok" : "wait"}">${ph === "locked" ? "В ролле" : "Готовы"} ${readyN} из ${ps.length}</span>`);
      else if (mine.length && ph === "registration") { const ok = mine.every((c) => draft(c.id).ready); pills.push(`<span class="pill ${ok ? "ok" : "wait"}">${ok ? "Вы готовы" : "Вы не подтвердили заявку"}</span>`); }
    }
    if (r.archived && !legacy) pills.push(`<span class="pill">В архиве</span>`);
    if (r.deleted) pills.push(`<span class="pill bad">Удалён</span>`);

    const A = [];
    if (r.deleted && admin) A.push(btn("restore", "undo", "Восстановить"), btn("hard-delete", "trash", "Удалить навсегда", "danger"));
    else if (manage && !legacy) {
      if (!r.archived) {
        if (ph === "registration") A.push(btn("people-edit", "users", "Участники"), btn("add-drop", "plus", "Предмет"), btn("close-reg", "lock", "Закрыть регистрацию", "primary"));
        if (ph === "locked") A.push(btn("reopen", "pencil", "Открыть редактирование"), btn("roll", "dice", "Запустить ролл", "primary"));
        if (ph === "done") A.push(btn("reopen", "pencil", "Открыть редактирование"), btn("reroll", "refresh", "Перезапустить ролл"));
      }
      A.push(r.archived ? btn("unarchive", "undo", "Из архива") : btn("archive", "archive", "В архив"));
      if (admin) A.push(btn("delete", "trash", "Удалить", "danger"));
    } else if (admin && legacy) A.push(btn("delete", "trash", "Удалить", "danger"));

    const idx = { registration: 0, locked: 1, done: 3 }[ph] ?? 0;
    const steps = legacy ? "" : `<div class="steps" aria-label="Этапы рейда">${["Заявки", "Ролл", "Итоги"].map((l, i) =>
      `${i ? `<div class="bar" style="--p:${i <= idx ? 1 : 0}"></div>` : ""}<div class="step ${i < idx ? "done" : i === idx ? "now" : ""}"><i>${i < idx ? ic("check") : i + 1}</i><span>${l}</span></div>`).join("")}</div>`;

    return `<div class="hero-top"><div><h2>${fmtDate(r.date)}</h2>${r.notes ? `<p class="note">${esc(r.notes)}</p>` : ""}<div class="meta">${pills.join("")}</div></div><div class="acts">${A.join("")}</div></div>${steps}`;
  }

  function tabsHTML() {
    const r = S.raid, tabs = [];
    const canBid = manage || myParticipants().length;
    if (r.phase === "done") tabs.push(["results", "Итоги"]);
    if (canBid) tabs.push(["bid", manage ? "Заявки" : "Моя заявка"]);
    tabs.push(["people", "Участники"], ["items", "Предметы"]);
    if (!tabs.some((t) => t[0] === S.tab)) S.tab = tabs[0][0];
    return `<div class="seg tabs" role="group" aria-label="Разделы рейда">${tabs.map(([k, l]) => `<button data-tab="${k}" aria-pressed="${S.tab === k}">${l}</button>`).join("")}</div>`;
  }

  function paintDetail() {
    const el = $("#detail"), r = S.raid;
    if (!r) {
      S.painted = null;
      el.innerHTML = S.view === "archive"
        ? `<div class="empty tile">${ic("archive")}<b>Архив пуст</b><span>Сюда попадают завершённые рейды.</span></div>`
        : `<div class="empty tile">${ic("dice")}<b>Активных рейдов нет</b><span>${manage ? "Создайте сессию: выберите участников и добавьте выпавшие предметы." : "Администратор ещё не создал новый рейд."}</span>${manage ? `<button class="btn btn-primary" data-a="new">${ic("plus")} Новый рейд</button>` : ""}</div>`;
      return;
    }
    if (S.painted !== r.id) {
      S.painted = r.id; S.paneKey = "";
      el.innerHTML = `<section class="hero glass"><div id="hero-in"></div></section><div id="tabs-in"></div><div class="pane" id="pane"></div>`;
    }
    $("#hero-in").innerHTML = heroHTML();
    if (isLegacy(r)) { $("#tabs-in").innerHTML = ""; $("#pane").innerHTML = legacyHTML(); return; }
    $("#tabs-in").innerHTML = tabsHTML();
    paintPane();
  }

  function paintPane() {
    const pane = $("#pane"); if (!pane || !S.raid || isLegacy(S.raid)) return;
    if (dragId) { S.deferPaint = true; return; }          // не ломаем перетаскивание перерисовкой
    const key = S.raid.id + ":" + S.tab, fresh = S.paneKey !== key; S.paneKey = key;
    const y = scrollY;
    pane.innerHTML = { bid: bidHTML, people: peopleHTML, items: itemsHTML, results: resultsHTML }[S.tab]?.() || "";
    pane.classList.toggle("fresh", fresh);
    if (fresh) setTimeout(() => pane.classList.remove("fresh"), 1100); else scrollTo(scrollX, y);
    if (S.flash) { pane.querySelector(`.prio [data-id="${S.flash}"]`)?.classList.add("moved"); S.flash = ""; }
    if (S.justRolled && S.tab === "results" && S.result) { S.justRolled = false; playReveal(S.result); }
  }
  const paintPaneSoon = rid(paintPane);

  // подложка предмета с цветом качества и бейджем II / III (классы q-* берутся с ближайшего родителя)
  const badge = (q) => (q === "epic_ii" ? `<span class="qb">II</span>` : q === "epic_iii" ? `<span class="qb">III</span>` : "");
  const plate = (itemId, quality) => { const im = itemImg(itemId); return `<span class="pw"><span class="qi ${im ? "" : "noimg"}">${im ? `<img src="${esc(im)}" alt="" loading="lazy" decoding="async" />` : ""}<i class="in"></i></span>${badge(quality)}</span>`; };

  // карточка предмета (общая для всех списков)
  function itemCard(x, { acts = "", cls = "", i = 0, extra = "", drag = false, lead = "" } = {}) {
    return `<div class="it q-${esc(x.item_quality || "epic")} ${cls}" style="--i:${i}" data-id="${esc(x.id)}" ${drag ? 'draggable="true"' : ""}>${lead}
      ${plate(x.item_id, x.item_quality)}
      <div class="it-main"><div class="it-name" title="${esc(x.item_name)}">${esc(x.item_name)}</div>
        <div class="it-sub"><span>${esc(slotLabel(x.item_slot))}</span>${x.property ? `<span class="prop">${esc(x.property)}</span>` : ""}${extra}</div>${x.boss_name ? `<div class="it-boss">${esc(x.boss_name)}</div>` : ""}</div>
      ${acts ? `<div class="acts">${acts}</div>` : ""}</div>`;
  }
  const ib = (a, icon, title, cls = "", dis = false) => `<button class="ibtn ${cls}" data-a="${a}" title="${title}" aria-label="${title}" ${dis ? "disabled" : ""}>${ic(icon)}</button>`;

  // ── Заявка ──
  function bidHTML() {
    const r = S.raid, ph = r.phase;
    const list = (manage ? participants() : myParticipants()).sort(byName);
    if (!list.length) return `<div class="empty tile">${ic("users")}<b>Вас нет в списке участников этого рейда</b><span>Список участников формирует администратор при создании рейда.</span></div>`;
    if (!list.some((c) => c.id === S.editChar)) S.editChar = (list.find((c) => c.user_id === currentUser.uid) || list[0]).id;
    const ch = charById(S.editChar), d = draft(ch.id), proxy = ch.user_id !== currentUser.uid;
    const editable = ph === "registration" && !d.ready && !r.archived;
    const dm = dropMap(), why = (x) => lockReason(ch, x);

    const prio = d.priorities.map((id) => dm.get(id)).filter((x) => x && !why(x));
    const inP = new Set(prio.map((x) => x.id)), hid = new Set(d.hidden);
    const rest = dropsOf().filter((x) => !inP.has(x.id));
    const lockedL = rest.filter(why), avail = rest.filter((x) => !why(x) && !hid.has(x.id)), hidL = rest.filter((x) => !why(x) && hid.has(x.id));

    const who = list.length > 1 || manage ? `<div class="who"><label for="who">${manage ? "Заявка участника" : "Персонаж"}</label><select id="who" data-sel="char">${list.map((c) => `<option value="${c.id}" ${c.id === ch.id ? "selected" : ""}>${esc(c.name)}${manage && S.bids[c.id]?.ready ? " ✓" : ""}</option>`).join("")}</select></div>` : "";
    const note = S.bids[ch.id]?.notice && !d.ready && ph === "registration" ? `<div class="banner">${ic("refresh")} ${esc(NOTICE[S.bids[ch.id].notice] || "")}</div>` : "";
    const banner = note + (proxy ? `<div class="banner">${ic("pencil")} Вы редактируете заявку игрока ${esc(ch.name)} от имени администратора</div>` : "");

    const pool = avail.map((x, i) => itemCard(x, { i, acts: editable ? ib("add", "plus", "В заявку", "add") + ib("hide", "eyeoff", "Скрыть — не нужен") : "" })).join("");
    const hiddenBlock = hidL.length ? `<details class="more"><summary>Скрытые · ${hidL.length}</summary><div class="stack">${hidL.map((x) => itemCard(x, { cls: "off", acts: editable ? ib("unhide", "eye", "Вернуть") : "" })).join("")}</div></details>` : "";
    const lockedBlock = lockedL.length ? `<div class="more locked-box"><div class="locked-h">${ic("lock")} Недоступны для вас · ${lockedL.length}</div><div class="stack">${lockedL.map((x) => itemCard(x, { cls: "lockd", extra: `<span class="why">${ic("lock")} ${why(x)}</span>` })).join("")}</div></div>` : "";

    const prioRows = prio.map((x, i) => itemCard(x, {
      i, drag: editable, lead: `${editable ? `<span class="grip" aria-hidden="true">${ic("grip")}</span>` : ""}<span class="num">${i + 1}</span>`,
      acts: editable ? ib("up", "up", "Выше", "", i === 0) + ib("down", "down", "Ниже", "", i === prio.length - 1) + ib("rm", "x", "Убрать из заявки", "danger") : "",
    })).join("");

    let bar = "";
    if (ph === "registration" && !r.archived) {
      bar = `<div class="ready-bar glass ${d.ready ? "is-ready" : ""}"><div class="st"><b>${d.ready ? "Заявка зафиксирована" : "Заявка не подтверждена"}</b><small>${plural(prio.length, "предмет", "предмета", "предметов")} в заявке · <span id="savest">${saveText()}</span></small></div>
        ${d.ready ? btn("unready", "undo", "Отменить готовность") : `<button class="btn btn-primary" data-a="ready" ${prio.length ? "" : "disabled"}>${ic("check")} Готово</button>`}</div>`;
    } else if (ph === "locked") {
      bar = `<div class="ready-bar glass ${d.ready ? "is-ready" : ""}"><div class="st"><b>Регистрация закрыта</b><small>${d.ready ? "Заявка принята — ждём запуска ролла" : "Приоритеты не выставлены — вы исключены из распределения"}</small></div></div>`;
    }

    return `${who}${banner}<div class="ed">
      <section class="tile"><div class="col-h"><h3>Предметы рейда</h3><small>${avail.length} доступно</small></div>
        <div class="stack">${pool || `<div class="empty">${dropsOf().length ? "Все предметы уже в заявке, скрыты или недоступны" : "Предметов пока нет"}</div>`}</div>${hiddenBlock}${lockedBlock}</section>
      <section class="tile prio"><div class="col-h"><h3>${proxy ? "Приоритеты: " + esc(ch.name) : "Мои приоритеты"}</h3><small>№1 — самый желанный</small></div>
        <div class="stack" data-prio="${ch.id}">${prioRows || `<div class="empty">${editable ? "Добавьте предметы из списка слева" : "Заявка пуста"}</div>`}</div></section>
    </div>${bar}`;
  }

  // ── Участники ──
  function peopleHTML() {
    const r = S.raid, ps = participants().sort(byName), ph = r.phase;
    const R = S.result, pl = new Map((R?.players || []).map((p) => [p.id, p]));
    const readyN = ps.filter((c) => S.bids[c.id]?.ready).length;
    const head = manage && ph !== "done"
      ? `<div class="col-h"><h3>Готовы ${readyN} из ${ps.length}</h3><small>${ph === "registration" ? "При закрытии регистрации заявки с приоритетами подтвердятся сами, без приоритетов — исключаются" : "Регистрация закрыта"}</small></div><div class="progress" style="--w:${ps.length ? Math.round(readyN / ps.length * 100) : 0}%"><i></i></div>` : "";
    if (!ps.length) return `${head}<div class="empty tile">${ic("users")}<b>Список участников пуст</b></div>`;
    const myIds = new Set(myParticipants().map((c) => c.id));
    const rows = ps.map((c, i) => {
      let st = "";
      if (ph === "done") { const p = pl.get(c.id); st = p ? `<span class="pill ${p.won_drop_id ? "ok" : ""}">#${p.place} · ролл ${p.roll}</span>` : `<span class="pill">Не был готов</span>`; }
      else if (manage) { const b = S.bids[c.id], n = (b?.priorities || []).length; st = b?.ready ? `<span class="pill ok">Готов · ${n}</span>` : n ? `<span class="pill wait">Не подтвердил · ${n}</span>` : `<span class="pill">Не начал</span>`; }
      const act = manage && ph === "registration" && !r.archived ? ib("edit-bid", "pencil", "Открыть заявку").replace("<button", `<button data-id="${c.id}"`) : "";
      return `<div class="it ${myIds.has(c.id) ? "me" : ""}" style="--i:${i}"><div class="av">${esc((c.name || "?")[0].toUpperCase())}</div><div class="it-main"><div class="it-name" title="${esc(c.name)}">${esc(c.name)}${myIds.has(c.id) ? " · вы" : ""}</div>${st ? `<div class="it-sub">${st}</div>` : ""}</div>${act ? `<div class="acts">${act}</div>` : ""}</div>`;
    }).join("");
    return `${head}<div class="grid">${rows}</div>`;
  }

  // ── Предметы ──
  function itemsHTML() {
    const r = S.raid, ds = r.phase === "done" && S.result ? S.result.drops : dropsOf();
    const R = S.result, won = new Map((R?.assignments || []).map((a) => [a.drop_id, a.player_id])), pl = new Map((R?.players || []).map((p) => [p.id, p]));
    const editable = manage && r.phase === "registration" && !r.archived;
    if (!ds.length) return `<div class="empty tile">${ic("dice")}<b>Предметов пока нет</b><span>${editable ? "Добавьте выпавшие предметы кнопкой «Предмет»." : "Администратор добавит выпавшие предметы."}</span></div>`;
    return `<div class="grid">${ds.map((x, i) => {
      let extra = "";
      if (R) { const w = pl.get(won.get(x.id)); extra = w ? `<span class="win">${ic("trophy")} ${esc(w.name)}</span>` : `<span class="win none">не распределён</span>`; }
      return itemCard(x, { i, extra, acts: editable ? ib("rm-drop", "trash", "Убрать предмет", "danger") : "" });
    }).join("")}</div>`;
  }

  // ── Итоги ──
  function resultsHTML() {
    const R = S.result;
    if (!R) return `<div class="skeleton-box"></div>`;
    const dm = new Map((R.drops || []).map((d) => [d.id, d]));
    const pl = new Map(R.players.map((p) => [p.id, p]));
    const won = new Map(R.assignments.map((a) => [a.drop_id, a.player_id]));
    const mine = new Set(myParticipants().map((c) => c.id));
    const empty = R.players.filter((p) => !p.won_drop_id).length;
    const OUT = { won: "Получил", owned: "Предмет уже получен ранее", locked: "Слот уже заблокирован", annulled: "Аннулирована — предмет уже получен" };

    const rows = [...R.players].sort((a, b) => a.place - b.place).map((p, i) => {
      const got = dm.get(p.won_drop_id);
      const tr = (p.trace || []).map((t, n) => {
        const x = dm.get(t.drop_id);
        const lbl = t.outcome === "taken" ? `Забрал(а) ${esc(pl.get(t.by)?.name || "другой игрок")}` : OUT[t.outcome] || "";
        return `<li><b>№${n + 1}</b><span>${esc(x?.item_name || "Предмет")}</span><span class="o ${t.outcome}">${lbl}</span></li>`;
      }).join("");
      return `<details class="rrow ${mine.has(p.id) ? "me" : ""}" style="--i:${i}"><summary>
        <span class="place">${p.place}</span><span class="rname">${esc(p.name)}${mine.has(p.id) ? " · вы" : ""}</span>
        <span><span class="rollnum" data-v="${p.roll}">${p.roll}</span>${p.tb?.length ? `<span class="tb" title="Тай-брейк между равными">тай-брейк ${p.tb.join(" → ")}</span>` : ""}</span>
        <span class="rget q-${esc(got?.item_quality || "epic")}">${got ? `${plate(got.item_id, got.item_quality)}<span class="nm">${esc(got.item_name)}</span>` : `<span class="win none">ничего не получил</span>`}</span></summary>
        <ul class="trace">${tr || `<li>Заявка была пустой</li>`}</ul></details>`;
    }).join("");

    const grid = R.drops.map((x, i) => {
      const w = pl.get(won.get(x.id));
      return itemCard(x, { i, cls: w && mine.has(w.id) ? "me winner-card" : "", extra: w ? `<span class="win">${ic("trophy")} ${esc(w.name)} · ${w.roll}</span>` : `<span class="win none">не распределён</span>` });
    }).join("");

    const out = R.excluded?.length ? `<p class="text-muted" style="margin-top:1rem;font-size:.88rem">Не были готовы и исключены: ${R.excluded.map((c) => esc(c.name)).join(", ")}</p>` : "";
    return `<div class="sumrow">
        <div class="sum tile rise"><b>${R.assignments.length}<small style="font-size:1rem;color:var(--text-muted)"> / ${R.drops.length}</small></b><span>предметов распределено</span></div>
        <div class="sum tile rise" style="--i:1"><b>${R.players.length}</b><span>участников ролла</span></div>
        <div class="sum tile rise" style="--i:2"><b>${empty}</b><span>без предмета</span></div></div>
      <div class="ed"><section class="tile"><div class="col-h"><h3>Предметы</h3></div><div class="stack">${grid}</div></section>
      <section class="tile"><div class="col-h"><h3>Порядок ролла</h3><small>нажмите на строку — приоритеты игрока</small></div><div class="rank">${rows}</div>${out}</section></div>`;
  }

  // ── Шоу ролла ──
  // Запускается у каждого, кто в момент ролла открыт на странице рейда. Результат уже записан и неизменен,
  // поэтому показ — только визуализация: места раскрываются от последнего к первому, затем идёт раздача предметов.
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  let RV = null;
  function stopReveal(toResults = false) {
    if (!RV) return;
    RV.stop = true; RV.anims?.forEach((a) => a.cancel()); RV.el?.remove(); RV = null;
    if (toResults && S.raid?.phase === "done") { S.tab = "results"; paintDetail(); scrollTo({ top: 0 }); }
  }

  async function playReveal(R) {
    if (reduceMotion || RV || !R?.players?.length) return;
    const k = window.__RV_SPEED || 1, wait = (ms) => sleep(ms / k);
    const me = (RV = { stop: false }), live = () => RV === me && !me.stop;
    const byPlace = [...R.players].sort((a, b) => a.place - b.place), n = byPlace.length;
    const neutral = [...R.players].sort((a, b) => a.name.localeCompare(b.name, "ru"));   // порядок, не выдающий итог
    const dm = new Map(R.drops.map((d) => [d.id, d]));
    const mine = new Set(myParticipants().map((c) => c.id)), myP = byPlace.find((p) => mine.has(p.id));
    const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
    const giveMs = clamp(40000 / n, 3200, 5200);
    const V0 = 38;                                            // стартовая скорость прокрутки, чисел в секунду (средняя)

    // Панель предметов: у участника сверху его приоритеты по порядку («что ещё в игре»), ниже — всё остальное, что тоже разыгрывается
    const dropById = new Map(R.drops.map((d) => [d.id, d]));
    const prioIds = myP ? (myP.priorities || []).filter((id) => dropById.has(id)) : [];
    const inPrio = new Set(prioIds);
    const tile = (d, n) => `<div class="rv-it q-${esc(d.item_quality || "epic")} ${n ? "want" : ""}" data-id="${d.id}">${n ? `<span class="rv-n">${n}</span>` : ""}${plate(d.item_id, d.item_quality)}<div><b>${esc(d.item_name)}</b><small>${esc(slotLabel(d.item_slot))}${n ? " · в игре" : ""}</small></div></div>`;
    function itemsPanel() {
      if (!myP) return `<h4>Предметы</h4>${R.drops.map((d) => tile(d)).join("")}`;
      const rest = R.drops.filter((d) => !inPrio.has(d.id));
      return `<h4>Ваши приоритеты</h4>${prioIds.map((id, i) => tile(dropById.get(id), i + 1)).join("") || `<div class="rv-none">В вашей заявке нет предметов</div>`}${rest.length ? `<h4 class="rv-sep">Остальные предметы · тоже разыгрываются</h4>${rest.map((d) => tile(d)).join("")}` : ""}`;
    }

    const el = document.createElement("div");
    el.className = "rv"; el.setAttribute("role", "dialog"); el.setAttribute("aria-label", "Ролл");
    el.innerHTML = `<button class="btn btn-ghost btn-sm rv-skip" data-a="rv-skip" id="rv-close">Пропустить</button>
      <div class="rv-top"><div class="rv-k" id="rv-k">Ролл</div><div class="rv-bar"><i id="rv-p"></i></div></div>
      <div class="rv-body"><div class="rv-main">
        <div class="rv-stage glass" aria-live="polite"><div class="rv-label" id="rv-label"></div><div class="rv-dice" id="rv-dice" hidden>${ic("dice")}</div><div class="rv-num" id="rv-num">3</div><div class="rv-name" id="rv-name">Ролл начинается</div><div class="rv-sub" id="rv-sub"></div><div class="rv-prize" id="rv-prize"></div></div>
        <div class="rv-list" id="rv-list">${neutral.map((p) => `<div class="rv-row ${mine.has(p.id) ? "me" : ""}" data-id="${p.id}"><span class="place">·</span><span class="rname">${esc(p.name)}</span><span class="rroll"><b class="rn">··</b><i class="rtb" hidden></i></span><span class="rgot"></span></div>`).join("")}</div></div>
        <aside class="rv-items">${itemsPanel()}</aside></div>`;
    document.body.appendChild(el); me.el = el;
    requestAnimationFrame(() => el.classList.add("in"));

    const q = (sel) => el.querySelector(sel), num = q("#rv-num"), nameEl = q("#rv-name"), sub = q("#rv-sub"), prize = q("#rv-prize"), stage = q(".rv-stage"), list = q("#rv-list"), dice = q("#rv-dice"), label = q("#rv-label");
    const bar = (f) => q("#rv-p")?.style.setProperty("--w", Math.round(f * 100) + "%");
    const row = (id) => q(`.rv-row[data-id="${id}"]`);
    const settle = (node) => { node.classList.remove("settle"); void node.offsetWidth; node.classList.add("settle"); };
    // прокрутка только внутри списка: scrollIntoView мог сдвигать сам оверлей и «ломать» границы
    const focusRow = (r) => {
      el.querySelectorAll(".rv-row.cur").forEach((x) => x.classList.remove("cur")); r.classList.add("cur");
      list.scrollTo({ top: Math.max(0, r.offsetTop - (list.clientHeight - r.offsetHeight) / 2), behavior: "smooth" });
    };
    const burst = () => {
      const b = document.createElement("div"); b.className = "burst";
      b.innerHTML = Array.from({ length: 18 }, (_, i) => { const a = (i / 18) * Math.PI * 2, r = 90 + Math.random() * 90; return `<i style="--x:${Math.cos(a) * r}px;--y:${Math.sin(a) * r}px;--c:${["var(--accent)", "#f59e0b", "var(--bar-b)"][i % 3]}"></i>`; }).join("");
      stage.appendChild(b); setTimeout(() => b.remove(), 1200);
    };

    // «Барабан»: число — вертикальная лента случайных значений, которая едет на GPU (transform) без перерисовки текста.
    // Лента стартует со средней скоростью, плавно замедляется, чуть «проскакивает» нужное значение и мягко возвращается на него.
    // Размытие — только у крупного числа и затухает вместе со скоростью.
    const spinMany = (items) => Promise.all(items.map((it) => new Promise((resolve) => {
      if (!live()) return resolve();
      const ms = it.ms / k, N = Math.max(12, Math.round((V0 * (it.ms / 1000)) / 3.5));
      const vals = Array.from({ length: N }, () => 1 + Math.floor(Math.random() * 100));
      it.node.innerHTML = `<span class="reel"><span class="strip">${[...vals, it.final, 1 + Math.floor(Math.random() * 100)].map((v) => `<i>${v}</i>`).join("")}</span></span>`;
      const reel = it.node.firstChild, strip = reel.firstChild;
      const at = (n) => `translateY(calc(-1.15em * ${n}))`;
      const anim = strip.animate([
        { transform: at(0), easing: "cubic-bezier(.16,.74,.22,1)" },
        { transform: at(N + 0.16), offset: 0.86, easing: "cubic-bezier(.45,0,.35,1)" },
        { transform: at(N) },
      ], { duration: ms, fill: "forwards" });
      const anims = [anim];
      if (it.blur) anims.push(reel.animate([{ filter: "blur(1.6px)" }, { filter: "blur(0.5px)", offset: 0.55 }, { filter: "blur(0px)" }], { duration: ms, fill: "forwards" }));
      (me.anims ||= []).push(...anims);
      anim.finished.then(() => { it.node.textContent = it.final; it.onDone?.(); resolve(); }).catch(() => resolve());
    })));

    // перестановка строк по итоговым местам (FLIP: строки плавно «едут» на свои места)
    function sortRows() {
      const rows = [...list.children], top = new Map(rows.map((r) => [r, r.getBoundingClientRect().top]));
      const place = new Map(R.players.map((p) => [p.id, p.place]));
      rows.sort((a, b) => place.get(a.dataset.id) - place.get(b.dataset.id)).forEach((r) => { list.appendChild(r); r.querySelector(".place").textContent = place.get(r.dataset.id); r.classList.remove("tie"); });
      rows.forEach((r) => { r.style.transition = "none"; r.style.transform = `translateY(${top.get(r) - r.getBoundingClientRect().top}px)`; });
      void list.offsetWidth;
      rows.forEach((r) => { r.style.transition = "transform 1s cubic-bezier(.2,.8,.2,1)"; r.style.transform = ""; });
      setTimeout(() => rows.forEach((r) => { r.style.transition = ""; }), 1100);
    }

    try {
      // 0. обратный отсчёт
      for (const c of [3, 2, 1]) { if (!live()) return; num.textContent = c; settle(num); await wait(1000); }
      bar(0.05);

      // 1. каждый видит свой ролл, а в общем списке одновременно крутятся числа всех участников
      q("#rv-k").textContent = "Бросаем кубики";
      if (myP) { label.textContent = mine.size > 1 ? `Ваш ролл · ${myP.name}` : "Ваш ролл"; nameEl.textContent = myP.name; }
      else { num.hidden = true; dice.hidden = false; nameEl.textContent = "Участники бросают кубики"; }
      sub.textContent = "";
      // Свой ролл останавливается первым; остальные — позже и по очереди: чужие значения не раскрываются раньше вашего
      const base = 4200, span = 2600, others = neutral.filter((p) => p.id !== myP?.id);
      const msOf = (p) => (p.id === myP?.id ? base : base + 900 + (others.length > 1 ? (others.indexOf(p) / (others.length - 1)) * span : 0));
      const items = neutral.map((p) => ({ node: row(p.id).querySelector(".rn"), final: p.roll, ms: msOf(p), onDone() { this.node.closest(".rv-row").classList.add("on"); settle(this.node); } }));
      if (myP) items.push({ node: num, final: myP.roll, ms: base, blur: true, onDone() { settle(num); } });
      await spinMany(items); if (!live()) return;
      bar(0.25); await wait(900);

      // тай-брейк — только у тех, у кого роллы совпали
      const maxTb = Math.max(0, ...R.players.map((p) => p.tb?.length || 0));
      for (let j = 0; j < maxTb; j++) {
        const tied = R.players.filter((p) => p.tb?.length > j);
        q("#rv-k").textContent = "Одинаковые роллы — тай-брейк";
        if (myP?.tb?.length > j && !q("#rv-tb")) sub.innerHTML = `тай-брейк <b id="rv-tb"></b>`;
        const its = tied.map((p) => { const r = row(p.id), t = r.querySelector(".rtb"); r.classList.add("tie"); t.hidden = false; return { node: t, final: p.tb[j], ms: p.id === myP?.id ? 2600 : 3400 }; });
        if (myP?.tb?.length > j) its.push({ node: q("#rv-tb"), final: myP.tb[j], ms: 2600, blur: true });
        await spinMany(its); if (!live()) return; await wait(800);
      }

      // итоговый порядок
      q("#rv-k").textContent = "Итоговый порядок"; await wait(700); if (!live()) return;
      sortRows(); await wait(1500); if (!live()) return;
      if (myP) { sub.textContent = `Ваше место: ${myP.place} из ${n}`; if (myP.place === 1) burst(); }
      bar(0.35); await wait(2200);

      // 2. распределение предметов — на весь экран и для всех
      q("#rv-k").textContent = "Распределение предметов";
      dice.hidden = true; num.hidden = false; label.textContent = "";
      for (let i = 1; i <= n; i++) {
        if (!live()) return;
        const p = byPlace[i - 1], r = row(p.id), got = dm.get(p.won_drop_id);
        nameEl.textContent = p.name; num.textContent = p.roll; sub.textContent = `место ${p.place} · ролл ${p.roll}`; prize.innerHTML = ""; prize.classList.remove("pop");
        focusRow(r); settle(num);
        await wait(giveMs * 0.5); if (!live()) return;
        sub.textContent = got ? "получает" : "";
        prize.innerHTML = got ? `<span class="q-${esc(got.item_quality || "epic")}" style="display:contents">${plate(got.item_id, got.item_quality)}</span><span>${esc(got.item_name)}</span>` : `<span class="none">ничего не достаётся</span>`;
        void prize.offsetWidth; prize.classList.add("pop");
        if (got) {
          r.classList.add("won"); r.querySelector(".rgot").textContent = got.item_name;
          const t = q(`.rv-it[data-id="${got.id}"]`);
          if (t) {
            const mineWin = !!myP && p.id === myP.id;
            t.classList.add(!myP || mineWin ? "lit" : "gone"); if (mineWin) t.classList.add("mine");
            t.querySelector("small").textContent = mineWin ? "Ваш предмет!" : `${myP ? "Разобран: " : ""}${p.name} · ${p.roll}`;
          }
          // ваш ход: остальные позиции вашей заявки аннулируются или были недоступны — показываем причину
          if (myP && p.id === myP.id) (p.trace || []).forEach((tr) => { const tt = q(`.rv-it[data-id="${tr.drop_id}"]`); if (tt && !tt.classList.contains("gone") && !tt.classList.contains("mine")) { tt.classList.add("off"); tt.querySelector("small").textContent = { annulled: "заявка аннулирована", locked: "слот уже занят", owned: "уже получен ранее" }[tr.outcome] || ""; } });
          burst();
        } else {
          r.querySelector(".rgot").textContent = "без предмета";
          if (myP && p.id === myP.id) (p.trace || []).forEach((tr) => { const tt = q(`.rv-it[data-id="${tr.drop_id}"]`); if (tt && !tt.classList.contains("gone")) { tt.classList.add("off"); tt.querySelector("small").textContent = { annulled: "заявка аннулирована", locked: "слот уже занят", owned: "уже получен ранее", taken: "уже разобран" }[tr.outcome] || ""; } });
        }
        bar(0.35 + 0.65 * (i / n)); await wait(giveMs * 0.5);
      }
      el.querySelectorAll(".rv-it:not(.lit):not(.gone)").forEach((t) => { t.classList.remove("off"); t.classList.add("none"); t.querySelector("small").textContent = "не распределён"; });
      q("#rv-k").textContent = "Готово"; nameEl.textContent = "Итоги ролла"; sub.textContent = "Окно закроется, когда вы нажмёте «К итогам»"; prize.innerHTML = ""; num.textContent = "✓"; settle(num);
      list.scrollTo({ top: 0, behavior: "smooth" });
      const c = q("#rv-close"); if (c) { c.textContent = "К итогам"; c.className = "btn btn-primary rv-skip"; }
    } catch (e) { console.error(e); stopReveal(true); }
  }

  // ── Старый формат (архив) ──
  function legacyHTML() {
    if (!S.legacy) return `<div class="skeleton-box"></div>`;
    if (!S.legacy.length) return `<div class="empty tile"><b>В этом рейде не сохранено ни одного трая</b></div>`;
    return S.legacy.map((t, n) => `<section class="tile" style="padding:1.3rem;margin-bottom:1rem"><div class="col-h"><h3>Трай ${n + 1}${t.boss_name ? ` · ${esc(t.boss_name)}` : ""}</h3><small>${plural(t.drops.length, "предмет", "предмета", "предметов")}</small></div>
      <div class="grid">${t.drops.map((d, i) => itemCard(d, { i, extra: d.winner_nickname ? `<span class="win">${ic("trophy")} ${esc(d.winner_nickname)}</span>` : `<span class="win none">без победителя</span>` })).join("") || `<div class="empty">Дропов нет</div>`}</div></section>`).join("");
  }

  // ═══════════════ формы ═══════════════
  const today = () => new Date().toLocaleDateString("sv-SE");
  const closeBtn = `<button class="btn-close" data-a="close-sheet" aria-label="Закрыть">✕</button>`;

  function pickerHTML(sel, prevIds) {
    const list = S.chars.filter(isApproved).sort(byName);
    if (!list.length) return `<div class="empty">Нет подтверждённых персонажей</div>`;
    return `<div class="row-tools"><input id="pp-q" placeholder="Поиск игрока…" autocomplete="off" />
        <button class="btn btn-ghost btn-sm" data-pp="all">Все</button><button class="btn btn-ghost btn-sm" data-pp="none">Никого</button>${prevIds ? `<button class="btn btn-ghost btn-sm" data-pp="prev" data-ids="${esc(prevIds.join(","))}">Как в прошлом рейде</button>` : ""}</div>
      <div class="people" id="pp-list">${list.map((c) => `<div class="pp ${sel.has(c.id) ? "on" : ""}" data-pp-id="${c.id}" data-n="${esc((c.name || "").toLowerCase())}">${ic("check")}<span>${esc(c.name)}</span></div>`).join("")}</div>
      <small class="text-muted" id="pp-n"></small>`;
  }
  const pickedIds = () => [...document.querySelectorAll("#pp-list .pp.on")].map((e) => e.dataset.ppId);
  const countPicked = () => { const n = $("#pp-n"); if (n) n.textContent = `Выбрано: ${pickedIds().length}`; };

  function raidForm() {
    const prev = S.raids.find((r) => r.version === 2 && !r.deleted && r.participant_ids?.length);
    const sel = new Set(prev ? prev.participant_ids : S.chars.filter(isApproved).map((c) => c.id));
    openSheet(`<div class="modal-head"><h3>Новый рейд</h3>${closeBtn}</div>
      <div class="form-group"><label for="f-date">Дата</label><input type="date" id="f-date" value="${today()}" /></div>
      <div class="form-group"><label for="f-notes">Заметки</label><textarea id="f-notes" rows="2" placeholder="Необязательно"></textarea></div>
      <div class="lbl">Участники рейда</div>${pickerHTML(sel, prev?.participant_ids)}
      <div class="err" id="f-err"></div>
      <div class="foot"><button class="btn btn-ghost" data-a="close-sheet">Отмена</button><button class="btn btn-primary" data-a="save-raid">Создать рейд</button></div>`, "wide");
    countPicked();
  }

  function peopleForm() {
    openSheet(`<div class="modal-head"><h3>Участники рейда</h3>${closeBtn}</div>${pickerHTML(new Set(S.raid.participant_ids || []))}
      <div class="err" id="f-err"></div>
      <div class="foot"><button class="btn btn-ghost" data-a="close-sheet">Отмена</button><button class="btn btn-primary" data-a="save-people">Сохранить</button></div>`, "wide");
    countPicked();
  }

  const PK = { sel: null, prop: "" };
  function dropForm() {
    PK.sel = null; PK.prop = "";
    openSheet(`<div class="modal-head"><h3>Добавить предметы</h3>${closeBtn}</div>
      <div class="row-tools"><input id="pk-q" placeholder="Поиск предмета…" autocomplete="off" /><select id="pk-boss" style="width:auto;max-width:200px"><option value="">Все боссы</option>${S.bosses.map((b) => `<option value="${b.id}">${esc(b.name)}</option>`).join("")}</select></div>
      <div class="picker" id="pk-list"></div><div id="pk-props"></div>
      <div class="row-tools" style="margin-top:.9rem"><label for="pk-qty">Количество</label><input id="pk-qty" type="number" min="1" max="10" value="1" style="width:90px" /></div>
      <div class="err" id="f-err"></div>
      <div class="foot"><button class="btn btn-ghost" data-a="close-sheet">Готово</button><button class="btn btn-primary" data-a="save-drop">${ic("plus")} Добавить</button></div>`, "wide");
    paintPicker();
  }
  function paintPicker() {
    const q = ($("#pk-q")?.value || "").toLowerCase().trim(), boss = $("#pk-boss")?.value || "";
    const list = [...S.items.values()].filter((i) => (!boss || itemBossIds(i).includes(boss)) && (!q || (i.name || "").toLowerCase().includes(q))).slice(0, 60);
    $("#pk-list").innerHTML = list.map((i) => itemCard({ id: i.id, item_id: i.id, item_name: i.name, item_slot: i.slot, item_quality: i.quality, boss_name: i.boss_name }, { cls: PK.sel?.id === i.id ? "sel" : "" })).join("") || `<div class="empty">Ничего не найдено</div>`;
    $("#pk-props").innerHTML = PK.sel?.properties?.length ? `<div class="lbl">Особенность предмета</div><div class="props">${PK.sel.properties.map((p) => `<button data-prop="${esc(p)}" class="${PK.prop === p ? "on" : ""}">${esc(p)}</button>`).join("")}</div>` : "";
  }

  // ═══════════════ действия ═══════════════
  const fail = (e) => toast(e?.code === "permission-denied" ? "Недостаточно прав (проверьте правила Firestore)" : "Ошибка: " + (e?.message || e), "error");
  async function run(fn, okMsg) { try { await fn(); if (okMsg) toast(okMsg); return true; } catch (e) { console.error(e); fail(e); return false; } }
  const canEditBid = (cid) => S.raid?.phase === "registration" && !S.raid.archived && !draft(cid).ready;

  async function closeReg() {
    const r = S.raid, ps = participants(), dm = dropMap();
    if (!r.drops?.length) return toast("Сначала добавьте предметы", "error");
    const bids = await getBids(r.id);
    // что выбрано на данный момент (без пропавших предметов и недоступных слотов)
    const plan = ps.map((c) => {
      const b = bids[c.id] || {};
      return { c, b, was: !!b.ready, valid: (b.priorities || []).filter((id) => dm.has(id) && !lockReason(c, dm.get(id))) };
    });
    const inn = plan.filter((x) => x.valid.length), out = plan.filter((x) => !x.valid.length), auto = inn.filter((x) => !x.was);
    if (!inn.length) return toast("Ни у кого нет приоритетов — закрывать пока нечего", "error");
    const list = (a) => a.slice(0, 8).map((x) => x.c.name).join(", ") + (a.length > 8 ? ` и ещё ${a.length - 8}` : "");
    const ok = await ask("Закрыть регистрацию?",
      `В ролле участвуют: ${inn.length} из ${ps.length}.\n${auto.length ? `Заявки подтвердятся автоматически (не нажали «Готово»): ${list(auto)}.\n` : ""}${out.length ? `Исключены — приоритеты не выставлены: ${list(out)}.` : "Исключённых нет."}\n\nРедактировать заявки станет нельзя, пока вы не откроете редактирование заново.`, "Закрыть регистрацию");
    if (!ok) return;
    const updates = {};
    plan.forEach((x) => {
      if (x.valid.length) { if (!x.was || x.valid.length !== (x.b.priorities || []).length) updates[x.c.id] = { priorities: x.valid, hidden: x.b.hidden || [], ready: true, notice: null, auto_ready: !x.was }; }
      else if (x.was) updates[x.c.id] = { priorities: [], ready: false };
    });
    run(() => closeRegistration(r.id, updates), "Регистрация закрыта");
  }

  // Ролл: все числа и распределение считаются здесь же, один раз, и сохраняются целиком.
  // Транзакция не даёт провести ролл дважды (фаза должна быть «locked»).
  async function doRoll() {
    const r = S.raid; if (S.busy) return;
    S.busy = true;
    try {
      const bids = await getBids(r.id), ps = participants();
      const ready = ps.filter((c) => bids[c.id]?.ready), out = ps.filter((c) => !bids[c.id]?.ready);
      if (!ready.length) return toast("Нет готовых участников", "error");
      if (!dropsOf().length) return toast("В рейде нет предметов", "error");
      const ok = await ask("Запустить ролл?", `Участвуют: ${ready.length}${out.length ? `, исключены как неготовые: ${out.length}` : ""}.\nКаждый получит один ролл 1–100. Результаты сохранятся и не изменятся, пока вы не перезапустите ролл.`, "Запустить ролл");
      if (!ok) return;

      await loadChars();                                   // свежие блокировки слотов
      const drops = dropsOf(), dm = new Map(drops.map((d) => [d.id, d]));
      const order = rollOrder(ready.map((c) => ({ id: c.id, name: c.name })));
      const bidMap = {}, wonMap = {};
      ready.forEach((c) => { bidMap[c.id] = (bids[c.id].priorities || []).filter((id) => dm.has(id)); wonMap[c.id] = charById(c.id)?.won_items || {}; });
      const dist = distribute({ order, drops, bids: bidMap, wonByPlayer: wonMap });
      const tr = new Map(dist.players.map((p) => [p.id, p]));

      const players = order.map((o) => ({ id: o.id, name: o.name, roll: o.roll, tb: o.tb, place: o.place, priorities: bidMap[o.id], won_drop_id: tr.get(o.id).won_drop_id, trace: tr.get(o.id).trace }));
      const locks = dist.assignments.filter((a) => a.key).map((a) => ({ player_id: a.player_id, key: a.key, item_id: dm.get(a.drop_id).item_id }));
      const ordMap = new Map(order.map((o) => [o.id, o]));
      const loot = dist.assignments.map((a) => {
        const d = dm.get(a.drop_id), o = ordMap.get(a.player_id);
        return { roll_value: o.roll, place: o.place, drop_id: d.id, try_id: null, player_id: a.player_id, player_nickname: charById(a.player_id)?.name || "", item_id: d.item_id, item_name: d.item_name, item_slot: d.item_slot, item_quality: d.item_quality || null, boss_id: d.boss_id || null, boss_name: d.boss_name || "", lucent_value_snapshot: 0 };
      });
      const result = { version: 2, players, assignments: dist.assignments.map((a) => ({ drop_id: a.drop_id, player_id: a.player_id })), locks, loot, drops, excluded: out.map((c) => ({ id: c.id, name: c.name })) };
      S.justRolled = true;
      if (!await run(() => commitRoll(r.id, { result, locks, loot, userId: currentUser.uid }), "Ролл проведён")) S.justRolled = false;
    } catch (e) { fail(e); } finally { S.busy = false; }
  }

  async function action(a, t) {
    const r = S.raid, cid = S.editChar, dm = r ? dropMap() : null;
    switch (a) {
      case "new": return raidForm();
      case "close-sheet": return closeSheet();
      case "chips-prev": case "chips-next": { const c = $("#chips"); return c.scrollBy({ left: (a === "chips-prev" ? -1 : 1) * c.clientWidth * 0.8, behavior: "smooth" }); }
      case "rv-skip": return stopReveal(true);
      case "toggle-deleted": S.showDeleted = !S.showDeleted; if (!S.showDeleted && S.raid?.deleted) return pickDefault(); return paintAll();

      // ── заявка игрока ──
      case "add":   if (canEditBid(cid)) mutate(cid, (d) => { d.priorities = d.priorities.filter((x) => x !== t.closest(".it").dataset.id).concat(t.closest(".it").dataset.id); d.hidden = d.hidden.filter((x) => x !== t.closest(".it").dataset.id); }); return;
      case "hide":  if (canEditBid(cid)) mutate(cid, (d) => { const id = t.closest(".it").dataset.id; d.priorities = d.priorities.filter((x) => x !== id); if (!d.hidden.includes(id)) d.hidden.push(id); }); return;
      case "unhide": if (canEditBid(cid)) mutate(cid, (d) => { d.hidden = d.hidden.filter((x) => x !== t.closest(".it").dataset.id); }); return;
      case "rm":    if (canEditBid(cid)) mutate(cid, (d) => { d.priorities = d.priorities.filter((x) => x !== t.closest(".it").dataset.id); }); return;
      case "up": case "down": {
        if (!canEditBid(cid)) return;
        const id = t.closest(".it").dataset.id;
        mutate(cid, (d) => { const i = d.priorities.indexOf(id), j = i + (a === "up" ? -1 : 1); if (i < 0 || j < 0 || j >= d.priorities.length) return; [d.priorities[i], d.priorities[j]] = [d.priorities[j], d.priorities[i]]; }, { flash: id });
        return;
      }
      case "ready": {
        if (!(r.phase === "registration") || draft(cid).ready) return;
        mutate(cid, (d) => { d.priorities = d.priorities.filter((id) => dm.has(id) && !lockReason(charById(cid), dm.get(id))); d.ready = d.priorities.length > 0; }, {});
        return toast("Заявка зафиксирована");
      }
      case "unready": if (r.phase === "registration") mutate(cid, (d) => { d.ready = false; }, {}); return;
      case "edit-bid": S.editChar = t.dataset.id; S.tab = "bid"; return paintDetail();

      // ── управление рейдом ──
      case "people-edit": return peopleForm();
      case "add-drop": return dropForm();
      case "rm-drop": { const id = t.closest(".it").dataset.id; if (await ask("Убрать предмет?", "Предмет исчезнет из заявок участников. У тех, кто уже нажал «Готово» и выбрал его, готовность сбросится.", "Убрать", true)) { let n = 0; if (await run(async () => { n = await removeRaidDrop(r.id, id); })) toast(n ? `Предмет убран. Готовность сброшена у: ${n}` : "Предмет убран"); } return; }
      case "close-reg": return closeReg();
      case "roll": return doRoll();
      case "reopen": {
        const done = r.phase === "done";
        if (await ask("Открыть редактирование заявок?", `${done ? "Результаты ролла будут удалены, а слоты победителей разблокированы.\n" : ""}Приоритеты сохранятся, но каждый участник должен снова нажать «Готово».`, "Открыть")) run(() => revertRoll(r.id, "registration"), "Редактирование открыто");
        return;
      }
      case "reroll": if (await ask("Перезапустить ролл?", "Текущие результаты будут удалены, слоты победителей разблокированы. Затем вы сможете запустить ролл заново с теми же заявками.", "Перезапустить")) run(() => revertRoll(r.id, "locked"), "Результаты сброшены"); return;
      case "archive": if (await ask("Перенести в архив?", r.phase === "done" ? "Рейд останется доступен в архиве." : "Рейд ещё не завершён. Он уйдёт в архив как есть.", "В архив")) run(() => setArchived(r.id, true), "Рейд в архиве"); return;
      case "unarchive": return void run(() => setArchived(r.id, false), "Рейд возвращён");
      case "delete": if (await ask("Удалить рейд?", `Рейд от ${fmtDate(r.date)} будет помечен удалённым. Его можно восстановить.`, "Удалить", true)) run(() => softDeleteRaid(r.id), "Рейд удалён"); return;
      case "restore": return void run(() => restoreRaid(r.id), "Рейд восстановлен");
      case "hard-delete":
        if (await ask("Удалить навсегда?", "Рейд, заявки и итоги будут удалены безвозвратно. Слоты победителей разблокируются.", "Удалить", true) && await ask("Последнее предупреждение", "Точно удалить без возможности восстановления?", "Да, удалить", true)) {
          run(() => hardDeleteRaid(r.id, r.version), "Рейд удалён навсегда");
        }
        return;

      // ── формы ──
      case "save-raid": {
        const date = $("#f-date").value, ids = pickedIds(), err = $("#f-err");
        if (!date) return void (err.textContent = "Выберите дату");
        if (!ids.length) return void (err.textContent = "Выберите хотя бы одного участника");
        t.disabled = true;
        try { const id = await createRaid({ date, notes: $("#f-notes").value.trim(), participantIds: ids }); closeSheet(); toast("Рейд создан"); S.view = "active"; setTimeout(() => selectRaid(id), 0); }
        catch (e) { fail(e); t.disabled = false; }
        return;
      }
      case "save-people": { const ids = pickedIds(); if (!ids.length) return void ($("#f-err").textContent = "Нужен хотя бы один участник"); if (await run(() => setParticipants(r.id, ids), "Список участников сохранён")) closeSheet(); return; }
      case "save-drop": {
        const it = PK.sel, err = $("#f-err"); err.textContent = "";
        if (!it) return void (err.textContent = "Выберите предмет");
        if (it.properties?.length && !PK.prop) return void (err.textContent = "Выберите особенность предмета");
        const qty = Math.min(10, Math.max(1, +$("#pk-qty").value || 1));
        // если в списке выбран конкретный босс — дроп записывается с него (предмет может падать с нескольких)
        const pickedBoss = S.bosses.find((b) => b.id === $("#pk-boss")?.value && itemBossIds(it).includes(b.id));
        const drops = Array.from({ length: qty }, () => ({ id: uid(), item_id: it.id, item_name: it.name, item_slot: it.slot, item_quality: it.quality || null, boss_id: pickedBoss?.id || it.boss_id || null, boss_name: pickedBoss?.name || it.boss_name || "", property: PK.prop || null }));
        let n = 0;
        if (await run(async () => { n = await addRaidDrops(r.id, drops); })) { toast(`Добавлено: ${it.name}${qty > 1 ? " ×" + qty : ""}${n ? ` · готовность сброшена у: ${n}` : ""}`); PK.sel = null; PK.prop = ""; paintPicker(); }
        return;
      }
    }
  }

  // ═══════════════ события ═══════════════
  document.addEventListener("click", (e) => {
    const g = (s) => e.target.closest(s);
    let t;
    if ((t = g("[data-a]"))) return void action(t.dataset.a, t);
    if ((t = g("[data-tab]"))) { S.tab = t.dataset.tab; return paintDetail(); }
    if ((t = g("[data-raid]"))) return selectRaid(t.dataset.raid);
    if ((t = g("[data-view]"))) { if (S.view !== t.dataset.view) { S.view = t.dataset.view; pickDefault(); } return; }
    if ((t = g("#btn-new"))) return raidForm();
    if ((t = g("[data-pp-id]"))) { t.classList.toggle("on"); return countPicked(); }
    if ((t = g("[data-pp]"))) {
      const ids = new Set(t.dataset.pp === "prev" ? t.dataset.ids.split(",") : []);
      document.querySelectorAll("#pp-list .pp").forEach((p) => p.classList.toggle("on", t.dataset.pp === "all" || ids.has(p.dataset.ppId)));
      return countPicked();
    }
    if ((t = g("#pk-list .it"))) { PK.sel = S.items.get(t.dataset.id) || null; PK.prop = ""; return paintPicker(); }
    if ((t = g("[data-prop]"))) { PK.prop = t.dataset.prop; return paintPicker(); }
  });
  $("#chips").addEventListener("scroll", updateArrows, { passive: true });
  addEventListener("resize", updateArrows);
  document.querySelector(".arr.l").innerHTML = ic("left"); document.querySelector(".arr.r").innerHTML = ic("right");
  document.addEventListener("input", (e) => {
    if (e.target.id === "pp-q") { const q = e.target.value.toLowerCase().trim(); document.querySelectorAll("#pp-list .pp").forEach((p) => { p.hidden = !!q && !p.dataset.n.includes(q); }); }
    if (e.target.id === "pk-q") paintPicker();
  });
  document.addEventListener("change", (e) => {
    if (e.target.dataset.sel === "char") { S.editChar = e.target.value; paintPane(); }
    if (e.target.id === "pk-boss") paintPicker();
  });

  // перетаскивание приоритетов (на телефоне — кнопки ↑ ↓)
  const clearOver = () => { document.querySelectorAll(".over-top,.over-bot,.dragging").forEach((n) => n.classList.remove("over-top", "over-bot", "dragging")); if (S.deferPaint) { S.deferPaint = false; paintPaneSoon(); } };
  document.addEventListener("dragstart", (e) => {
    const it = e.target.closest?.('.prio .it[draggable="true"]'); if (!it) return;
    dragId = it.dataset.id; it.classList.add("dragging"); e.dataTransfer.effectAllowed = "move"; e.dataTransfer.setData("text/plain", dragId);
  });
  document.addEventListener("dragover", (e) => {
    const it = e.target.closest?.(".prio .it"); if (!dragId || !it || it.dataset.id === dragId) return;
    e.preventDefault();
    const b = it.getBoundingClientRect(), after = e.clientY > b.top + b.height / 2;
    document.querySelectorAll(".over-top,.over-bot").forEach((n) => n.classList.remove("over-top", "over-bot"));
    it.classList.add(after ? "over-bot" : "over-top");
  });
  document.addEventListener("drop", (e) => {
    const it = e.target.closest?.(".prio .it"); if (!dragId || !it) return;
    e.preventDefault();
    const b = it.getBoundingClientRect(), after = e.clientY > b.top + b.height / 2, id = dragId, target = it.dataset.id;
    dragId = null; clearOver();
    if (id === target || !canEditBid(S.editChar)) return;
    mutate(S.editChar, (d) => { const arr = d.priorities.filter((x) => x !== id), i = arr.indexOf(target); if (i < 0) return; arr.splice(after ? i + 1 : i, 0, id); d.priorities = arr; }, { flash: id });
  });
  document.addEventListener("dragend", () => { dragId = null; clearOver(); });

  // ═══════════════ старт ═══════════════
  (async function init() {
    try {
      const [items, bosses] = await Promise.all([getItems(), getBosses(), loadChars()]);
      S.items = new Map(items.map((i) => [i.id, i])); S.bosses = bosses;
    } catch (e) { console.error(e); toast("Не удалось загрузить данные", "error"); }

    if (!manage && !S.chars.some((c) => c.user_id === currentUser.uid && isApproved(c))) {
      $("main").innerHTML = `<div class="empty tile" style="margin-top:3rem">${ic("lock")}<b style="font-size:1.1rem">Доступ закрыт</b><span>Страница доступна только участникам гильдии.<br>Дождитесь подтверждения вашего персонажа администратором.</span><a href="/pages/profile.html" class="btn btn-primary btn-sm">Мой профиль</a></div>`;
      return;
    }
    onSnapshot(query(collection(db, "raids"), orderBy("date", "desc")), onRaidsSnapshot, (e) => {
      console.error(e); $("#detail").innerHTML = `<div class="empty tile"><b>Не удалось загрузить рейды</b><span>${esc(e.message)}</span></div>`;
    });
  })();
</script>
</body>
</html>
