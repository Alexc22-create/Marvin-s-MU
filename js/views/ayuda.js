/* Marvin's MU · vista Ayuda: encuesta corta y estado de las solicitudes de revisión humana */
(function (root) {
  'use strict';
  const MU = root.MU;
  const { $, esc, toast } = MU.utils;
  const { chip } = MU.ui;
  const { X } = MU.state;

  const QS = [
    { k: 'c', t: '¿Qué tan clara te pareció la decisión?' },
    { k: 'f', t: '¿Sentiste que te trataron con justicia?' },
    { k: 'e', t: '¿Qué tan fácil fue el trámite?' }
  ];
  let thanked = false;

  function caseHTML(c) {
    return '<li class="case"><div class="case__top"><span><code>' + c.id + '</code> · ' + new Date(c.t).toLocaleDateString('es-MX', { day: 'numeric', month: 'long' }) + '</span>' + chip('info', c.status, 'chip--sm') + '</div>' +
      '<div style="font-size:13.5px;color:var(--ink-2)">Una persona está revisando tu caso. Te responderemos en 48 horas con una razón por escrito.' + (c.txt ? '<br>Tu nota: «' + esc(c.txt) + '»' : '') + '</div></li>';
  }

  function render() {
    const cases = X.cases.slice().reverse();
    $('#custBox').innerHTML =
      '<div class="cols">' +
      (thanked
        ? '<div class="panel"><h2 class="panel__title">Gracias por tu opinión</h2><p class="hint" style="margin-top:6px">Nos ayuda a que las decisiones sean más claras y justas.</p><button type="button" class="btn btn--line btn--sm" id="btnAgain" style="margin-top:14px">Responder de nuevo</button></div>'
        : '<form class="panel" id="satForm" novalidate><h2 class="panel__title">Encuesta de 30 segundos</h2><p class="hint">Responde pensando en la ficha que viste.</p>' +
          QS.map((q) =>
            '<fieldset class="q" style="border:0;border-top:1px solid var(--line);margin:0;padding:14px 0"><legend style="padding:0;font-weight:600;font-size:14.5px">' + q.t + '</legend><div class="stars">' +
            [1, 2, 3, 4, 5].map((v) => '<label><input type="radio" name="q-' + q.k + '" value="' + v + '"><span>' + v + '</span></label>').join('') + '</div><div class="hint" style="display:flex;justify-content:space-between;max-width:290px;margin-top:4px"><span>Nada</span><span>Muchísimo</span></div></fieldset>').join('') +
          '<button class="btn btn--gold" type="submit" style="margin-top:6px">Enviar respuesta</button></form>') +
      '<div class="panel"><h2 class="panel__title">Tus solicitudes de revisión</h2>' +
      (cases.length ? '<ul class="cases" id="cases" style="margin-top:12px">' + cases.map(caseHTML).join('') + '</ul>'
        : '<p class="hint" style="margin-top:6px">Todavía no has pedido ninguna revisión. Si una decisión no te convence, puedes pedirla desde tu ficha, en <a class="link" href="#solicitud">Solicitar</a>.</p>') + '</div></div>' +

      '<section class="section" aria-labelledby="h-rh"><h2 id="h-rh">Cómo funciona la revisión humana</h2>' +
      '<ol class="steps" style="margin-top:20px;max-width:640px">' +
      '<li><span>Pides la revisión desde tu ficha<small>Puedes explicar qué debe mirarse. Es opcional.</small></span></li>' +
      '<li><span>Una persona revisa tu caso<small>Ve tus finanzas y la decisión del modelo, no cómo cobras.</small></span></li>' +
      '<li><span>Te respondemos en 48 horas<small>Mantiene o cambia la decisión y te deja la razón por escrito.</small></span></li></ol></section>';
    const f = $('#satForm');
    if (f) f.addEventListener('submit', (e) => {
      e.preventDefault();
      const r = {};
      for (const q of QS) {
        const el = $('input[name="q-' + q.k + '"]:checked');
        if (!el) { toast('Responde las tres preguntas para enviar.'); return; }
        r[q.k] = Number(el.value);
      }
      X.sat.push(r); thanked = true; toast('Gracias por tu opinión.'); render();
    });
    const again = $('#btnAgain');
    if (again) again.addEventListener('click', () => { thanked = false; render(); });
  }

  MU.router.register('clientes', { show: render });
})(typeof window !== 'undefined' ? window : globalThis);
