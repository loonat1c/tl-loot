// Приветственный попап про гайд и плавающая кнопка «?» (главная страница).
//  • попап показывается один раз за сеанс; «Больше не показывать» отключает его насовсем (localStorage);
//  • кнопка-подсказка нужна тем, кто не вошёл в аккаунт: ведёт на страницу гайда.
const GUIDE_URL = "/pages/guide.html";
const VOTE_URL  = "/pages/vote.html";
const HIDE_KEY = "tl_guide_hide";     // "1" — пользователь попросил больше не показывать
const SEEN_KEY = "tl_guide_seen";     // показывали в этом сеансе

const store = (st) => ({ get: (k) => { try { return st.getItem(k); } catch { return null; } }, set: (k, v) => { try { st.setItem(k, v); } catch {} } });
const local = store(localStorage), session = store(sessionStorage);

const CAP  = '<path d="M21.4 10.9a1 1 0 000-1.8L12.8 5.2a2 2 0 00-1.6 0L2.6 9.1a1 1 0 000 1.8l8.6 3.9a2 2 0 001.6 0z"/><path d="M22 10v6M6 12.5V16a6 3 0 0012 0v-3.5"/>';   // шапка выпускника — значок попапа
const BOOK = '<path d="M12 7v14"/><path d="M3 18a1 1 0 01-1-1V4a1 1 0 011-1h5a4 4 0 014 4 4 4 0 014-4h5a1 1 0 011 1v13a1 1 0 01-1 1h-6a3 3 0 00-3 3 3 3 0 00-3-3z"/>';   // раскрытая книга — кнопка-подсказка
const BALLOT = '<path d="M9 11l3 3 8-8"/><path d="M20 12v7a2 2 0 01-2 2H6a2 2 0 01-2-2V7a2 2 0 012-2h9"/>';   // бюллетень с галочкой — кнопка голосования
const svg = (d, cls = "") => `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;

const CSS = `
.gp-ov{position:fixed;inset:0;z-index:1200;display:grid;place-items:center;padding:1rem;background:var(--scrim,rgba(8,12,24,.5));-webkit-backdrop-filter:blur(8px) saturate(120%);backdrop-filter:blur(8px) saturate(120%);opacity:0;visibility:hidden;transition:opacity .5s,visibility .5s}
.gp-ov.on{opacity:1;visibility:visible}
.gp-card{--mx:30%;--my:0%;position:relative;isolation:isolate;overflow:hidden;width:min(620px,100%);padding:clamp(1.6rem,4vw,2.5rem);border-radius:34px;text-align:center;
  border:1px solid rgba(255,255,255,.45);
  background:radial-gradient(520px circle at var(--mx) var(--my),rgba(255,255,255,.42),transparent 55%),linear-gradient(145deg,rgba(255,255,255,.34),rgba(255,255,255,.08)),color-mix(in srgb,var(--solid,#fff) 38%,transparent);
  box-shadow:inset 0 1px 0 rgba(255,255,255,.7),inset 0 -1px 0 rgba(255,255,255,.12),inset 0 0 40px rgba(255,255,255,.08),0 40px 90px -30px rgba(10,20,60,.55);
  -webkit-backdrop-filter:blur(30px) saturate(190%);backdrop-filter:blur(30px) saturate(190%);
  transform:translateY(34px) scale(.92);opacity:0;filter:blur(12px);transition:transform .8s var(--spring,cubic-bezier(.34,1.56,.64,1)),opacity .5s,filter .7s}
[data-theme="tl"] .gp-card{border-color:rgba(255,255,255,.16);background:radial-gradient(520px circle at var(--mx) var(--my),rgba(255,255,255,.16),transparent 55%),linear-gradient(145deg,rgba(255,255,255,.12),rgba(255,255,255,.02)),color-mix(in srgb,var(--solid,#0b1020) 55%,transparent);box-shadow:inset 0 1px 0 rgba(255,255,255,.28),inset 0 0 40px rgba(255,255,255,.03),0 40px 90px -30px rgba(0,0,0,.8)}
.gp-ov.on .gp-card{transform:none;opacity:1;filter:none}
.gp-blob{position:absolute;z-index:-1;width:300px;height:300px;border-radius:50%;pointer-events:none;animation:gpDrift 14s ease-in-out infinite alternate}
.gp-blob.b1{left:-90px;top:-130px;background:radial-gradient(closest-side,rgba(var(--accent-rgb,59,130,246),.5),transparent)}
.gp-blob.b2{right:-100px;top:25%;background:radial-gradient(closest-side,rgba(168,85,247,.42),transparent);animation-delay:-5s}
.gp-blob.b3{left:25%;bottom:-170px;background:radial-gradient(closest-side,rgba(56,189,248,.4),transparent);animation-delay:-9s}
@keyframes gpDrift{to{transform:translate3d(60px,34px,0) scale(1.2)}}
.gp-x{position:absolute;top:1rem;right:1rem;display:grid;place-items:center;width:38px;height:38px;padding:0;border-radius:13px;cursor:pointer;color:var(--text);background:rgba(255,255,255,.22);border:1px solid rgba(255,255,255,.4);transition:transform .35s var(--spring,ease),background-color .2s}
.gp-x:hover{transform:rotate(90deg) scale(1.06);background:rgba(255,255,255,.34)}.gp-x svg{width:17px;height:17px}
.gp-badge{position:relative;display:grid;place-items:center;width:84px;height:84px;margin:0 auto 1.5rem;border-radius:26px;color:var(--accent-text,#fff);background:linear-gradient(145deg,color-mix(in srgb,var(--accent,#2563eb) 70%,#fff),var(--accent,#2563eb));box-shadow:inset 0 1px 0 rgba(255,255,255,.55),0 18px 40px -14px var(--accent,#2563eb);animation:gpFloat 5s ease-in-out infinite}
.gp-badge svg{width:40px;height:40px}
.gp-badge::before,.gp-badge::after{content:'';position:absolute;inset:-6px;border-radius:30px;border:2px solid rgba(var(--accent-rgb,59,130,246),.55);animation:gpPing 2.8s ease-out infinite}
.gp-badge::after{animation-delay:1.4s}
@keyframes gpFloat{50%{transform:translateY(-7px) rotate(-3deg)}}
@keyframes gpPing{0%{transform:scale(.9);opacity:.9}100%{transform:scale(1.55);opacity:0}}
.gp-eyebrow{display:inline-block;padding:.22rem .85rem;border-radius:999px;font-size:.78rem;font-weight:700;color:var(--accent-soft,#2563eb);background:var(--accent-glow,rgba(37,99,235,.12));border:1px solid rgba(var(--accent-rgb,59,130,246),.4)}
.gp-card h2{margin:.8rem 0 .5rem;font-size:clamp(1.6rem,4vw,2.2rem);line-height:1.15}
.gp-card>p{max-width:460px;margin:0 auto;color:var(--text-muted);font-size:1rem;line-height:1.5}
.gp-steps{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:.6rem;margin:1.5rem 0 1.6rem}
.gp-step{display:grid;gap:.4rem;justify-items:center;padding:.8rem .4rem;border-radius:18px;font-size:.8rem;font-weight:700;background:rgba(255,255,255,.2);border:1px solid rgba(255,255,255,.35);opacity:0;transform:translateY(14px)}
.gp-ov.on .gp-step{animation:gpRise .6s var(--ease,ease) forwards;animation-delay:calc(.35s + var(--i)*90ms)}
@keyframes gpRise{to{opacity:1;transform:none}}
.gp-step svg{width:24px;height:24px;color:var(--accent-soft,#2563eb)}
.gp-actions{display:flex;flex-wrap:wrap;gap:.7rem;justify-content:center}
.gp-btn{display:inline-flex;align-items:center;gap:.5rem;padding:.8rem 1.5rem;border-radius:16px;font:inherit;font-weight:700;text-decoration:none;cursor:pointer;border:1px solid transparent;transition:transform .35s var(--spring,ease),box-shadow .3s}
.gp-btn.primary{color:var(--accent-text,#fff);background:linear-gradient(180deg,color-mix(in srgb,var(--accent,#2563eb) 78%,#fff),var(--accent,#2563eb));box-shadow:inset 0 1px 0 rgba(255,255,255,.45),0 14px 30px -12px var(--accent,#2563eb)}
.gp-btn.primary svg{width:17px;height:17px;transition:transform .3s var(--spring,ease)}.gp-btn.primary:hover svg{transform:translateX(4px)}
.gp-btn.ghost{color:var(--text);background:rgba(255,255,255,.22);border-color:rgba(255,255,255,.4)}
.gp-btn:hover{transform:translateY(-2px)}.gp-btn:active{transform:scale(.97)}
.gp-chk{display:inline-flex;align-items:center;gap:.6rem;margin-top:1.3rem;font-size:.88rem;color:var(--text-muted);cursor:pointer;user-select:none}
.gp-chk input{position:absolute;opacity:0;pointer-events:none}
.gp-box{display:grid;place-items:center;width:22px;height:22px;border-radius:7px;background:rgba(255,255,255,.25);border:1.5px solid rgba(var(--accent-rgb,59,130,246),.5);transition:background-color .25s,border-color .25s,transform .3s var(--spring,ease)}
.gp-box svg{width:14px;height:14px;stroke-width:3;stroke-dasharray:22;stroke-dashoffset:22;transition:stroke-dashoffset .35s .05s;color:#fff}
.gp-chk input:checked+.gp-box{background:var(--accent,#2563eb);border-color:var(--accent,#2563eb);transform:scale(1.08)}
.gp-chk input:checked+.gp-box svg{stroke-dashoffset:0}
.gp-chk input:focus-visible+.gp-box{outline:2px solid var(--accent,#2563eb);outline-offset:2px}

/* Плавающая кнопка «?» */
.gp-fab{position:fixed;z-index:900;right:1.1rem;top:58%;display:flex;align-items:center;flex-direction:row-reverse;gap:.6rem;text-decoration:none;color:inherit;opacity:0;transform:translateX(30px);transition:opacity .6s,transform .7s var(--spring,ease)}
.gp-fab.on{opacity:1;transform:none}
.gp-fab-btn{position:relative;display:grid;place-items:center;width:58px;height:58px;border-radius:50%;color:var(--accent-text,#fff);
  background:linear-gradient(145deg,color-mix(in srgb,var(--accent,#2563eb) 72%,#fff),var(--accent,#2563eb));
  box-shadow:inset 0 1px 0 rgba(255,255,255,.55),0 16px 34px -10px var(--accent,#2563eb);animation:gpBob 3.6s ease-in-out infinite}
.gp-fab-btn svg{width:26px;height:26px}
.gp-fab-btn::before{content:'';position:absolute;inset:-5px;border-radius:50%;border:2px solid rgba(var(--accent-rgb,59,130,246),.55);animation:gpPing 2.6s ease-out infinite}
.gp-fab-btn::after{content:'';position:absolute;inset:-3px;border-radius:50%;background:conic-gradient(from 0deg,transparent,rgba(255,255,255,.7),transparent 30%);-webkit-mask:radial-gradient(farthest-side,transparent calc(100% - 2px),#000 calc(100% - 1px));mask:radial-gradient(farthest-side,transparent calc(100% - 2px),#000 calc(100% - 1px));animation:gpSpin 4s linear infinite}
@keyframes gpBob{50%{transform:translateY(-8px)}}@keyframes gpSpin{to{transform:rotate(360deg)}}
.gp-fab:hover .gp-fab-btn{animation-play-state:paused;transform:scale(1.08) rotate(-8deg)}
.gp-fab-tip{display:flex;align-items:center;gap:.5rem;padding:.55rem .95rem;border-radius:999px;font-size:.86rem;font-weight:700;white-space:nowrap;color:var(--text);
  background:linear-gradient(145deg,rgba(255,255,255,.55),rgba(255,255,255,.2)),color-mix(in srgb,var(--solid,#fff) 40%,transparent);border:1px solid rgba(255,255,255,.5);
  box-shadow:inset 0 1px 0 rgba(255,255,255,.7),0 14px 30px -14px rgba(10,20,60,.5);-webkit-backdrop-filter:blur(16px) saturate(170%);backdrop-filter:blur(16px) saturate(170%);
  opacity:0;transform:translateX(14px) scale(.9);pointer-events:none;transition:opacity .4s,transform .5s var(--spring,ease)}
[data-theme="tl"] .gp-fab-tip{background:linear-gradient(145deg,rgba(255,255,255,.14),rgba(255,255,255,.03)),color-mix(in srgb,var(--solid,#0b1020) 60%,transparent);border-color:rgba(255,255,255,.2);box-shadow:inset 0 1px 0 rgba(255,255,255,.25),0 14px 30px -14px rgba(0,0,0,.7)}
.gp-fab:hover .gp-fab-tip,.gp-fab:focus-visible .gp-fab-tip,.gp-fab.tease .gp-fab-tip{opacity:1;transform:none}
.gp-fab:focus-visible{outline:none}.gp-fab:focus-visible .gp-fab-btn{outline:3px solid rgba(var(--accent-rgb,59,130,246),.6);outline-offset:4px}
/* Кнопка голосования: у гостей стоит над «книжкой», у вошедших занимает её место */
.gp-fab.vote{top:calc(58% - 78px)}.gp-fab.vote.solo{top:58%}
.gp-fab.vote .gp-fab-btn{background:linear-gradient(145deg,color-mix(in srgb,#a855f7 62%,#fff),#7c3aed);box-shadow:inset 0 1px 0 rgba(255,255,255,.55),0 16px 34px -10px #7c3aed;color:#fff}
.gp-fab.vote .gp-fab-btn::before{border-color:rgba(168,85,247,.6)}
.gp-fab.vote.idle .gp-fab-btn{animation:none;background:linear-gradient(145deg,color-mix(in srgb,var(--accent,#2563eb) 55%,#fff),var(--accent,#2563eb));box-shadow:inset 0 1px 0 rgba(255,255,255,.55),0 12px 26px -12px var(--accent,#2563eb);color:var(--accent-text,#fff)}
.gp-fab.vote.idle .gp-fab-btn::before,.gp-fab.vote.idle .gp-fab-btn::after{display:none}
.gp-dot{position:absolute;top:-2px;right:-2px;z-index:2;width:16px;height:16px;border-radius:50%;background:#22c55e;border:2px solid var(--solid,#fff);box-shadow:0 0 0 0 rgba(34,197,94,.6);animation:gpDot 1.8s ease-out infinite}
@keyframes gpDot{70%{box-shadow:0 0 0 9px rgba(34,197,94,0)}100%{box-shadow:0 0 0 0 rgba(34,197,94,0)}}
@media(max-width:720px){.gp-steps{grid-template-columns:repeat(2,minmax(0,1fr))}.gp-fab{right:.8rem;top:auto;bottom:5.2rem}.gp-fab.vote{top:auto;bottom:calc(5.2rem + 66px)}.gp-fab.vote.solo{bottom:5.2rem}.gp-fab-btn{width:50px;height:50px}.gp-fab-btn svg{width:23px;height:23px}}
@media(prefers-reduced-motion:reduce){.gp-blob,.gp-badge,.gp-badge::before,.gp-badge::after,.gp-fab-btn,.gp-fab-btn::before,.gp-fab-btn::after,.gp-dot{animation:none}.gp-card,.gp-ov,.gp-fab,.gp-step{transition:none}.gp-ov.on .gp-step{animation:none;opacity:1;transform:none}}
`;

function mountPopup() {
  const ov = document.createElement("div");
  ov.className = "gp-ov";
  ov.setAttribute("role", "dialog"); ov.setAttribute("aria-modal", "true"); ov.setAttribute("aria-labelledby", "gp-t");
  ov.innerHTML = `
    <div class="gp-card">
      <i class="gp-blob b1"></i><i class="gp-blob b2"></i><i class="gp-blob b3"></i>
      <button class="gp-x" type="button" aria-label="Закрыть">${svg('<path d="M18 6L6 18M6 6l12 12"/>')}</button>
      <div class="gp-badge">${svg(CAP)}</div>
      <span class="gp-eyebrow">Впервые здесь?</span>
      <h2 id="gp-t">Гайд участника за 5 минут</h2>
      <p>Как создать персонажа, подать заявку на рейд и понять, кто что получает. Есть живой пример ролла: можно попробовать самому.</p>
      <div class="gp-steps">
        <div class="gp-step" style="--i:0">${svg('<path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2"/><circle cx="12" cy="7" r="4"/>')}Профиль</div>
        <div class="gp-step" style="--i:1">${svg('<path d="M3 6h18M3 12h12M3 18h6"/>')}Заявка</div>
        <div class="gp-step" style="--i:2">${svg('<rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="8" cy="8" r="1"/><circle cx="16" cy="16" r="1"/><circle cx="12" cy="12" r="1"/>')}Ролл</div>
        <div class="gp-step" style="--i:3">${svg('<path d="M3 11l9-8 9 8M5 10v10h14V10M10 20v-5h4v5"/>')}Чердак</div>
      </div>
      <div class="gp-actions">
        <a class="gp-btn primary" href="${GUIDE_URL}" data-go>Открыть гайд ${svg('<path d="M5 12h14M13 6l6 6-6 6"/>')}</a>
        <button class="gp-btn ghost" type="button" data-later>Позже</button>
      </div>
      <label class="gp-chk"><input type="checkbox" id="gp-hide"><span class="gp-box">${svg('<path d="M5 12l5 5L20 7"/>')}</span>Больше не показывать</label>
    </div>`;
  document.body.appendChild(ov);

  const card = ov.querySelector(".gp-card"), hide = ov.querySelector("#gp-hide");
  const remember = () => { if (hide.checked) local.set(HIDE_KEY, "1"); };
  let last = null;
  const close = () => { remember(); ov.classList.remove("on"); document.documentElement.style.overflow = ""; document.removeEventListener("keydown", onKey); setTimeout(() => ov.remove(), 600); last?.focus?.({ preventScroll: true }); };
  const onKey = (e) => {
    if (e.key === "Escape") return close();
    if (e.key !== "Tab") return;                       // фокус остаётся внутри окна
    const f = [...ov.querySelectorAll("a[href],button,input")].filter((x) => !x.disabled), a = f[0], z = f[f.length - 1];
    if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); } else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); }
  };
  ov.querySelector(".gp-x").onclick = close;
  ov.querySelector("[data-later]").onclick = close;
  ov.querySelector("[data-go]").addEventListener("click", remember);
  ov.addEventListener("click", (e) => { if (e.target === ov) close(); });
  card.addEventListener("pointermove", (e) => { const r = card.getBoundingClientRect(); card.style.setProperty("--mx", `${e.clientX - r.left}px`); card.style.setProperty("--my", `${e.clientY - r.top}px`); });   // блик следует за курсором

  last = document.activeElement;
  document.documentElement.style.overflow = "hidden";
  document.addEventListener("keydown", onKey);
  requestAnimationFrame(() => { ov.classList.add("on"); setTimeout(() => ov.querySelector("[data-go]").focus({ preventScroll: true }), 350); });
}

function mountFab() {
  if (document.querySelector(".gp-fab.guide")) return;
  const a = document.createElement("a");
  a.className = "gp-fab guide"; a.href = GUIDE_URL; a.setAttribute("aria-label", "Открыть гайд для новичков");
  a.innerHTML = `<span class="gp-fab-btn" aria-hidden="true">${svg(BOOK)}</span><span class="gp-fab-tip">Гайд для новичков</span>`;
  document.body.appendChild(a);
  requestAnimationFrame(() => a.classList.add("on"));
  // один раз «подмигиваем» подсказкой, чтобы кнопку заметили
  setTimeout(() => { a.classList.add("tease"); setTimeout(() => a.classList.remove("tease"), 3200); }, 2600);
}

const fmtLeft = (ms) => {
  const m = Math.max(1, Math.round(ms / 60000)), d = Math.floor(m / 1440), h = Math.floor(m / 60) % 24;
  return d ? `${d} д ${h} ч` : h ? `${h} ч ${m % 60} мин` : `${m} мин`;
};

// Кнопка голосования за боссов. Состояние берём из settings/boss_vote: идёт / завершено / нет.
async function mountVoteFab(isGuest) {
  if (document.querySelector(".gp-fab.vote")) return;
  let state = "none", left = 0;
  try {
    const [{ getPoll, pollState }] = await Promise.all([import("./votes.js")]);
    const p = await getPoll();
    state = pollState(p);
    if (state === "open") left = p.closes_ms - Date.now();
  } catch { /* нет доступа к базе — показываем нейтральную кнопку */ }

  const a = document.createElement("a");
  a.className = `gp-fab vote ${isGuest ? "" : "solo"} ${state === "open" ? "" : "idle"}`;
  a.href = VOTE_URL; a.setAttribute("aria-label", "Голосование за боссов рейда");
  const tip = state === "open" ? `Голосование за боссов · ещё ${fmtLeft(left)}` : state === "ended" ? "Итоги голосования за боссов" : "Голосование за боссов";
  a.innerHTML = `<span class="gp-fab-btn" aria-hidden="true">${svg(BALLOT)}${state === "open" ? '<i class="gp-dot"></i>' : ""}</span><span class="gp-fab-tip">${tip}</span>`;
  document.body.appendChild(a);
  requestAnimationFrame(() => a.classList.add("on"));
  if (state === "open") setTimeout(() => { a.classList.add("tease"); setTimeout(() => a.classList.remove("tease"), 3200); }, 4200);
}

/** guest — промис: true, если пользователь не вошёл (тогда показываем кнопку «?») */
export function initGuide({ guest = Promise.resolve(false) } = {}) {
  const style = document.createElement("style");
  style.textContent = CSS;
  document.head.appendChild(style);

  if (local.get(HIDE_KEY) !== "1" && session.get(SEEN_KEY) !== "1") {
    session.set(SEEN_KEY, "1");
    setTimeout(mountPopup, 900);
  }
  guest.then((isGuest) => { if (isGuest) mountFab(); mountVoteFab(isGuest); }).catch(() => {});
}
