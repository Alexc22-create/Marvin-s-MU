/* Marvin's MU · paso 2 del crédito: contrato con los datos del solicitante, tabla de amortización,
   consentimientos y firma (nombre escrito + firma dibujada). Es un modelo de demostración sin validez legal. */
(function (root) {
  'use strict';
  const MU = root.MU;
  const { $, esc, mxn2, fechaLarga, fechaCorta, hashHex, toast } = MU.utils;
  const { sealSVG } = MU.ui;
  const { FUENTES, DESTINOS } = MU.config;
  const V = MU.validators;
  const C = MU.state.credit;

  const fullName = (d) => [d.nombres, d.apPat, d.apMat].filter(Boolean).join(' ');
  const last4 = (clabe) => String(clabe || '').slice(-4);

  /** Texto del contrato. `sig` (opcional) = firma ya registrada { id, at, name, img, hash, alg }. */
  function contractHTML(sig) {
    const d = C.data, o = C.offer, s = C.sched, who = esc(fullName(d));
    const bank = V.bankOf(d.clabe);
    const row = (k, v) => '<tr><th scope="row">' + k + '</th><td>' + v + '</td></tr>';
    const clause = (n, t, body) => '<li><b>' + n + '. ' + t + '.</b> ' + body + '</li>';
    const sigBlock = sig
      ? (sig.img ? '<img class="contract__sigimg" src="' + sig.img + '" alt="Firma dibujada de ' + who + '">' : '<p class="contract__typed">' + esc(sig.name) + '</p>') +
        '<p class="contract__sigmeta">Firmado electrónicamente el ' + fechaLarga(sig.at) + '<br>Huella ' + esc(sig.alg) + ': <code>' + esc(sig.hash.slice(0, 24)) + '…</code></p>'
      : '<p class="contract__pending">Pendiente de firma</p>';
    return '<article class="contract" id="contractDoc" aria-labelledby="ct-title">' +
      '<header class="contract__head"><span class="brand__mark" aria-hidden="true">MU</span><div><b>Marvin\'s MU</b><br><small>Marvin Mind 5.0</small></div>' +
      '<span class="contract__demo">Modelo de demostración · sin validez legal</span></header>' +
      '<h2 id="ct-title">Contrato de crédito simple personal</h2>' +
      '<p class="contract__meta">Contrato No. <b>' + (sig ? esc(sig.id) : 'BORRADOR') + '</b> · Decisión <b>' + esc(C.decision.folio) + '</b> · ' + fechaLarga(sig ? sig.at : C.decision.date) + '</p>' +
      '<p>Contrato de crédito simple personal que celebran, por una parte, <b>Marvin\'s MU</b>, empresa ficticia (en adelante «la Acreditante») y, por la otra, <b>' + who + '</b>, con CURP ' + esc(d.curp) + ', RFC ' + esc(d.rfc) +
      ', domicilio en ' + esc(d.calle) + ', col. ' + esc(d.colonia) + ', C.P. ' + esc(d.cp) + ', ' + esc(d.municipio) + ', ' + esc(d.estado) + ', correo ' + esc(d.email) + ' y celular ' + esc(d.tel) + ' (en adelante «la Persona Acreditada»), conforme a las siguientes condiciones y cláusulas.</p>' +
      '<h3>Resumen de condiciones</h3>' +
      '<table class="contract__sum"><tbody>' +
      row('Monto del crédito', mxn2(o.amt)) +
      row('Tasa de interés anual fija', (o.apr * 100).toFixed(1) + ' %') +
      row('CAT ilustrativo (sin IVA)', (C.cat * 100).toFixed(1) + ' %') +
      row('Plazo', o.plazo + ' meses') +
      row('Pago mensual', mxn2(s.pay)) +
      row('Primer pago', fechaLarga(C.firstPay)) +
      row('Total de intereses', mxn2(s.totalInterest)) +
      row('Total a pagar', mxn2(s.totalPay)) +
      row('Comisiones (apertura, administración y pago anticipado)', '$0.00') +
      row('Destino del crédito', esc(DESTINOS[d.destino] || '')) +
      row('Cuenta de depósito', 'CLABE terminación ' + esc(last4(d.clabe)) + (bank ? ' · ' + esc(bank) : '')) +
      '</tbody></table>' +
      '<h3>Declaraciones</h3>' +
      '<ol class="contract__decl"><li>La Acreditante declara que es una empresa ficticia creada para un prototipo y que este documento es un modelo sin validez legal.</li>' +
      '<li>La Persona Acreditada declara que los datos de este contrato son ciertos, que es mayor de edad y que la cuenta de depósito es de su titularidad. Su principal fuente de ingreso es: ' + esc(FUENTES[d.fuente] || '') + '; su ocupación es ' + esc(d.ocupacion) + '.</li></ol>' +
      '<h3>Cláusulas</h3>' +
      '<ol class="contract__clauses">' +
      clause('Primera', 'Objeto', 'La Acreditante pone a disposición de la Persona Acreditada un crédito por ' + mxn2(o.amt) + ', que se destinará a: ' + esc((DESTINOS[d.destino] || '').toLowerCase()) + '.') +
      clause('Segunda', 'Disposición', 'El monto se depositaría en una sola exhibición en la cuenta con CLABE terminación ' + esc(last4(d.clabe)) + ', dentro de las 24 horas hábiles posteriores a la firma. En esta demostración no se realiza ningún depósito.') +
      clause('Tercera', 'Pagos', 'La Persona Acreditada pagará ' + o.plazo + ' mensualidades de ' + mxn2(s.pay) + ', la primera el ' + fechaLarga(C.firstPay) + ' y las siguientes el mismo día de cada mes, según el Anexo A. El último pago es de ' + mxn2(s.lastPay) + ' por ajuste de redondeo.') +
      clause('Cuarta', 'Intereses', 'El crédito genera una tasa fija de ' + (o.apr * 100).toFixed(1) + ' % anual sobre saldo insoluto, calculada cada mes (tasa anual entre 12). El CAT ilustrativo de ' + (C.cat * 100).toFixed(1) + ' % es sólo informativo y no incluye IVA.') +
      clause('Quinta', 'Pagos anticipados', 'La Persona Acreditada puede pagar antes sin penalización ni comisión. El pago anticipado se aplica a capital y reduce los intereses futuros.') +
      clause('Sexta', 'Retrasos', 'En esta demostración no se genera ningún cargo por retraso. En un producto real, esta cláusula fijaría su monto y su forma de cálculo.') +
      clause('Séptima', 'Decisión automatizada y revisión humana', 'La Persona Acreditada fue informada de que la aprobación se tomó con un modelo automatizado a partir de siete datos financieros, sin considerar la forma en que cobra, y de que puede pedir en cualquier momento, desde la sección Ayuda, que una persona revise la decisión; la respuesta se da en 48 horas.') +
      clause('Octava', 'Datos personales', 'Los datos se usan sólo para elaborar este contrato y depositar el crédito. En esta demostración no se envían a ningún servidor ni se conservan al cerrar la página.') +
      clause('Novena', 'Firma electrónica', 'Al firmar, la Persona Acreditada manifiesta su conformidad con todo el contenido. El contrato queda identificado con una huella calculada sobre su texto, la fecha y el nombre de quien firma.') +
      clause('Décima', 'Jurisdicción', 'No aplica en esta demostración.') +
      '</ol>' +
      '<div class="contract__sign"><div><p class="contract__who">La Acreditante</p><div class="contract__seal">' + sealSVG(true, false) + '</div><p class="contract__line">Marvin\'s MU · Marvin Mind 5.0</p></div>' +
      '<div><p class="contract__who">La Persona Acreditada</p><div class="contract__sigbox">' + sigBlock + '</div><p class="contract__line">' + who + '</p></div></div>' +
      '<section class="contract__annex"><h3>Anexo A · Tabla de amortización</h3><div class="tblwrap"><table class="contract__tbl"><thead><tr><th scope="col">No.</th><th scope="col">Fecha</th><th scope="col">Pago</th><th scope="col">Capital</th><th scope="col">Interés</th><th scope="col">Saldo</th></tr></thead><tbody>' +
      s.rows.map((r) => '<tr><td>' + r.n + '</td><td>' + fechaCorta(r.date) + '</td><td>' + mxn2(r.pay) + '</td><td>' + mxn2(r.capital) + '</td><td>' + mxn2(r.interest) + '</td><td>' + mxn2(r.balance) + '</td></tr>').join('') +
      '</tbody><tfoot><tr><th scope="row" colspan="2">Totales</th><td>' + mxn2(s.totalPay) + '</td><td>' + mxn2(o.amt) + '</td><td>' + mxn2(s.totalInterest) + '</td><td></td></tr></tfoot></table></div></section>' +
      '</article>';
  }

  /* ---------- lienzo de firma ---------- */
  function createPad(canvas) {
    const ctx = canvas.getContext('2d');
    const ratio = root.devicePixelRatio || 1, w = canvas.clientWidth, h = canvas.clientHeight;
    canvas.width = Math.round(w * ratio); canvas.height = Math.round(h * ratio);
    ctx.scale(ratio, ratio);
    ctx.lineWidth = 2.4; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.strokeStyle = '#2A1B12';
    const pad = { ink: false, clear: () => { ctx.clearRect(0, 0, w, h); pad.ink = false; }, dataURL: () => canvas.toDataURL('image/png') };
    let drawing = false, last = null;
    const pos = (e) => { const r = canvas.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
    canvas.addEventListener('pointerdown', (e) => {
      drawing = true; last = pos(e); canvas.setPointerCapture(e.pointerId);
      ctx.beginPath(); ctx.arc(last.x, last.y, 1.1, 0, Math.PI * 2); ctx.fillStyle = '#2A1B12'; ctx.fill();
      pad.ink = true; canvas.dispatchEvent(new Event('ink'));
    });
    canvas.addEventListener('pointermove', (e) => {
      if (!drawing) return;
      const p = pos(e);
      ctx.beginPath(); ctx.moveTo(last.x, last.y); ctx.lineTo(p.x, p.y); ctx.stroke(); last = p;
    });
    ['pointerup', 'pointercancel', 'pointerleave'].forEach((t) => canvas.addEventListener(t, () => { drawing = false; }));
    return pad;
  }

  /* ---------- paso 2 ---------- */
  function stepHTML() {
    const d = C.data;
    return '<section class="panel contractpanel" aria-labelledby="ct-title">' +
      '<div class="contract__bar no-print"><span class="hint">Lee el contrato completo. Puedes desplazarte dentro del recuadro.</span>' +
      '<button type="button" class="btn btn--line btn--sm" id="btnPrint">Imprimir o guardar en PDF</button></div>' +
      '<div class="contract-scroll" tabindex="0" role="region" aria-label="Texto del contrato">' + contractHTML(null) + '</div></section>' +
      '<form class="panel no-print" id="signForm" novalidate aria-labelledby="sign-title" style="margin-top:20px">' +
      '<h2 class="panel__title" id="sign-title">Confirma y firma</h2>' +
      '<div class="errsum" id="signErrsum" role="alert" tabindex="-1" hidden></div>' +
      '<div class="opts">' +
      '<label class="chk"><input type="checkbox" id="ck-read" data-k="read"><span>He leído el contrato y la tabla de amortización (Anexo A).</span></label>' +
      '<label class="chk"><input type="checkbox" id="ck-data" data-k="data"><span>Autorizo usar mis datos para elaborar el contrato y depositar mi crédito.</span></label>' +
      '<label class="chk"><input type="checkbox" id="ck-human" data-k="human"><span>Sé que la decisión fue automatizada y que puedo pedir que una persona la revise.</span></label></div>' +
      '<div class="fld" style="margin-top:18px"><label for="signName">Escribe tu nombre completo</label>' +
      '<input class="inp" id="signName" autocomplete="off" aria-describedby="h-signName e-signName" value="' + esc(C.accepted.name || '') + '">' +
      '<small class="hint" id="h-signName">Debe coincidir con: <b>' + esc(fullName(d)) + '</b></small><small class="fld__err" id="e-signName" aria-live="polite"></small></div>' +
      '<div class="fld" style="margin-top:14px"><span class="fld__lab" id="sig-lab" style="font-size:14px;font-weight:600">Tu firma</span>' +
      '<canvas id="sigPad" class="sigpad" aria-labelledby="sig-lab" aria-describedby="h-sig e-sig" role="img"></canvas>' +
      '<div class="sigpad__row"><small class="hint" id="h-sig">Dibújala con el dedo o el mouse.</small><button type="button" class="btn btn--ghost btn--sm" id="sigClear">Borrar firma</button></div>' +
      '<label class="chk" style="margin-top:6px"><input type="checkbox" id="ck-typed" data-k="typed"><span>Prefiero firmar sólo con mi nombre escrito.</span></label>' +
      '<small class="fld__err" id="e-sig" aria-live="polite"></small></div>' +
      '<div class="actions"><button type="submit" class="btn btn--gold btn--lg" id="btnSign">Firmar y formalizar mi crédito</button>' +
      '<button type="button" class="btn btn--ghost" id="btnBack">Editar mis datos</button></div></form>';
  }

  function bind() {
    const pad = createPad($('#sigPad'));
    const setErr = (id, msg) => { $('#e-' + id).textContent = msg || ''; const el = $('#' + (id === 'sig' ? 'sigPad' : id)); if (msg) el.setAttribute('aria-invalid', 'true'); else el.removeAttribute('aria-invalid'); };
    $('#sigPad').addEventListener('ink', () => setErr('sig', ''));
    $('#sigClear').addEventListener('click', () => pad.clear());
    $('#btnBack').addEventListener('click', () => MU.credit.back());
    $('#btnPrint').addEventListener('click', () => root.print());
    $('#signName').addEventListener('input', () => { C.accepted.name = $('#signName').value; setErr('signName', ''); });
    $('#signForm').addEventListener('click', (e) => { const b = e.target.closest('[data-focus]'); if (b) { const t = $('#' + b.dataset.focus); if (t) t.focus(); } });
    $('#signForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const bad = [];
      const need = [['ck-read', 'Confirma que leíste el contrato.'], ['ck-data', 'Autoriza el uso de tus datos para continuar.'], ['ck-human', 'Confirma que conoces tu derecho a revisión humana.']];
      need.forEach((n) => { const el = $('#' + n[0]); if (!el.checked) { el.setAttribute('aria-invalid', 'true'); bad.push({ id: n[0], label: n[1] }); } else el.removeAttribute('aria-invalid'); });
      const typed = $('#signName').value.trim();
      if (V.normalizeName(typed) !== V.normalizeName(fullName(C.data))) { setErr('signName', 'El nombre debe coincidir con el de tus datos.'); bad.push({ id: 'signName', label: 'Escribe tu nombre completo igual que en tus datos.' }); } else setErr('signName', '');
      if (!pad.ink && !$('#ck-typed').checked) { setErr('sig', 'Dibuja tu firma o elige firmar sólo con tu nombre escrito.'); bad.push({ id: 'sigPad', label: 'Dibuja tu firma o elige firmar con tu nombre escrito.' }); } else setErr('sig', '');
      const box = $('#signErrsum');
      if (bad.length) {
        box.innerHTML = '<b>' + (bad.length === 1 ? 'Falta 1 paso' : 'Faltan ' + bad.length + ' pasos') + ' para firmar</b><ul>' + bad.map((b) => '<li><button type="button" data-focus="' + b.id + '">' + esc(b.label) + '</button></li>').join('') + '</ul>';
        box.hidden = false; box.focus(); return;
      }
      box.hidden = true;
      sign(typed, pad.ink ? pad.dataURL() : null);
    });
  }

  /** Registra la firma: calcula la huella del contrato y pasa al comprobante. */
  function sign(name, img) {
    const btn = $('#btnSign'); btn.disabled = true;
    const at = new Date();
    const text = $('#contractDoc').textContent.replace(/\s+/g, ' ').trim();
    hashHex(text + '|' + at.toISOString() + '|' + MU.validators.normalizeName(name)).then((h) => {
      C.signed = { id: 'CR-' + h.hex.slice(0, 6).toUpperCase(), at: at, name: name, img: img, hash: h.hex, alg: h.alg };
      toast('Contrato firmado.');
      MU.credit.next();
    });
  }

  MU.credit.registerStep(2, { render: (box) => { box.innerHTML = stepHTML(); bind(); } });
  MU.creditContract = { contractHTML: contractHTML };
})(typeof window !== 'undefined' ? window : globalThis);
