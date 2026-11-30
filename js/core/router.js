/* Marvin's MU · enrutado por hash (#panel, #solicitud…) con guardas opcionales por vista */
(function (root) {
  'use strict';
  const MU = root.MU;
  const { $, $$, toast } = MU.utils;
  const { VIEWS, TITLES, NAV_OF } = MU.config;

  const views = {};

  /** Registra una vista: { init(), show(), guard() -> mensaje|'' , fallback } */
  function register(name, view) { views[name] = view; }

  function readHash() {
    const h = (root.location.hash || '').replace('#', '');
    return VIEWS.indexOf(h) >= 0 ? h : 'panel';
  }

  function go(name) {
    if (root.location.hash !== '#' + name) root.location.hash = name; else route(name);
  }

  function route(name) {
    const v = views[name];
    if (v && v.guard) {
      const msg = v.guard();
      if (msg) { toast(msg); go(v.fallback || 'panel'); return; }
    }
    VIEWS.forEach((n) => { $('#v-' + n).hidden = (n !== name); });
    const navName = NAV_OF[name] || name;
    $$('[data-nav]').forEach((a) => { if (a.dataset.nav === navName) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
    if (v && v.show) v.show();
    document.title = 'Marvin Mind 5.0 · ' + TITLES[name];
    root.scrollTo(0, 0);
  }

  function start() {
    VIEWS.forEach((n) => { if (views[n] && views[n].init) views[n].init(); });
    root.addEventListener('hashchange', () => route(readHash()));
    route(readHash());
  }

  MU.router = { register: register, go: go, route: route, start: start };
})(typeof window !== 'undefined' ? window : globalThis);
