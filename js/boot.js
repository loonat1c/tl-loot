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

    var nav = document.getElementById('main-nav');
    if (nav && !nav.firstElementChild) {
      var html = localStorage.getItem('tl_nav3:' + location.pathname);
      if (html) nav.innerHTML = html;
    }
  } catch (e) {}
})();
