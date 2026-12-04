<!DOCTYPE html>
<html lang="ru">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <meta name="theme-color" content="#060913" />
  <title>Боссы — DVScorp</title>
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
       БОССЫ v2 · витрина + ростер · Liquid Glass
       Цвета — только токены темы. Единственное, что
       своё у страницы, — цвет класса босса (--c).
       Арты боссов показываются в полную силу: без opacity и фильтров.
    ══════════════════════════════════════════════ */
    @property --c { syntax: '<color>'; inherits: true; initial-value: #2563eb; }

    [hidden] { display: none !important; }

    .bosses, .tip, .modal { --plate: linear-gradient(145deg, #ffffff, #d9e4fa); }
    [data-theme="tl"] .bosses, [data-theme="tl"] .tip, [data-theme="tl"] .modal { --plate: linear-gradient(145deg, #2a3656, #131b33); }
    .bosses { --c: var(--accent); --title-a: #1e3a8a; --title-b: #38bdf8; }
    [data-theme="tl"] .bosses { --title-a: var(--text); --title-b: var(--accent-soft); }
    [data-cls="beast"]     { --c: #d97706; }
    [data-cls="undead"]    { --c: #7c3aed; }
    [data-cls="humanoid"]  { --c: #2563eb; }
    [data-cls="mechanism"] { --c: #64748b; }
    [data-cls="demon"]     { --c: #dc2626; }

    :where(.bosses, .modal-overlay, .tip) :focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }

    /* ── Шапка ── */
    .b-head { display: flex; flex-wrap: wrap; align-items: flex-end; justify-content: space-between; gap: 1.25rem 2rem; }
    .b-title {
      font-family: var(--font-brand); font-weight: normal; font-size: clamp(2.8rem, 6vw, 4.6rem); line-height: 1; letter-spacing: 0.01em;
      background: linear-gradient(100deg, var(--title-a) 30%, var(--title-b) 100%);
      -webkit-background-clip: text; background-clip: text; color: transparent;
    }
    .b-sub { margin-top: 0.6rem; min-height: 1.55em; color: var(--text-muted); }
    .b-tools { display: flex; flex-wrap: wrap; align-items: center; gap: 0.75rem; }

    .search, .seg { background: var(--glass-fill); border: 1px solid var(--glass-line); box-shadow: var(--glass-edge); }
    .search {
      display: flex; align-items: center; gap: 0.55rem; width: 240px; height: 44px; padding: 0 1rem; border-radius: 999px;
      color: var(--text-muted); transition: border-color 0.25s, box-shadow 0.25s, color 0.25s;
    }
    .search:focus-within { border-color: var(--accent); color: var(--accent-soft); box-shadow: var(--glass-edge), 0 0 0 4px var(--accent-glow); }
    .search svg { width: 17px; height: 17px; flex: none; fill: none; stroke: currentColor; stroke-width: 1.8; stroke-linecap: round; stroke-linejoin: round; }
    .search input, .search input:focus { flex: 1; width: auto; min-width: 0; padding: 0; border: 0; border-radius: 0; background: transparent; box-shadow: none; }

    .seg { display: inline-flex; flex-wrap: wrap; gap: 2px; padding: 3px; border-radius: 999px; }
    .seg button {
      border: 0; background: transparent; color: var(--text-muted); font: inherit; font-size: 0.84rem; font-weight: 600;
      padding: 0.5rem 1rem; border-radius: 999px; cursor: pointer; transition: background-color 0.25s, color 0.25s, box-shadow 0.25s;
    }
    .seg button:hover { color: var(--text); }
    .seg button.on { background: var(--accent); color: var(--accent-text); box-shadow: 0 6px 16px -8px var(--accent); }

    /* ── Ростер ── */
    /* Слайдер: ровно 4 карточки в кадре, остальные — стрелками или свайпом.
       Поле --bleed нужно тени карточек; маска ниже прячет «выглядывающую» пятую карточку. */
    .roster-wrap { --bleed: 1.6rem; --gap: 0.9rem; --card-h: 214px; position: relative; container-type: inline-size; margin-top: 1.5rem; }
    .roster {
      display: grid; grid-auto-flow: column; grid-auto-columns: max(150px, calc((100cqw - 3 * var(--gap)) / 4)); gap: var(--gap);
      margin: 0 calc(-1 * var(--bleed)) -1.2rem; padding: 0.8rem var(--bleed) 2.6rem;
      overflow-x: auto; scroll-snap-type: x proximity; scroll-padding-inline: var(--bleed); scrollbar-width: none;
      -webkit-mask-image: linear-gradient(90deg, transparent calc(var(--bleed) - 0.85rem), #000 calc(var(--bleed) - 0.45rem), #000 calc(100% - var(--bleed) + 0.45rem), transparent calc(100% - var(--bleed) + 0.85rem));
              mask-image: linear-gradient(90deg, transparent calc(var(--bleed) - 0.85rem), #000 calc(var(--bleed) - 0.45rem), #000 calc(100% - var(--bleed) + 0.45rem), transparent calc(100% - var(--bleed) + 0.85rem));
    }
    .roster::-webkit-scrollbar { display: none; }
    .rsk { display: block; height: var(--card-h); border-radius: 22px; }

    .nav-arrow {
      position: absolute; z-index: 2; top: calc(0.8rem + var(--card-h) / 2); translate: 0 -50%;
      display: grid; place-items: center; width: 46px; height: 46px; padding: 0; cursor: pointer; color: var(--text);
      border-radius: 50%; border: 1px solid var(--glass-line);
      background: var(--glass-fill), color-mix(in srgb, var(--solid) 70%, transparent);
      box-shadow: var(--glass-edge), var(--shadow-md);
      -webkit-backdrop-filter: blur(12px) saturate(150%); backdrop-filter: blur(12px) saturate(150%);
      transition: transform 0.4s var(--spring), opacity 0.25s, color 0.25s;
    }
    .nav-arrow svg { width: 20px; height: 20px; fill: none; stroke: currentColor; stroke-width: 2; stroke-linecap: round; stroke-linejoin: round; }
    .nav-arrow.prev { left: calc(-1 * var(--bleed) / 2); }
    .nav-arrow.next { right: calc(-1 * var(--bleed) / 2); }
    .nav-arrow:hover:not(:disabled) { color: var(--accent-soft); transform: scale(1.1); }
    .nav-arrow:disabled { opacity: 0; pointer-events: none; }

    .rcard {
      position: relative; display: flex; flex-direction: column; align-items: center; gap: 0.35rem;
      height: var(--card-h); padding: 0.85rem 0.7rem; scroll-snap-align: start; text-align: center;
      font: inherit; color: var(--text); cursor: pointer; border: 1px solid var(--glass-line); border-radius: 22px;
      background: radial-gradient(90% 62% at 50% 100%, color-mix(in srgb, var(--c) 20%, transparent), transparent 72%), var(--glass-fill);
      box-shadow: var(--glass-edge), var(--shadow-sm);
      transition: transform 0.5s var(--spring), box-shadow 0.4s var(--ease), border-color 0.3s;
    }
    .rcard:hover { transform: translateY(-4px); border-color: color-mix(in srgb, var(--c) 55%, transparent); }
    .rcard.on {
      border-color: var(--c);
      background: radial-gradient(90% 70% at 50% 100%, color-mix(in srgb, var(--c) 34%, transparent), transparent 74%), var(--glass-fill);
      box-shadow: var(--glass-edge), 0 0 0 1px var(--c), 0 22px 44px -20px var(--c);
    }
    .r-lvl {
      position: absolute; top: 0.6rem; left: 0.6rem; z-index: 1; padding: 0.12rem 0.55rem; border-radius: 999px;
      font-size: 0.7rem; font-weight: 700; color: var(--text-muted); background: var(--bg-card2); border: 1px solid var(--border-soft);
    }
    .r-era {
      position: absolute; top: 0.6rem; right: 0.6rem; z-index: 1; padding: 0.12rem 0.6rem; border-radius: 999px;
      font-size: 0.7rem; font-weight: 800; color: var(--accent-soft); background: rgba(var(--accent-rgb), 0.14); border: 1px solid rgba(var(--accent-rgb), 0.32);
    }
    .r-art { position: relative; flex: 1; width: 100%; min-height: 0; }
    .r-art img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: contain; object-position: 50% 100%; transition: transform 0.6s var(--spring); }
    .rcard:hover .r-art img, .rcard.on .r-art img { transform: translateY(-3px) scale(1.07); }
    .r-name { max-width: 100%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-family: var(--font-head); font-weight: 700; font-size: 0.97rem; line-height: 1.2; }
    .r-cls { min-height: 1.1em; font-size: 0.74rem; color: color-mix(in srgb, var(--c) 70%, var(--text)); }

    /* Нет картинки: первая буква вместо арта */
    .r-art.empty::before, .s-float.empty::before {
      content: attr(data-ch); position: absolute; inset: 0; display: grid; place-items: center;
      font: 800 2.6rem var(--font-head); color: color-mix(in srgb, var(--c) 70%, var(--text));
    }

    /* ── Витрина ── */
    .stage { position: relative; margin-top: 4rem; padding: clamp(1.25rem, 3vw, 2.25rem); transition: --c 0.7s var(--ease); }
    .s-hero { display: grid; grid-template-columns: minmax(0, 1.05fr) minmax(260px, 0.95fr); align-items: center; gap: 1rem 2rem; min-height: 330px; }
    .s-info { display: flex; flex-direction: column; align-items: flex-start; gap: 1rem; padding-block: 0.5rem; }
    .s-info > * { animation: rise 0.6s var(--ease) both; }
    .s-info > :nth-child(2) { animation-delay: 0.07s; }
    .s-info > :nth-child(3) { animation-delay: 0.14s; }
    .s-info > :nth-child(4) { animation-delay: 0.21s; }

    .s-chips { display: flex; flex-wrap: wrap; gap: 0.5rem; }
    .chip {
      display: inline-flex; align-items: center; gap: 0.4rem; padding: 0.28rem 0.8rem; border-radius: 999px;
      font-size: 0.8rem; font-weight: 600; color: var(--text-muted); background: var(--bg-card2); border: 1px solid var(--border-soft);
    }
    .chip.cls { color: color-mix(in srgb, var(--c) 70%, var(--text)); background: color-mix(in srgb, var(--c) 13%, transparent); border-color: color-mix(in srgb, var(--c) 32%, transparent); }
    .chip.cls::before { content: ''; width: 7px; height: 7px; border-radius: 50%; background: var(--c); }
    .s-name { font-size: clamp(2.1rem, 4.6vw, 3.5rem); line-height: 1.04; font-weight: 800; letter-spacing: -0.025em; }
    .s-desc { max-width: 32rem; font-size: 1.02rem; color: var(--text-muted); }
    .s-actions { display: flex; gap: 0.5rem; }
    .icon-btn {
      display: grid; place-items: center; width: 38px; height: 38px; padding: 0; cursor: pointer; color: var(--text-muted);
      background: var(--bg-card2); border: 1px solid var(--glass-line); border-radius: 13px;
      transition: color 0.25s, border-color 0.25s, transform 0.4s var(--spring);
    }
    .icon-btn svg { width: 17px; height: 17px; fill: none; stroke: currentColor; stroke-width: 1.8; stroke-linecap: round; stroke-linejoin: round; }
    .icon-btn:hover { color: var(--accent-soft); border-color: var(--accent); transform: translateY(-2px); }
    .icon-btn.danger:hover { color: var(--danger); border-color: var(--danger); }

    /* Арт босса — главный акцент страницы. Выходит за верхнюю кромку стекла */
    .s-art { position: relative; align-self: stretch; min-height: 300px; transform: translate(var(--px, 0px), var(--py, 0px)); transition: transform 0.5s var(--ease); }
    .s-art::after { content: ''; position: absolute; left: 14%; right: 14%; bottom: -4px; height: 22px; border-radius: 50%; background: radial-gradient(closest-side, rgba(10, 18, 40, 0.34), transparent); filter: blur(4px); }
    .s-glow { position: absolute; inset: 6% -4% 0; border-radius: 50%; background: radial-gradient(closest-side, color-mix(in srgb, var(--c) 58%, transparent), transparent 74%); animation: breathe 6s ease-in-out infinite; }
    .s-ring { position: absolute; left: 50%; top: 54%; translate: -50% -50%; height: min(96%, 420px); aspect-ratio: 1; border-radius: 50%; border: 1px dashed color-mix(in srgb, var(--c) 45%, transparent); animation: spin 60s linear infinite; }
    .s-float { position: absolute; inset: 0; animation: float 7s ease-in-out infinite; }
    .s-float img {
      position: absolute; left: 0; right: 0; bottom: 0; width: 100%; height: calc(100% + 56px);
      object-fit: contain; object-position: 50% 100%;
      filter: drop-shadow(0 26px 30px color-mix(in srgb, var(--c) 34%, transparent));
      animation: art-in 0.9s var(--spring) both;
    }
    .s-float.empty::before { font-size: 7rem; }

    @keyframes rise { from { opacity: 0; transform: translateY(14px); } }
    @keyframes art-in { from { opacity: 0; transform: translateX(48px) scale(0.92) rotate(2.5deg); } }
    @keyframes float { 50% { transform: translateY(-10px); } }
    @keyframes breathe { 50% { transform: scale(1.1); opacity: 0.75; } }

    /* ── Дроп ── */
    .drops { margin-top: 2rem; padding-top: 1.5rem; border-top: 1px solid var(--glass-line); }
    .drops-head { display: flex; align-items: baseline; gap: 0.7rem; margin-bottom: 1rem; }
    .drops-head h3 { font-size: 1.25rem; }
    .drops-head span { font-size: 0.88rem; color: var(--text-muted); }
    .drop-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(240px, 1fr)); gap: 0.7rem; }
    .dsk { display: block; height: 66px; border-radius: 18px; }

    .drop {
      display: flex; align-items: center; gap: 0.8rem; padding: 0.6rem 0.9rem 0.6rem 0.6rem; border-radius: 18px;
      background: var(--bg-card2); border: 1px solid var(--border-soft);
      content-visibility: auto; contain-intrinsic-size: auto 66px;
      transition: transform 0.4s var(--spring), border-color 0.3s, box-shadow 0.4s var(--ease);
      animation: rise 0.5s var(--ease) both; animation-delay: calc(0.2s + min(var(--i), 12) * 35ms);
    }
    .drop:hover, .drop:focus-visible { transform: translateY(-2px); border-color: rgba(var(--accent-rgb), 0.5); box-shadow: 0 14px 28px -16px rgba(var(--accent-rgb), 0.6); }
    /* Рамка предмета. Подложка (--plate) подобрана под обе темы, обводка зависит от качества */
    .qi { position: relative; display: grid; place-items: center; flex: none; overflow: hidden; border-radius: 13px; background: var(--plate); border: 1.5px solid var(--glass-line); box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.35); }
    .qi img { width: 100%; height: 100%; object-fit: contain; padding: 3px; }
    .drop-img { width: 46px; height: 46px; }
    .drop-img.empty::before, .pick-ph::before { content: ''; width: 20px; height: 20px; background: var(--text-faint); -webkit-mask: var(--bag) center / contain no-repeat; mask: var(--bag) center / contain no-repeat; }
    /* Цвет качества — как на странице «Предметы»: --q (текст), --qr (rgb для обводки и свечения).
       Эпическое и Эпическое II — голубые, без анимации. Эпическое III — фиолетовое, с вращающимся кольцом. */
    .q-epic, .q-epic_ii { --q: #1d4ed8; --qr: 37, 99, 235; }
    .q-epic_iii         { --q: #7e22ce; --qr: 168, 85, 247; }
    [data-theme="tl"] .q-epic, [data-theme="tl"] .q-epic_ii { --q: #6ea8ff; --qr: 59, 130, 246; }
    [data-theme="tl"] .q-epic_iii { --q: #d8b4fe; }
    .q-epic .qi, .q-epic_ii .qi, .q-epic_iii .qi { isolation: isolate; border: 1.5px solid rgba(var(--qr), 0.6); box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.45), 0 0 18px -6px rgba(var(--qr), 0.7); }
    .q-epic_iii .qi { border: 0; box-shadow: 0 0 20px -5px rgba(168, 85, 247, 0.85); }
    .q-epic_iii .qi::before {
      content: ''; position: absolute; inset: -60%; z-index: -2;
      background: conic-gradient(#7c3aed, #d946ef 25%, #a78bfa 50%, #7c3aed 75%, #d946ef);
      animation: q-spin 3.4s linear infinite;
    }
    .q-epic_iii .qi::after { content: ''; position: absolute; inset: 2px; z-index: -1; border-radius: inherit; background: var(--plate); }
    @keyframes q-spin { to { transform: rotate(360deg); } }
    .tip-h .tq { color: var(--q); border-color: rgba(var(--qr), 0.4); background: rgba(var(--qr), 0.12); }
    .drop-main { display: grid; min-width: 0; }
    .drop-name { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 0.92rem; font-weight: 600; }
    .drop-slot { font-size: 0.76rem; color: var(--text-muted); }

    .s-note, .s-empty { color: var(--text-muted); text-align: center; }
    .s-note { display: flex; flex-wrap: wrap; align-items: center; justify-content: center; gap: 0.8rem; padding: 1.4rem; border-radius: 18px; background: var(--bg-card2); border: 1px dashed var(--glass-line); }
    .s-empty { display: grid; justify-items: center; gap: 0.9rem; padding: 3.5rem 1rem; }
    .s-empty h2 { font-size: 1.5rem; color: var(--text); }

    :root { --bag: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23000' stroke-width='1.8' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z'/%3E%3Cpath d='M3 6h18'/%3E%3Cpath d='M16 10a4 4 0 01-8 0'/%3E%3C/svg%3E"); }

    /* ── Карточка предмета при наведении ── */
    .tip {
      position: fixed; z-index: 1000; width: min(420px, calc(100vw - 28px)); max-height: min(85vh, 640px); overflow-y: auto; padding: 1.1rem;
      border-radius: 22px; pointer-events: none; opacity: 0; transform: translateY(6px) scale(0.98);
      transition: opacity 0.15s, transform 0.25s var(--ease);
      background: var(--glass-fill), color-mix(in srgb, var(--solid) 80%, transparent);
      border: 1px solid var(--glass-line); box-shadow: var(--glass-edge), var(--shadow-md);
      -webkit-backdrop-filter: blur(16px) saturate(150%); backdrop-filter: blur(16px) saturate(150%);
    }
    .tip.on { opacity: 1; transform: none; }
    .tip-h { display: flex; align-items: center; gap: 0.9rem; }
    .tip-img { width: 64px; height: 64px; border-radius: 16px; }
    .tip-n { font-family: var(--font-head); font-weight: 700; font-size: 1.08rem; line-height: 1.25; }
    .tip-m { display: flex; flex-wrap: wrap; gap: 0.35rem; margin-top: 0.45rem; }
    .tip-sec { margin-top: 0.8rem; padding-top: 0.8rem; border-top: 1px solid var(--border-soft); font-size: 0.86rem; }
    .tip-sec .lab { color: var(--text-muted); }
    .tip-dmg b { font-size: 1.05rem; }
    .tip-row { display: flex; justify-content: space-between; gap: 1rem; padding: 0.15rem 0; }
    .tip-row b { color: var(--accent-soft); }
    .tip-set > b, .tip-fx > div > b { display: block; margin-bottom: 0.2rem; color: var(--success); }
    .tip-fx { display: flex; gap: 0.7rem; }
    .tip-fx img { width: 32px; height: 32px; flex: none; border-radius: 8px; object-fit: cover; }
    .tip-fx > div > b { color: var(--accent-soft); }
    .tip-tags { display: flex; flex-wrap: wrap; gap: 0.3rem; margin-top: 0.4rem; }
    .tip-flavor { font-style: italic; color: var(--text-muted); }

    /* ── Форма и подтверждение ── */
    .modal-overlay { background: var(--scrim, rgba(5, 8, 18, 0.6)); -webkit-backdrop-filter: blur(6px); backdrop-filter: blur(6px); }
    .modal.sm { max-width: 400px; }
    .modal .hint { font-size: 0.74rem; color: var(--text-faint); }
    .modal .hint a { color: var(--accent-soft); text-decoration: underline; }
    .modal .err { margin-top: 0.5rem; font-size: 0.85rem; color: var(--danger); }
    .modal .row { display: flex; gap: 0.6rem; margin-top: 1.5rem; }
    .picker { max-height: 230px; overflow-y: auto; border: 1px solid var(--glass-line); border-radius: 16px; background: var(--bg-card2); }
    .pick { position: relative; display: flex; align-items: center; gap: 0.75rem; padding: 0.45rem 0.8rem; cursor: pointer; border-bottom: 1px solid var(--border-soft); transition: background-color 0.2s; }
    .pick:last-child { border-bottom: 0; }
    .pick:hover { background: var(--bg-hover); }
    .pick:has(input:checked) { background: rgba(var(--accent-rgb), 0.12); }
    .pick:has(input:focus-visible) { outline: 2px solid var(--accent); outline-offset: -2px; }
    .pick input { position: absolute; opacity: 0; pointer-events: none; }
    .pick img, .pick-ph { display: grid; place-items: center; flex: none; width: 34px; height: 34px; border-radius: 10px; object-fit: contain; background: var(--plate); }
    .pick-t { flex: 1; min-width: 0; }
    .pick-t b { display: block; font-size: 0.88rem; font-weight: 600; }
    .pick-t small { display: block; font-size: 0.72rem; color: var(--text-muted); }
    .pick .elsewhere { display: none; }
    .pick.other .elsewhere { display: block; }
    .pick-mark { display: grid; place-items: center; flex: none; width: 20px; height: 20px; border-radius: 7px; border: 1.5px solid var(--glass-line); transition: background-color 0.2s, border-color 0.2s; }
    .pick-mark svg { width: 12px; height: 12px; fill: none; stroke: var(--accent-text); stroke-width: 2.4; stroke-linecap: round; stroke-linejoin: round; opacity: 0; transform: scale(0.5); transition: opacity 0.2s, transform 0.3s var(--spring); }
    .pick:has(input:checked) .pick-mark { background: var(--accent); border-color: var(--accent); }
    .pick:has(input:checked) .pick-mark svg { opacity: 1; transform: none; }

    /* ── Адаптивность ── */
    @media (max-width: 768px) { .roster-wrap { --bleed: 1rem; } }
    @media (max-width: 860px) {
      .b-tools { width: 100%; }
      .search { flex: 1 1 200px; width: auto; }
      .seg { flex-wrap: nowrap; max-width: 100%; overflow-x: auto; scrollbar-width: none; }
      .seg button { flex: none; }
      .roster-wrap { --card-h: 194px; }
      .stage { margin-top: 3.5rem; }
      .s-hero { grid-template-columns: 1fr; }
      .s-art { order: -1; min-height: 250px; }
    }
    @media (max-width: 560px) { .drop-grid { grid-template-columns: 1fr; } }
    @media (prefers-reduced-motion: reduce) { .s-glow, .s-ring, .s-float, .q-epic_iii .qi::before { animation: none; } }
  </style>
</head>

<body>
<nav class="navbar" id="main-nav"></nav>
<script src="/js/boot.js"></script>

<main class="container bosses">
  <header class="b-head">
    <div>
      <h1 class="b-title">Боссы</h1>
      <p class="b-sub" id="b-sub"></p>
    </div>
    <div class="b-tools">
      <label class="search">
        <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg>
        <input id="q" type="search" placeholder="Найти босса" autocomplete="off" aria-label="Поиск по имени босса" />
      </label>
      <div class="seg" id="chips" role="group" aria-label="Эпоха" hidden></div>
      <button class="btn btn-primary" id="btn-add" type="button" hidden>Добавить босса</button>
    </div>
  </header>

  <div class="roster-wrap">
    <button class="nav-arrow prev" id="r-prev" type="button" aria-label="Предыдущие боссы" hidden><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 18l-6-6 6-6"/></svg></button>
    <div class="roster" id="roster" role="group" aria-label="Список боссов">
      <div class="skeleton rsk"></div><div class="skeleton rsk"></div><div class="skeleton rsk"></div><div class="skeleton rsk"></div>
    </div>
    <button class="nav-arrow next" id="r-next" type="button" aria-label="Следующие боссы" hidden><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg></button>
  </div>

  <section class="stage boss-detail" id="stage" aria-live="polite"></section>
</main>

<div class="tip" id="tip" role="tooltip"></div>

<!-- Добавить / изменить босса -->
<div class="modal-overlay" id="modal">
  <form class="modal" id="form" autocomplete="off">
    <div class="modal-header">
      <h3 id="m-title">Добавить босса</h3>
      <button class="btn-close" type="button" data-close aria-label="Закрыть"><svg class="i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 6L6 18M6 6l12 12"/></svg></button>
    </div>
    <input type="hidden" id="edit-id" />
    <div class="form-group"><label for="f-name">Имя босса *</label><input type="text" id="f-name" placeholder="Теневой Дракон" required /></div>
    <div class="form-group"><label for="f-level">Уровень</label><input type="text" id="f-level" placeholder="50" /></div>
    <div class="form-group"><label for="f-class">Класс босса</label><select id="f-class"><option value="">Не выбран</option></select></div>
    <div class="form-group"><label for="f-era">Эпоха</label><select id="f-era"><option value="">Не выбрана</option></select></div>
    <div class="form-group"><label for="f-description">Описание</label><textarea id="f-description" rows="2" placeholder="Необязательно"></textarea></div>
    <div class="form-group">
      <label for="f-image">Арт босса</label>
      <input type="text" id="f-image" placeholder="daigon.webp" />
      <span class="hint">Имя файла из /assets/img/bosses/. Сжать арт и сделать превью для списка можно <a href="boss-art.html" target="_blank" rel="noopener">на странице «Арт босса»</a>.</span>
    </div>
    <div class="form-group">
      <label for="f-icon">Иконка босса</label>
      <input type="text" id="f-icon" placeholder="daigonicon.webp" />
      <span class="hint">Имя файла из /assets/img/bosses/ (48×48), используется в карточках предметов.</span>
    </div>
    <div class="form-group">
      <label for="item-filter">Предметы с босса</label>
      <input type="text" id="item-filter" placeholder="Поиск предметов" />
      <div class="picker" id="picker"></div>
    </div>
    <div class="err" id="m-err" hidden></div>
    <div class="row">
      <button class="btn btn-primary" id="btn-save" type="submit">Сохранить</button>
      <button class="btn btn-ghost" type="button" data-close>Отмена</button>
    </div>
  </form>
</div>

<!-- Подтверждение удаления -->
<div class="modal-overlay" id="confirm">
  <div class="modal sm" role="alertdialog" aria-labelledby="c-title">
    <div class="modal-header"><h3 id="c-title">Удалить босса?</h3></div>
    <p class="text-muted" id="c-text"></p>
    <div class="row">
      <button class="btn btn-danger" id="btn-del" type="button">Удалить</button>
      <button class="btn btn-ghost" type="button" data-close>Отмена</button>
    </div>
  </div>
</div>

<script type="module">
  import { initNavbar } from "../js/modules/navbar.js";
  import { canWrite } from "../js/modules/auth.js";
  import { getBosses, addBoss, updateBoss, deleteBoss } from "../js/modules/bosses.js";
  import { getItems, updateItem, itemBossIds, bossFields } from "../js/modules/items.js";
  import { BOSS_CLASSES, ERAS, SLOTS, QUALITY, damageLabel as dmgLabel } from "../js/constants.js";

  // ── Утилиты ──
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const plural = (n, a, b, c) => { const m = n % 10, h = n % 100; return m === 1 && h !== 11 ? a : (m >= 2 && m <= 4 && (h < 12 || h > 14)) ? b : c; };
  const CLS   = Object.fromEntries(BOSS_CLASSES.map((c) => [c.id, c.label.trim()]));
  const ERA   = Object.fromEntries(ERAS.map((e) => [e.id, e.label]));
  const SLOT  = Object.fromEntries(SLOTS.map((s) => [s.id, s.label]));
  const ORDER = Object.fromEntries(SLOTS.map((s, i) => [s.id, i]));
  const QUAL  = Object.fromEntries(QUALITY.map((q) => [q.id, q]));
  const bossImg = (file, dir = "") => `/assets/img/bosses/${dir}${file.replace(/\.png$/i, ".webp")}`;
  const bossThumb = (file) => `/assets/img/bosses/thumbs/${file.replace(/\.(png|webp)$/i, "")}-thumb.webp`;
  const initial = (s) => (s || "?").trim().charAt(0).toUpperCase();

  const PENCIL = `<svg viewBox="0 0 24 24"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>`;
  const TRASH  = `<svg viewBox="0 0 24 24"><path d="M3 6h18"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/><path d="M10 11v6M14 11v6"/></svg>`;
  const CHECK  = `<svg viewBox="0 0 24 24"><path d="M20 6L9 17l-5-5"/></svg>`;

  // ── Состояние ──
  const S = { bosses: [], items: null, err: "", itemsErr: false, bossById: new Map(), itemById: new Map(), byBoss: new Map(), q: "", era: "", id: location.hash.slice(1) || null };
  const ADMIN_HINT = localStorage.getItem("tl_admin_hint") === "1";   // чтобы сцена сразу рисовалась с кнопками админа и не перерисовывалась после проверки доступа
  let stageKey = "", stageBase = "", artEl = null, bossesLoaded = false;

  // Порядок в ростере: Т4, Т3, Т2, Т1, без эпохи; внутри эпохи по алфавиту
  const ERA_ORDER = Object.fromEntries(ERAS.map((e, i) => [e.id, i]));
  const bySeniority = (a, b) => (ERA_ORDER[a.era] ?? 99) - (ERA_ORDER[b.era] ?? 99) || (a.name || "").localeCompare(b.name || "", "ru");

  function index() {
    S.bosses = [...S.bosses].sort(bySeniority);   // копия: кэш getBosses() не трогаем
    S.bossById = new Map(S.bosses.map((b) => [b.id, b]));
    S.itemById = new Map();
    S.byBoss = new Map();
    for (const it of S.items || []) {
      S.itemById.set(it.id, it);
      for (const id of itemBossIds(it)) (S.byBoss.get(id) || S.byBoss.set(id, []).get(id)).push(it);
    }
    S.byBoss.forEach((list) => list.sort((a, b) => (ORDER[a.slot] ?? 99) - (ORDER[b.slot] ?? 99) || (a.name || "").localeCompare(b.name || "", "ru")));
  }

  const visible = () => {
    const q = S.q.trim().toLowerCase();
    return S.bosses.filter((b) => (!S.era || b.era === S.era) && (!q || (b.name || "").toLowerCase().includes(q)));
  };

  // ── Шапка и фильтры ──
  function paintMeta() {
    const n = S.bosses.length;
    let total = 0; S.byBoss.forEach((l) => { total += l.length; });
    $("b-sub").textContent = !n ? "" : `${n} ${plural(n, "босс", "босса", "боссов")}` +
      (S.items ? `, ${total} ${plural(total, "предмет", "предмета", "предметов")} в дроп-таблицах` : "");
  }

  function buildChips() {
    const present = ERAS.filter((e) => S.bosses.some((b) => b.era === e.id));   // порядок: Т4, Т3, Т2, Т1; неиспользуемые не показываем
    if (S.era && !present.some((e) => e.id === S.era)) S.era = "";
    const box = $("chips");
    box.hidden = present.length < 2;
    box.innerHTML = [{ id: "", label: "Все" }, ...present].map((e) =>
      `<button type="button" data-e="${esc(e.id)}" class="${e.id === S.era ? "on" : ""}">${esc(e.label)}</button>`).join("");
  }

  // ── Ростер ──
  function buildRoster() {
    $("roster").innerHTML = S.bosses.map((b) => `
      <button class="rcard" type="button" data-id="${esc(b.id)}"${b.boss_class ? ` data-cls="${esc(b.boss_class)}"` : ""} aria-pressed="false">
        ${b.level ? `<span class="r-lvl">Ур. ${esc(b.level)}</span>` : ""}
        ${b.era && ERA[b.era] ? `<span class="r-era">${esc(ERA[b.era])}</span>` : ""}
        <span class="r-art${b.image ? "" : " empty"}" data-ch="${esc(initial(b.name))}">${b.image ? `<img src="${esc(bossThumb(b.image))}" data-fb="${esc(bossImg(b.image))}" alt="" loading="lazy" decoding="async" />` : ""}</span>
        <span class="r-name">${esc(b.name)}</span>
        <span class="r-cls">${esc(CLS[b.boss_class] || "")}</span>
      </button>`).join("");
  }

  function markActive(reveal) {
    $("roster").querySelectorAll(".rcard").forEach((el) => {
      const on = el.dataset.id === S.id;
      el.classList.toggle("on", on);
      el.setAttribute("aria-pressed", on);
      if (on && reveal) el.scrollIntoView({ block: "nearest", inline: "center", behavior: "smooth" });
    });
  }

  function applyFilter(reveal) {
    const list = visible(), ids = new Set(list.map((b) => b.id));
    $("roster").querySelectorAll(".rcard").forEach((el) => { el.hidden = !ids.has(el.dataset.id); });
    if (!ids.has(S.id)) S.id = list[0]?.id ?? null;
    markActive(reveal);
    renderStage();
    requestAnimationFrame(() => updateArrows());
  }

  function paint() {
    index(); paintMeta(); buildChips(); buildRoster(); stageKey = "";
    applyFilter(true);
  }

  function selectBoss(id, reveal) {
    if (id === S.id) return;
    S.id = id;
    history.replaceState(null, "", "#" + id);
    markActive(reveal);
    renderStage();
  }

  // ── Витрина ──
  function dropsHtml(b, edit) {
    const list = S.byBoss.get(b.id) || [];
    const head = (cnt) => `<div class="drops-head"><h3>Дроп</h3>${cnt ? `<span>${cnt} ${plural(cnt, "предмет", "предмета", "предметов")}</span>` : ""}</div>`;
    if (S.itemsErr) return head(0) + `<div class="s-note">Не удалось загрузить предметы. <button class="btn btn-ghost btn-sm" data-act="retry-items">Повторить</button></div>`;
    if (!S.items) return head(0) + `<div class="drop-grid">${'<div class="skeleton dsk"></div>'.repeat(4)}</div>`;
    if (!list.length) return head(0) + `<div class="s-note">Для этого босса пока не указан дроп.${edit ? ` <button class="btn btn-ghost btn-sm" data-act="edit">Выбрать предметы</button>` : ""}</div>`;
    return head(list.length) + `<div class="drop-grid">${list.map((it, i) => `
      <div class="drop q-${esc(it.quality || "epic")}" tabindex="0" data-id="${esc(it.id)}" style="--i:${i}">
        <span class="qi drop-img${it.image ? "" : " empty"}">${it.image ? `<img src="${esc(it.image)}" alt="" loading="lazy" decoding="async" />` : ""}</span>
        <span class="drop-main"><span class="drop-name" title="${esc(it.name)}">${esc(it.name)}</span><span class="drop-slot">${esc(SLOT[it.slot] || it.slot || "")}</span></span>
      </div>`).join("")}</div>`;
  }

  function stageHtml(b, edit) {
    return `
      <div class="s-hero">
        <div class="s-info">
          <div class="s-chips">
            ${b.level ? `<span class="chip">Ур. ${esc(b.level)}</span>` : ""}
            ${b.era && ERA[b.era] ? `<span class="chip">Эпоха ${esc(ERA[b.era])}</span>` : ""}
            ${b.boss_class ? `<span class="chip cls">${esc(CLS[b.boss_class] || b.boss_class)}</span>` : ""}
          </div>
          <h2 class="s-name">${esc(b.name)}</h2>
          ${b.description ? `<p class="s-desc">${esc(b.description)}</p>` : ""}
          ${edit ? `<div class="s-actions">
            <button class="icon-btn" type="button" data-act="edit" title="Редактировать" aria-label="Редактировать босса">${PENCIL}</button>
            <button class="icon-btn danger" type="button" data-act="del" title="Удалить" aria-label="Удалить босса">${TRASH}</button>
          </div>` : ""}
        </div>
        <div class="s-art">
          <div class="s-glow"></div><div class="s-ring"></div>
          <div class="s-float${b.image ? "" : " empty"}" data-ch="${esc(initial(b.name))}">${b.image ? `<img src="${esc(bossImg(b.image))}" alt="${esc(b.name)}" fetchpriority="high" decoding="async" />` : ""}</div>
        </div>
      </div>
      <section class="drops">${dropsHtml(b, edit)}</section>`;
  }

  function renderStage() {
    if (!bossesLoaded) return;
    const stage = $("stage"), b = S.bossById.get(S.id), edit = canWrite() || ADMIN_HINT;
    const base = [S.id, S.err, edit, S.q || S.era ? 1 : 0].join("|");
    const key = base + "|" + [S.items ? S.items.length : -1, S.itemsErr].join("|");
    if (key === stageKey) return;
    // Пришли предметы, а босс тот же: обновляем только блок «Дроп», не пересобирая героя и арт (иначе анимация арта играет заново)
    const dropsOnly = stageKey !== "" && base === stageBase && b && !S.err && stage.querySelector(".drops");
    stageKey = key; stageBase = base;
    hideTip();
    if (dropsOnly) { stage.querySelector(".drops").innerHTML = dropsHtml(b, edit); return; }
    if (b) stage.dataset.cls = b.boss_class || ""; else delete stage.dataset.cls;

    if (S.err) {
      stage.innerHTML = `<div class="s-empty"><h2>Не удалось загрузить боссов</h2><p>Проверьте соединение и попробуйте ещё раз.</p><button class="btn btn-primary" data-act="retry">Повторить</button></div>`;
    } else if (!S.bosses.length) {
      stage.innerHTML = `<div class="s-empty"><h2>Боссов пока нет</h2><p>Добавьте первого, чтобы собрать для него дроп-таблицу.</p>${edit ? `<button class="btn btn-primary" data-act="add">Добавить босса</button>` : ""}</div>`;
    } else if (!b) {
      stage.innerHTML = `<div class="s-empty"><h2>Никого не нашли</h2><p>Попробуйте другое имя или другой класс.</p><button class="btn btn-ghost" data-act="reset">Сбросить фильтры</button></div>`;
    } else {
      stage.innerHTML = stageHtml(b, edit);
    }
    artEl = stage.querySelector(".s-art");
  }

  // Параллакс арта за курсором
  if (matchMedia("(hover: hover) and (pointer: fine)").matches && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
    let raf = 0;
    $("stage").addEventListener("pointermove", (e) => {
      if (raf || !artEl) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        const r = $("stage").getBoundingClientRect();
        artEl.style.setProperty("--px", ((e.clientX - r.left) / r.width - 0.5) * -22 + "px");
        artEl.style.setProperty("--py", ((e.clientY - r.top) / r.height - 0.5) * -14 + "px");
      });
    }, { passive: true });
  }

  // ── Карточка предмета ──
  const tip = $("tip");
  let tipFor = null;

  function tipHtml(it) {
    const q = QUAL[it.quality];
    const stats = Array.isArray(it.stats)
      ? it.stats.filter((s) => s && typeof s === "object").map((s) => [s.label || s.name || "Свойство", s.value ?? s.val ?? ""])
      : it.stats && typeof it.stats === "object" ? Object.entries(it.stats).filter(([, v]) => v !== null && v !== undefined && v !== "") : [];
    const sb = it.set_bonus?.name ? it.set_bonus : null;
    const fx = it.effect && (it.effect.name || it.effect.desc) ? it.effect : null;
    const props = Array.isArray(it.properties) ? it.properties : [];
    return `
      <div class="tip-h q-${esc(it.quality || "epic")}">
        ${it.image ? `<span class="qi tip-img"><img src="${esc(it.image)}" alt="" /></span>` : ""}
        <div>
          <div class="tip-n">${esc(it.name || "Без названия")}</div>
          <div class="tip-m">
            ${q ? `<span class="chip tq">${esc(q.label.trim())}</span>` : ""}
            ${it.level ? `<span class="chip">Уровень ${esc(it.level)}</span>` : ""}
            ${it.slot ? `<span class="chip">${esc(SLOT[it.slot] || it.slot)}</span>` : ""}
          </div>
        </div>
      </div>
      ${it.damage_min || it.damage_max ? `<div class="tip-sec tip-dmg"><span class="lab">${esc(dmgLabel(it.slot))}</span> <b>${esc(it.damage_min || 0)}${it.damage_max ? ` ~ ${esc(it.damage_max)}` : ""}</b></div>` : ""}
      ${stats.length ? `<div class="tip-sec">${stats.map(([l, v]) => `<div class="tip-row"><span class="lab">${esc(l)}</span><b>${esc(v)}</b></div>`).join("")}</div>` : ""}
      ${sb ? `<div class="tip-sec tip-set"><b>${esc(sb.name)}</b>${sb.piece2 ? `<div><span class="lab">(2):</span> ${esc(sb.piece2)}</div>` : ""}${sb.piece4 ? `<div><span class="lab">(4):</span> ${esc(sb.piece4)}</div>` : ""}</div>` : ""}
      ${fx ? `<div class="tip-sec tip-fx">${fx.image ? `<img src="${esc(fx.image)}" alt="" />` : ""}<div>${fx.name ? `<b>${esc(fx.name)}</b>` : ""}${fx.desc ? `<span>${esc(fx.desc)}</span>` : ""}</div></div>` : ""}
      ${props.length ? `<div class="tip-sec"><span class="lab">Возможные свойства</span><div class="tip-tags">${props.map((p) => `<span class="chip">${esc(p)}</span>`).join("")}</div></div>` : ""}
      ${it.description ? `<div class="tip-sec tip-flavor">${esc(it.description)}</div>` : ""}`;
  }

  function placeTip(x, y) {
    const m = 14, w = tip.offsetWidth, h = tip.offsetHeight;
    let l = x + m;
    if (l + w > innerWidth - m) l = x - w - m;
    if (l < m) l = Math.max(m, (innerWidth - w) / 2);
    tip.style.left = l + "px";
    tip.style.top = Math.min(Math.max(m, y - 8), Math.max(m, innerHeight - h - m)) + "px";
  }
  function showTip(el, x, y) {
    const it = S.itemById.get(el.dataset.id);
    if (!it) return;
    tipFor = el;
    tip.innerHTML = tipHtml(it);
    tip.classList.add("on");
    placeTip(x, y);
  }
  function hideTip() { tipFor = null; tip.classList.remove("on"); }

  // ── События витрины (делегирование) ──
  const stage = $("stage");
  const dropOf = (t) => t.closest?.(".drop");
  stage.addEventListener("pointerover", (e) => {
    if (e.pointerType === "touch") return;
    const d = dropOf(e.target);
    if (d && d !== tipFor) showTip(d, e.clientX, e.clientY);
  });
  stage.addEventListener("pointermove", (e) => { if (tipFor && e.pointerType !== "touch") placeTip(e.clientX, e.clientY); }, { passive: true });
  stage.addEventListener("pointerout", (e) => { if (tipFor && !tipFor.contains(e.relatedTarget)) hideTip(); });
  stage.addEventListener("focusin", (e) => { const d = dropOf(e.target); if (d) { const r = d.getBoundingClientRect(); showTip(d, r.right, r.top); } });
  stage.addEventListener("focusout", hideTip);
  addEventListener("scroll", hideTip, { passive: true });

  stage.addEventListener("click", (e) => {
    const a = e.target.closest("[data-act]")?.dataset.act;
    if (a === "edit") return openForm(S.bossById.get(S.id));
    if (a === "del") return askDelete(S.bossById.get(S.id));
    if (a === "add") return openForm();
    if (a === "retry") return loadBosses();
    if (a === "retry-items") return loadItems();
    if (a === "reset") { S.q = ""; S.era = ""; $("q").value = ""; buildChips(); return applyFilter(true); }
    const d = dropOf(e.target);                      // на сенсорных экранах карточка открывается по тапу
    if (d && matchMedia("(hover: none)").matches) {
      if (tipFor === d) return hideTip();
      const r = d.getBoundingClientRect();
      showTip(d, r.left + r.width / 2, r.bottom);
    }
  });

  // ── Слайдер ростера ──
  const roster = $("roster");
  function updateArrows() {
    const can = roster.scrollWidth - roster.clientWidth > 4;
    $("r-prev").hidden = $("r-next").hidden = !can;
    $("r-prev").disabled = roster.scrollLeft < 4;
    $("r-next").disabled = roster.scrollLeft + roster.clientWidth >= roster.scrollWidth - 4;
  }
  function slide(dir) {
    const card = roster.querySelector(".rcard:not([hidden])");
    if (!card) return;
    const step = card.offsetWidth + parseFloat(getComputedStyle(roster).columnGap);
    roster.scrollBy({ left: dir * step * 4, behavior: "smooth" });   // страница = 4 карточки
  }
  $("r-prev").addEventListener("click", () => slide(-1));
  $("r-next").addEventListener("click", () => slide(1));
  roster.addEventListener("scroll", updateArrows, { passive: true });
  new ResizeObserver(updateArrows).observe(roster);

  $("roster").addEventListener("click", (e) => { const c = e.target.closest(".rcard"); if (c) selectBoss(c.dataset.id); });
  $("roster").addEventListener("keydown", (e) => {
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
    const cards = [...$("roster").querySelectorAll(".rcard:not([hidden])")];
    const next = cards[cards.indexOf(document.activeElement) + (e.key === "ArrowRight" ? 1 : -1)];
    if (!next || !document.activeElement.classList.contains("rcard")) return;
    e.preventDefault(); next.focus(); selectBoss(next.dataset.id, true);
  });
  $("chips").addEventListener("click", (e) => {
    const b = e.target.closest("button"); if (!b) return;
    S.era = b.dataset.e;
    $("chips").querySelectorAll("button").forEach((x) => x.classList.toggle("on", x === b));
    applyFilter(true);
  });
  $("q").addEventListener("input", (e) => { S.q = e.target.value; applyFilter(true); });

  // Картинка не загрузилась: сначала пробуем полный арт вместо превью, затем показываем заглушку
  document.addEventListener("error", (e) => {
    const img = e.target;
    if (img.tagName !== "IMG") return;
    if (img.dataset.fb) { const fb = img.dataset.fb; delete img.dataset.fb; img.src = fb; return; }
    img.parentElement?.classList.add("empty");
    img.remove();
  }, true);

  // ── Форма ──
  const modal = $("modal"), confirmBox = $("confirm");
  const closeAll = () => { modal.classList.remove("open"); confirmBox.classList.remove("open"); };
  let pickerRows = [], pickerDirty = true, pendingDelete = null;
  let resolveItems; const itemsLoaded = new Promise((r) => { resolveItems = r; });

  $("f-era").innerHTML += ERAS.map((e) => `<option value="${esc(e.id)}">${esc(e.label)}</option>`).join("");
  $("f-class").innerHTML += BOSS_CLASSES.map((c) => `<option value="${esc(c.id)}">${esc(c.label.trim())}</option>`).join("");
  document.querySelectorAll("[data-close]").forEach((el) => el.addEventListener("click", closeAll));
  [modal, confirmBox].forEach((o) => o.addEventListener("mousedown", (e) => { if (e.target === o) closeAll(); }));
  addEventListener("keydown", (e) => { if (e.key === "Escape") closeAll(); });
  $("btn-add").addEventListener("click", () => openForm());
  $("item-filter").addEventListener("keydown", (e) => { if (e.key === "Enter") e.preventDefault(); });
  $("item-filter").addEventListener("input", (e) => {
    const q = e.target.value.trim().toLowerCase();
    pickerRows.forEach((r) => { r.row.hidden = !!q && !r.row.dataset.n.includes(q); });
  });

  function buildPicker() {
    pickerDirty = false;
    const items = S.items || [];
    $("picker").innerHTML = items.map((it) => `
      <label class="pick" data-n="${esc((it.name || "").toLowerCase())}">
        <input type="checkbox" value="${esc(it.id)}" />
        ${it.image ? `<img src="${esc(it.image)}" alt="" loading="lazy" decoding="async" />` : `<span class="pick-ph"></span>`}
        <span class="pick-t"><b>${esc(it.name)}</b><small>${esc(SLOT[it.slot] || it.slot || "")}</small><small class="elsewhere">Также у: ${esc(it.boss_name || "другого босса")}</small></span>
        <span class="pick-mark">${CHECK}</span>
      </label>`).join("");
    pickerRows = [...$("picker").children].map((row, i) => ({ row, chk: row.firstElementChild, it: items[i] }));
  }

  async function openForm(b) {
    await itemsLoaded;
    if (pickerDirty) buildPicker();
    $("m-title").textContent = b ? "Редактировать босса" : "Добавить босса";
    $("edit-id").value = b?.id || "";
    ["name", "level", "description", "image", "icon"].forEach((k) => { $("f-" + k).value = b?.[k] || ""; });
    $("f-class").value = b?.boss_class || "";
    $("f-era").value = b?.era || "";
    $("item-filter").value = "";
    $("m-err").hidden = true;
    pickerRows.forEach(({ row, chk, it }) => {
      const ids = itemBossIds(it);
      chk.checked = !!b && ids.includes(b.id);
      row.classList.toggle("other", ids.length > 0 && !ids.includes(b?.id));
      row.hidden = false;
    });
    modal.classList.add("open");
    requestAnimationFrame(() => $("f-name").focus());
  }

  $("form").addEventListener("submit", async (e) => {
    e.preventDefault();
    const name = $("f-name").value.trim();
    if (!name) return showError("Введите имя босса");
    const btn = $("btn-save");
    btn.disabled = true; btn.textContent = "Сохранение…";
    try {
      const id = $("edit-id").value;
      const data = {
        name,
        level:       $("f-level").value.trim(),
        boss_class:  $("f-class").value,
        era:         $("f-era").value,
        description: $("f-description").value.trim(),
        image:       $("f-image").value.trim(),
        icon:        $("f-icon").value.trim(),
      };
      let bossId = id;
      if (id) await updateBoss(id, data); else bossId = await addBoss(data);

      // Пишем только те предметы, у которых связь с боссом действительно изменилась
      const want = new Set(pickerRows.filter((r) => r.chk.checked).map((r) => r.it.id));
      const ops = [];
      for (const it of S.items || []) {
        // Предмет может выпадать с нескольких боссов: добавляем/убираем только этого босса, остальных не трогаем
        const ids = itemBossIds(it), mine = ids.includes(bossId);
        const next = want.has(it.id) ? (mine ? ids : [...ids, bossId]) : ids.filter((x) => x !== bossId);
        if (!want.has(it.id) && !mine) continue;
        const fields = bossFields(next, (x) => (x === bossId ? name : S.bossById.get(x)?.name));
        if (fields.boss_name !== it.boss_name || next.length !== ids.length || !it.boss_ids) ops.push(updateItem(it.id, fields));
      }
      await Promise.all(ops);

      closeAll();
      toast(id ? "Босс обновлён" : "Босс добавлен");
      S.id = bossId;
      [S.bosses, S.items] = await Promise.all([getBosses(), getItems()]);
      pickerDirty = true;
      paint();
    } catch (err) {
      showError("Ошибка: " + err.message);
    } finally {
      btn.disabled = false; btn.textContent = "Сохранить";
    }
  });

  // ── Удаление ──
  function askDelete(b) {
    if (!b) return;
    pendingDelete = b;
    $("c-text").textContent = `«${b.name}» будет удалён без возможности восстановления.`;
    confirmBox.classList.add("open");
  }
  $("btn-del").addEventListener("click", async () => {
    const b = pendingDelete; if (!b) return;
    const btn = $("btn-del"); btn.disabled = true;
    try {
      await deleteBoss(b.id);
      closeAll();
      toast("Босс удалён");
      S.id = null; history.replaceState(null, "", location.pathname);
      S.bosses = await getBosses();
      paint();
    } catch (err) {
      closeAll(); toast("Ошибка: " + err.message, "error");
    } finally { btn.disabled = false; pendingDelete = null; }
  });

  function showError(msg) { const el = $("m-err"); el.textContent = msg; el.hidden = false; }
  function toast(msg, type = "success") {
    const t = document.createElement("div");
    t.className = `toast ${type}`; t.textContent = msg;
    document.body.appendChild(t); setTimeout(() => t.remove(), 3000);
  }

  // ── Загрузка ──
  async function loadBosses() {
    try { S.bosses = await getBosses(); S.err = ""; }
    catch (e) { console.error(e); S.err = "bosses"; }
    bossesLoaded = true;
    paint();
  }
  async function loadItems() {
    try { S.items = await getItems(); S.itemsErr = false; }
    catch (e) { console.error(e); S.items = null; S.itemsErr = true; }
    index(); pickerDirty = true; stageKey = "~items";   // "~items": пересобрать только дроп, не всю сцену
    paintMeta(); renderStage();
    resolveItems();
  }

  // Боссы (лёгкие) рисуются сразу, предметы (тяжёлые, с картинками) подтягиваются следом.
  // Данные грузятся параллельно с проверкой роли.
  const loading = Promise.all([loadBosses(), loadItems()]);
  await initNavbar();
  $("btn-add").hidden = !canWrite();
  if (bossesLoaded) renderStage();   // права уже известны: пересобираем сцену с кнопками админа
  await loading;
</script>
</body>
</html>
