/* Marvin's MU · arranque. Todo se calcula en el navegador; no se envía nada a ningún servidor. */
(function (root) {
  'use strict';
  const start = () => root.MU.router.start();
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})(window);
