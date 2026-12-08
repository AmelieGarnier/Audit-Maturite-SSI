/* Protection contre le détournement de clic (clickjacking).
   GitHub Pages ne permet pas d'envoyer l'en-tête « frame-ancestors » : la page reste
   masquée (style #fg) tant qu'elle n'a pas vérifié qu'elle n'est pas affichée dans
   le cadre d'un autre site. Sur un serveur, l'en-tête du .htaccess s'ajoute à cette protection. */
(function () {
  'use strict';
  if (window.self === window.top) {
    var s = document.getElementById('fg');
    if (s && s.parentNode) s.parentNode.removeChild(s);
  } else {
    try { window.top.location.replace(window.self.location.href); } catch (e) { /* la page reste masquée */ }
  }
})();
