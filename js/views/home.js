/* Marvin's MU · vista Inicio: ficha de ejemplo con dos personas que tienen las mismas finanzas */
(function (root) {
  'use strict';
  const MU = root.MU;
  const { $, mxn } = MU.utils;
  const { chip, sealSVG } = MU.ui;
  const { BASE } = MU.config;
  const { evaluate } = MU.decision;

  function heroFicha() {
    const ana = evaluate(Object.assign({}, BASE), 'emp');
    const die = evaluate(Object.assign({}, BASE), 'free');
    const col = (name, sub, r) =>
      '<div><h4>' + name + '<br><span class="muted" style="font-weight:500">' + sub + '</span></h4>' +
      '<div class="v">' + (r.p * 100).toFixed(1) + ' %</div><p class="muted" style="font-size:12.5px;margin-top:2px">de probabilidad de pago</p>' +
      '<div class="s">' + chip(r.st, null, 'chip--sm') + '</div></div>';
    return '<article class="ficha" aria-label="Ficha de ejemplo: dos personas con las mismas finanzas">' +
      '<div class="ficha__top"><div><b>Ficha de decisión</b><br><small>Ejemplo · mismas finanzas, distinta forma de cobrar</small></div><span class="ficha__folio">EJEMPLO</span></div>' +
      '<div class="ficha__body"><div class="twinrow">' + col('Ana', 'cobra por nómina', ana) + col('Diego', 'cobra como freelancer', die) + '</div>' +
      '<p style="font-size:14.5px;color:var(--ink-2)">Ingreso de ' + mxn(BASE.ingreso) + ' al mes, ' + BASE.pagos + ' % de pagos a tiempo, ahorro de ' + BASE.colchon + ' meses y un monto de ' + mxn(BASE.monto) + '. Mismas finanzas, misma respuesta.</p></div>' +
      '<div class="ficha__foot">' + sealSVG(true, false) + '<p><b style="color:var(--ink)">Tu decisión depende de tus finanzas.</b><br>No de cómo cobras.</p></div></article>';
  }

  MU.router.register('panel', { init: () => { $('#heroFicha').innerHTML = heroFicha(); } });
})(typeof window !== 'undefined' ? window : globalThis);
