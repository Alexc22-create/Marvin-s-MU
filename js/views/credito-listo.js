/* Marvin's MU · paso 3 del crédito: comprobante, qué sigue y contrato firmado (imprimible) */
(function (root) {
  'use strict';
  const MU = root.MU;
  const { $, esc, mxn2, fechaLarga } = MU.utils;
  const { chip, sealSVG } = MU.ui;
  const V = MU.validators;
  const C = MU.state.credit;

  function stepHTML() {
    const d = C.data, o = C.offer, s = C.sched, sg = C.signed;
    const bank = V.bankOf(d.clabe), end = String(d.clabe).slice(-4);
    return '<section class="panel done no-print" aria-labelledby="done-title">' +
      '<div class="done__top">' + sealSVG(true, true) +
      '<div><h2 class="panel__title" id="done-title">¡Listo, ' + esc(d.nombres) + '!</h2>' +
      '<p class="hint" style="margin-top:4px">Firmaste el contrato el ' + fechaLarga(sg.at) + '.</p><div style="margin-top:8px">' + chip('ok', 'Crédito formalizado') + '</div></div></div>' +
      '<dl class="kv done__kv">' +
      '<dt>Contrato</dt><dd>' + esc(sg.id) + '</dd>' +
      '<dt>Decisión</dt><dd>' + esc(C.decision.folio) + '</dd>' +
      '<dt>Monto</dt><dd>' + mxn2(o.amt) + '</dd>' +
      '<dt>Pago mensual</dt><dd>' + mxn2(s.pay) + ' × ' + o.plazo + '</dd>' +
      '<dt>Primer pago</dt><dd>' + fechaLarga(C.firstPay) + '</dd>' +
      '<dt>Depósito en</dt><dd>' + (bank ? esc(bank) + ' ' : '') + '••••' + esc(end) + '</dd>' +
      '<dt>Huella ' + esc(sg.alg) + '</dt><dd><code>' + esc(sg.hash.slice(0, 20)) + '…</code></dd></dl>' +
      '<div class="actions"><button type="button" class="btn btn--gold" id="btnPrintSigned">Imprimir o guardar contrato en PDF</button>' +
      '<a class="btn btn--line" href="#panel">Volver al inicio</a>' +
      '<button type="button" class="btn btn--ghost" id="btnNew">Empezar otra solicitud</button></div></section>' +

      '<section class="panel no-print"><h2 class="panel__title">Qué sigue</h2>' +
      '<ol class="steps"><li><span>Verificamos tu firma y tus datos<small>Se hace al momento, con la huella del contrato.</small></span></li>' +
      '<li><span>Depositamos en tu cuenta ••••' + esc(end) + '<small>Dentro de 24 horas hábiles. En esta demostración no hay depósito real.</small></span></li>' +
      '<li><span>Tu primer pago de ' + mxn2(s.pay) + ' es el ' + fechaLarga(C.firstPay) + '<small>Puedes pagar antes sin comisión. Si algo no te convence, pide una revisión humana en <a class="link" href="#clientes">Ayuda</a>.</small></span></li></ol></section>' +

      '<section class="panel contractpanel" aria-label="Contrato firmado"><div class="contract-scroll" tabindex="0" role="region" aria-label="Contrato firmado">' + MU.creditContract.contractHTML(sg) + '</div></section>';
  }

  MU.credit.registerStep(3, {
    side: false,
    render: (box) => {
      box.innerHTML = stepHTML();
      $('#btnPrintSigned').addEventListener('click', () => root.print());
      $('#btnNew').addEventListener('click', () => MU.credit.reset());
    }
  });
})(typeof window !== 'undefined' ? window : globalThis);
