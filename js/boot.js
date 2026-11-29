// ====================================================
// boot.js — синхронный мини-скрипт сразу после <nav id="main-nav">
// 1) применяет сохранённую тему и акцент ДО первой отрисовки (нет «вспышки» не той темы)
// 2) мгновенно показывает последний отрисованный навбар, пока грузится Firebase
// ====================================================
(function () {
  try {
    var ACC = { violet:'#7c3aed', ocean:'#2563eb', sakura:'#db2777', amber:'#d97706',
                forest:'#16a34a', scarlet:'#dc2626', steel:'#475569', copper:'#b45309' };
    var theme  = localStorage.getItem('tl_theme') || 'tl';
    var accent = localStorage.getItem('tl_color') || 'violet';
    var root = document.documentElement;
    root.setAttribute('data-theme', theme);

    if (theme !== 'tl' && ACC[accent]) {
      var hex = ACC[accent];
      var r = parseInt(hex.slice(1,3),16), g = parseInt(hex.slice(3,5),16), b = parseInt(hex.slice(5,7),16);
      var lum = (0.299*r + 0.587*g + 0.114*b) / 255;
      var up = function (v) { return Math.min(255, v + 40).toString(16).padStart(2,'0'); };
      root.style.setProperty('--accent', hex);
      root.style.setProperty('--accent-soft', '#' + up(r) + up(g) + up(b));
      root.style.setProperty('--accent-glow', hex + '30');
      root.style.setProperty('--accent-text', lum > 0.6 ? '#111' : '#fff');
      root.style.setProperty('--accent-rgb', r + ',' + g + ',' + b);
    }

    var nav = document.getElementById('main-nav');
    if (nav && !nav.firstElementChild) {
      var html = localStorage.getItem('tl_nav:' + location.pathname);
      if (html) nav.innerHTML = html;
    }
  } catch (e) {}
})();
