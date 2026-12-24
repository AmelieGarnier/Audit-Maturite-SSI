/* Thème clair ou sombre. Le choix est gardé dans ce navigateur ; sans choix, l'outil suit le réglage de l'appareil.
 * Chargé dans l'en-tête, avant les styles, pour éviter un flash à l'ouverture. */
(function () {
  'use strict';
  var KEY = 'ssi-audit.pref.theme', root = document.documentElement, mq = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : { matches: false }, impression = false;
  function choix() { try { var v = JSON.parse(localStorage.getItem(KEY)); return v === 'dark' || v === 'light' ? v : null; } catch (e) { return null; } }
  function appliquer() {
    var t = impression ? 'light' : choix() || (mq.matches ? 'dark' : 'light'), change = root.dataset.theme !== t;
    root.dataset.theme = t;
    Array.prototype.forEach.call(document.querySelectorAll('[data-theme-set]'), function (b) { b.setAttribute('aria-pressed', b.dataset.themeSet === t); });
    if (change) document.dispatchEvent(new CustomEvent('ssi:theme', { detail: { theme: t, impression: impression } }));
  }
  appliquer();
  document.addEventListener('DOMContentLoaded', appliquer);
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-theme-set]'); if (!b) return;
    try { localStorage.setItem(KEY, JSON.stringify(b.dataset.themeSet)); } catch (x) { root.dataset.theme = b.dataset.themeSet; }
    appliquer();
  });
  if (mq.addEventListener) mq.addEventListener('change', appliquer);
  window.addEventListener('storage', function (e) { if (e.key === KEY) appliquer(); });
  // On imprime toujours en clair.
  window.addEventListener('beforeprint', function () { impression = true; appliquer(); });
  window.addEventListener('afterprint', function () { impression = false; appliquer(); });
})();
