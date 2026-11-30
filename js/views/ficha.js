/* Marvin's MU · ficha de decisión (HTML). Sólo dibuja: la lógica vive en solicitud.js */
(function (root) {
  'use strict';
  const MU = root.MU;
  const { mxn } = MU.utils;
  const { ICON, chip, sealSVG } = MU.ui;
  const { UP, DN } = MU.config;

  function reasonLine(r, dir) {
    const txt = (dir > 0 ? UP : DN)[r.k];
    let note = '';
    if (dir < 0 && r.k === 'vol') note = '<br><small class="muted">Esto sólo pesa cuando el ahorro cubre menos de tres meses de gastos.</small>';
    return '<li><span class="mk ' + (dir > 0 ? 'mk--up' : 'mk--dn') + '" aria-hidden="true">' + (dir > 0 ? '+' : '−') + '</span><span><span class="sr">' + (dir > 0 ? 'A favor: ' : 'En contra: ') + '</span>' + txt + note + '</span></li>';
  }

  function planLine(a, ingreso) {
    const f = (v) => (a.k === 'ratio' ? mxn(v * ingreso * 12) : a.k === 'colchon' ? v.toFixed(1) + ' meses' : (v * 100).toFixed(0) + ' %');
    return '<li><span class="mk mk--up" aria-hidden="true">→</span><span>' + a.label + ': de <b>' + f(a.from) + '</b> a <b>' + f(a.to) + '</b> <small class="muted">(' + a.when + ')</small></span></li>';
  }

  function checkItem(state, title, sub) {
    return '<li><span class="ci ci--' + state + '">' + (state === 'ok' ? ICON.tick : state === 'warn' ? ICON.bang : ICON.dash) + '</span><span>' + title + (sub ? '<small>' + sub + '</small>' : '') + '</span></li>';
  }

  function appealDone(id) {
    return '<p class="chip chip--ok">' + ICON.ok + 'Solicitud de revisión ' + id + ' enviada</p> <a class="link" href="#clientes">Ver su estado</a>';
  }

  /** Bloque de continuación: sólo aparece si hay oferta (aprobado o aprobado con condiciones). */
  function continueBlock(r) {
    if (!r.offer) return '';
    return '<div class="ficha__cta"><button type="button" class="btn btn--gold" id="btnContinue">' + (r.st === 'ok' ? 'Continuar con mi crédito' : 'Aceptar la oferta y continuar') + '</button>' +
      '<small class="hint">Sigue: tus datos y el contrato. No cambia la decisión.</small></div>';
  }

  /** opts: { ingreso, caseId } */
  function render(r, opts) {
    const needHuman = r.st === 'no' && r.rec && !r.rec.reached;
    const sealOk = !r.twin.flip && !needHuman;
    const n = r.up.length + r.dn.length;
    const reasonsHTML = (r.st === 'ok'
      ? r.up.map((x) => reasonLine(x, 1)).concat(r.dn.slice(0, 1).map((x) => reasonLine(x, -1)))
      : r.dn.map((x) => reasonLine(x, -1)).concat(r.up.slice(0, 1).map((x) => reasonLine(x, 1)))).join('');
    let rec = '';
    if (r.rec) {
      rec = '<div><h4>Ruta de mejora</h4>' + (r.rec.reached
        ? '<p style="font-size:14px;margin-bottom:8px">Con estos cambios te aprobaríamos:</p><ul class="reasons">' + r.rec.plan.map((a) => planLine(a, opts.ingreso)).join('') + '</ul>'
        : '<p style="font-size:14px">Con los cambios que sí están a tu alcance no hay un camino corto hacia el «sí». Lo justo es que una persona revise tu caso.</p>') + '</div>';
    }
    const offer = r.offer
      ? '<div class="offer"><div><b>' + mxn(r.offer.amt) + '</b><span>monto' + (r.st === 'cond' ? ' máximo sugerido' : '') + '</span></div><div><b>' + (r.offer.apr * 100).toFixed(1) + ' %</b><span>tasa anual</span></div><div><b>' + mxn(r.offer.pay) + '</b><span>al mes, ' + r.offer.plazo + ' meses</span></div></div>'
      : '';
    const checks = [
      checkItem(r.twin.flip ? 'warn' : 'ok', 'Misma decisión sin importar cómo cobras',
        r.twin.flip ? 'Al probar tu caso con otra forma de cobrar la respuesta cambió, así que una persona lo revisará.' : 'Probamos tu caso como si cobraras de otra forma y la respuesta es la misma.'),
      checkItem(n ? 'ok' : 'na', n + ' razones en lenguaje claro', 'Hablan de tus finanzas, nunca de cómo cobras.'),
      r.st === 'ok'
        ? checkItem('na', 'Ruta de mejora', 'No hace falta: ya estás aprobado.')
        : checkItem(r.rec && r.rec.reached ? 'ok' : 'warn', r.rec && r.rec.reached ? 'Ruta de mejora encontrada' : 'Ruta de mejora: sin camino corto', r.rec && r.rec.reached ? 'Son los cambios más pequeños que llevarían al «sí».' : 'Una persona puede revisar tu caso.'),
      checkItem('ok', 'Revisión humana disponible', 'Respondemos en 48 horas.')
    ].join('');
    const appeal = r.st !== 'ok'
      ? '<div id="appealBox">' + (opts.caseId ? appealDone(opts.caseId)
        : '<button type="button" class="btn btn--line" id="btnAppeal">Pedir revisión humana</button><div id="appealForm" hidden style="margin-top:12px"><label class="lab" for="appealTxt">¿Qué quieres que revise la persona? (opcional)<textarea class="inp" id="appealTxt" maxlength="240" placeholder="Por ejemplo: mi ingreso subió este mes."></textarea></label><button type="button" class="btn btn--gold btn--sm" id="btnAppealSend" style="margin-top:8px">Enviar solicitud de revisión</button></div>') + '</div>'
      : '';
    return '<article class="ficha" id="ficha" aria-label="Ficha de decisión">' +
      '<div class="ficha__top"><div><b>Ficha de decisión</b><br><small>Marvin Mind · Tu solicitud</small></div><span class="ficha__folio" id="folio">MM5-······</span></div>' +
      '<div class="ficha__body">' +
      '<div class="ficha__who">' + chip(r.st) + '<span class="muted" style="font-size:13px">' + new Date().toLocaleDateString('es-MX', { day: 'numeric', month: 'long', year: 'numeric' }) + '</span></div>' +
      '<div><div class="ficha__big">' + (r.p * 100).toFixed(1) + ' %<small>de probabilidad de pago puntual</small></div></div>' +
      offer + continueBlock(r) +
      '<div><h4>Qué pesó en la decisión</h4><ul class="reasons">' + reasonsHTML + '</ul></div>' + rec +
      '<div class="ficha__perf"></div><div><h4>Verificaciones de la ficha</h4><ul class="checks">' + checks + '</ul></div>' +
      appeal + '</div>' +
      '<div class="ficha__foot">' + sealSVG(sealOk, true) + '<p>' + (sealOk ? '<b style="color:var(--ink)">Todas las verificaciones pasaron.</b>' : '<b style="color:var(--ink)">Se recomienda revisión humana.</b>') + '<br>Huella <span id="algo">SHA-256</span>: <code id="hash">calculando…</code></p></div></article>';
  }

  MU.ficha = { render: render, appealDone: appealDone };
})(typeof window !== 'undefined' ? window : globalThis);
