/* Marvin's MU · vista Tu crédito: asistente de tres pasos (datos → contrato → listo).
   Aquí vive el controlador; cada paso se registra desde su propio archivo con MU.credit.registerStep. */
(function (root) {
  'use strict';
  const MU = root.MU;
  const { $, mxn2, toast } = MU.utils;
  const { ICON, chip, sealSVG } = MU.ui;
  const { addMonths, schedule, cat } = MU.finance;
  const { S, credit: C } = MU.state;

  const STEPS = [
    { n: 1, t: 'Tus datos', title: 'Completa tus datos', lead: 'Con esto preparamos tu contrato. No cambian la decisión que ya recibiste.' },
    { n: 2, t: 'Contrato', title: 'Revisa y firma tu contrato', lead: 'Lee las condiciones, confirma que estás de acuerdo y firma.' },
    { n: 3, t: 'Listo', title: 'Tu crédito quedó formalizado', lead: 'Guarda tu comprobante. Esto es una demostración: no hubo ningún depósito real.' }
  ];
  const steps = {};

  /** Cada paso: { render(box) -> void, side: true|false } */
  function registerStep(n, impl) { steps[n] = impl; }

  /** Hay un crédito en trámite si ya se aceptó una oferta. */
  function guard() {
    return C.offer ? '' : 'Primero necesitas una decisión aprobada. Pídela aquí.';
  }

  /** Acepta la oferta de la ficha vigente y abre el asistente. */
  function begin() {
    const r = S.last;
    if (!r || !r.offer || S.stale) { toast('Pide una decisión nueva para continuar.'); return; }
    const o = r.offer;
    C.offer = { amt: o.amt, apr: o.apr, plazo: o.plazo, requested: r.f.monto };
    C.decision = { st: r.st, p: r.p, folio: S.folio || 'MM5-······', date: new Date() };
    C.firstPay = addMonths(new Date(), 1);
    C.sched = schedule(o.amt, o.apr, o.plazo, C.firstPay);
    C.cat = cat(o.amt, C.sched.pay, o.plazo, C.sched.lastPay);
    C.accepted = {}; C.signed = null; C.step = 1;
    MU.router.go('credito');
  }

  function stepperHTML() {
    return STEPS.map((s) => {
      const st = s.n < C.step ? 'is-done' : s.n === C.step ? 'is-current' : '';
      return '<li class="' + st + '"' + (s.n === C.step ? ' aria-current="step"' : '') + '><span class="stepper__n">' + (s.n < C.step ? ICON.tick : s.n) + '</span><span class="stepper__t">' + s.t + '</span></li>';
    }).join('');
  }

  /** Resumen de la oferta, a un lado en los pasos 1 y 2 */
  function sideHTML() {
    const o = C.offer, s = C.sched;
    return '<aside class="ficha" aria-label="Resumen de tu oferta">' +
      '<div class="ficha__top"><div><b>Tu oferta</b><br><small>Decisión Marvin Mind</small></div><span class="ficha__folio">' + C.decision.folio + '</span></div>' +
      '<div class="ficha__body">' +
      '<div class="ficha__who">' + chip(C.decision.st) + '<a class="link" href="#solicitud" style="font-size:13.5px">Cambiar condiciones</a></div>' +
      '<div class="offer"><div><b>' + mxn2(o.amt) + '</b><span>monto</span></div><div><b>' + (o.apr * 100).toFixed(1) + ' %</b><span>tasa anual fija</span></div><div><b>' + mxn2(s.pay) + '</b><span>al mes, ' + o.plazo + ' meses</span></div></div>' +
      '<dl class="kv">' +
      '<dt>Total a pagar</dt><dd>' + mxn2(s.totalPay) + '</dd>' +
      '<dt>Intereses</dt><dd>' + mxn2(s.totalInterest) + '</dd>' +
      '<dt>CAT ilustrativo</dt><dd>' + (C.cat * 100).toFixed(1) + ' %</dd>' +
      '<dt>Comisiones</dt><dd>$0.00</dd>' +
      '<dt>Primer pago</dt><dd>' + MU.utils.fechaLarga(C.firstPay) + '</dd></dl>' +
      (o.requested !== o.amt ? '<p class="hint">Pediste ' + mxn2(o.requested) + '; esta es la oferta aprobada con condiciones.</p>' : '') +
      '</div>' +
      '<div class="ficha__foot">' + sealSVG(true, false) + '<p><b style="color:var(--ink)">Tu decisión no cambia</b><br>con los datos que llenes aquí.</p></div></aside>';
  }

  function render() {
    const meta = STEPS[C.step - 1], impl = steps[C.step];
    $('#creditTitle').textContent = meta.title;
    $('#creditLead').textContent = meta.lead;
    $('#stepper').innerHTML = stepperHTML();
    const box = $('#creditBox');
    if (!impl) { box.innerHTML = ''; return; }
    box.innerHTML = impl.side === false
      ? '<div class="stage" id="stage"></div>'
      : '<div class="cols"><div id="stage"></div><div class="sticky no-print" id="side">' + sideHTML() + '</div></div>';
    impl.render($('#stage'));
  }

  /** Cambia de paso y deja el foco en el título para lectores de pantalla */
  function setStep(n) {
    C.step = n;
    render();
    root.scrollTo(0, 0);
    const h = $('#creditTitle'); if (h) h.focus({ preventScroll: true });
  }

  /** Avanza al paso siguiente si ya existe */
  function next() { if (steps[C.step + 1]) setStep(C.step + 1); }
  function back() { if (C.step > 1) setStep(C.step - 1); }

  /** Borra el trámite (incluidos los datos personales) y regresa a Solicitar */
  function reset() {
    Object.assign(C, { step: 1, offer: null, decision: null, sched: null, cat: null, firstPay: null, data: {}, accepted: {}, signed: null });
    MU.router.go('solicitud');
  }

  MU.credit = { reset: reset, begin: begin, setStep: setStep, next: next, back: back, registerStep: registerStep, render: render };
  MU.router.register('credito', {
    guard: guard,
    fallback: 'solicitud',
    show: () => { render(); const h = $('#creditTitle'); if (h) h.focus({ preventScroll: true }); }
  });
})(typeof window !== 'undefined' ? window : globalThis);
