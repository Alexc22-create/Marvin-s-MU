/* Marvin's MU · piezas visuales reutilizables: iconos, chips de estado y sello de oro */
(function (root) {
  'use strict';
  const MU = root.MU;
  const { reduced } = MU.utils;

  const svgi = (d, extra) => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"' + (extra || '') + '>' + d + '</svg>';
  const ICON = {
    ok: svgi('<circle cx="12" cy="12" r="9.5"/><path d="M7.5 12.5l3 3 6-7"/>'),
    cond: svgi('<path d="M12 3.5L22 20.5H2z"/><path d="M12 10v5M12 17.8v.2"/>'),
    no: svgi('<circle cx="12" cy="12" r="9.5"/><path d="M8.5 8.5l7 7M15.5 8.5l-7 7"/>'),
    info: svgi('<circle cx="12" cy="12" r="9.5"/><path d="M12 11v6M12 7.6v.2"/>'),
    tick: svgi('<path d="M5 12.5l4.5 4.5L19 7.5"/>'),
    bang: svgi('<path d="M12 6v8M12 17.6v.2"/>'),
    dash: svgi('<path d="M6 12h12"/>')
  };
  const LABEL = { ok: 'Aprobado', cond: 'Aprobado con condiciones', no: 'No aprobado', info: 'Informativo' };

  function chip(st, text, cls) {
    return '<span class="chip chip--' + st + (cls ? ' ' + cls : '') + '">' + (ICON[st] || '') + (text || LABEL[st]) + '</span>';
  }

  let sealN = 0;
  function sealSVG(ok, anim) {
    const id = 'sg' + (++sealN), pts = [], n = 18, cx = 40, cy = 40;
    for (let i = 0; i < n * 2; i++) {
      const a = (i / (n * 2)) * Math.PI * 2, r = i % 2 ? 33.5 : 38.5;
      pts.push((cx + r * Math.cos(a)).toFixed(1) + ',' + (cy + r * Math.sin(a)).toFixed(1));
    }
    return '<svg class="seal' + (anim && !reduced() ? ' anim' : '') + '" viewBox="0 0 80 80" role="img" aria-label="' + (ok ? 'Sello: todas las verificaciones pasaron' : 'Sello: requiere revisión humana') + '">' +
      '<defs><linearGradient id="' + id + '" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#F3DB9C"/><stop offset=".55" stop-color="#D4AF5A"/><stop offset="1" stop-color="#A9863A"/></linearGradient></defs>' +
      '<polygon points="' + pts.join(' ') + '" fill="' + (ok ? 'url(#' + id + ')' : '#FFF') + '" stroke="#A9863A" stroke-width="' + (ok ? 1 : 2.4) + '" stroke-dasharray="' + (ok ? '' : '5 3') + '"/>' +
      '<circle cx="40" cy="40" r="26" fill="none" stroke="' + (ok ? '#7E5F1A' : '#A9863A') + '" stroke-width="1.4"/>' +
      '<text x="40" y="38" text-anchor="middle" font-family="Bricolage Grotesque, sans-serif" font-weight="800" font-size="17" fill="' + (ok ? '#2A1B12' : '#7E5F1A') + '">MU</text>' +
      '<path d="' + (ok ? 'M30 50l7 7 14-15' : 'M40 47v9M40 60v.2') + '" fill="none" stroke="' + (ok ? '#2A1B12' : '#7E5F1A') + '" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  }

  MU.ui = { svgi, ICON, LABEL, chip, sealSVG };
})(typeof window !== 'undefined' ? window : globalThis);
