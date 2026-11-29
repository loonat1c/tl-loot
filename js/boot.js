// ====================================================
// boot.js — синхронный мини-скрипт сразу после <nav id="main-nav">
// 1) применяет сохранённую тему ДО первой отрисовки (без вспышки не той темы)
// 2) мгновенно показывает последний отрисованный навбар, пока грузится Firebase
// Темы: "light" (бело-синяя, по умолчанию) и "tl".
// ====================================================
(function () {
  try {
    var theme = localStorage.getItem('tl_theme_v2') === 'tl' ? 'tl' : 'light';
    document.documentElement.setAttribute('data-theme', theme);

    // Закрытый режим: пока роль не подтверждена — контент скрыт (страница входа открыта всегда).
    // Подсказка 'tl_admin_hint' только убирает мигание у админа; настоящую проверку делает navbar.js.
    var onLogin = /\/login\.html$/.test(location.pathname);
    if (!onLogin && localStorage.getItem('tl_admin_hint') !== '1') document.documentElement.classList.add('gate-lock');

    var nav = document.getElementById('main-nav');
    if (nav && !nav.firstElementChild) {
      var html = localStorage.getItem('tl_nav3:' + location.pathname);
      if (html) nav.innerHTML = html;
    }
  } catch (e) {}
})();
