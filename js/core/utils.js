/* Marvin's MU · utilidades generales (DOM, formato, hash de integridad) */
(function (root) {
  'use strict';
  const MU = (root.MU = root.MU || {});

  const nf = new Intl.NumberFormat('es-MX');
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const mxn = (v) => '$' + nf.format(Math.round(v));
  const mxn2 = (v) => '$' + Number(v).toLocaleString('es-MX', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const pct = (v, d) => (v * 100).toFixed(d == null ? 0 : d) + ' %';
  const reduced = () => !!(root.matchMedia && root.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const fechaLarga = (d) => d.toLocaleDateString('es-MX', { day: 'numeric', month: 'long', year: 'numeric' });
  const fechaCorta = (d) => d.toLocaleDateString('es-MX', { day: '2-digit', month: '2-digit', year: 'numeric' });

  let toastTimer;
  function toast(msg) {
    const t = $('#toast');
    if (!t) return;
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove('show'), 3600);
  }

  /* Hash de integridad: SHA-256 si el navegador lo permite; si no, cyrb53 */
  function cyrb53(str) {
    let h1 = 0xdeadbeef, h2 = 0x41c6ce57;
    for (let i = 0, ch; i < str.length; i++) {
      ch = str.charCodeAt(i);
      h1 = Math.imul(h1 ^ ch, 2654435761);
      h2 = Math.imul(h2 ^ ch, 1597334677);
    }
    h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
    h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
    return (4294967296 * (2097151 & h2) + (h1 >>> 0)).toString(16);
  }
  function hashHex(str) {
    try {
      if (root.crypto && root.crypto.subtle && root.TextEncoder) {
        return root.crypto.subtle.digest('SHA-256', new TextEncoder().encode(str))
          .then((buf) => ({ alg: 'SHA-256', hex: Array.from(new Uint8Array(buf), (b) => ('0' + b.toString(16)).slice(-2)).join('') }))
          .catch(() => ({ alg: 'cyrb53', hex: cyrb53(str) }));
      }
    } catch (e) { /* cae al respaldo */ }
    return Promise.resolve({ alg: 'cyrb53', hex: cyrb53(str) });
  }

  MU.utils = { $, $$, esc, mxn, mxn2, pct, reduced, fechaLarga, fechaCorta, toast, cyrb53, hashHex };
  if (typeof module !== 'undefined' && module.exports) module.exports = MU.utils;
})(typeof window !== 'undefined' ? window : globalThis);
