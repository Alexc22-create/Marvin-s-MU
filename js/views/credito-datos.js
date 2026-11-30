/* Marvin's MU · paso 1 del crédito: formulario de datos personales, domicilio, ocupación y cuenta de depósito */
(function (root) {
  'use strict';
  const MU = root.MU;
  const { $, esc, toast } = MU.utils;
  const { ESTADOS, FUENTES, DESTINOS } = MU.config;
  const V = MU.validators;
  const C = MU.state.credit;

  const NOMBRE_RE = /^[\p{L}][\p{L}\s'.\-]*$/u;
  const nombre = (v) => V.required(v) || (NOMBRE_RE.test(String(v).trim()) ? '' : 'Usa sólo letras.');
  const texto = (v) => V.required(v);
  const opcion = (v) => (v ? '' : 'Elige una opción.');
  const mayusculas = (v) => String(v).toUpperCase().replace(/\s+/g, '');

  /* Definición de campos: k = clave en C.data; check(valor) -> mensaje | '' ; norm(valor) -> valor guardado */
  const GROUPS = [
    { title: 'Datos personales', fields: [
      { k: 'nombres', label: 'Nombre(s)', ac: 'given-name', max: 60, check: nombre },
      { k: 'apPat', label: 'Apellido paterno', ac: 'family-name', max: 40, check: nombre },
      { k: 'apMat', label: 'Apellido materno', opt: true, ac: 'off', max: 40, check: (v) => (String(v).trim() ? nombre(v) : '') },
      { k: 'nacimiento', label: 'Fecha de nacimiento', type: 'date', ac: 'bday', check: (v) => V.adult(v) },
      { k: 'curp', label: 'CURP', ac: 'off', max: 18, up: true, hint: '18 caracteres. Está en tu acta de nacimiento.', check: V.curp, norm: mayusculas },
      { k: 'rfc', label: 'RFC con homoclave', ac: 'off', max: 13, up: true, hint: '13 caracteres, persona física.', check: V.rfc, norm: mayusculas },
      { k: 'tel', label: 'Celular', type: 'tel', im: 'numeric', ac: 'tel-national', max: 14, hint: '10 dígitos.', check: V.phone, norm: V.digits },
      { k: 'email', label: 'Correo electrónico', type: 'email', ac: 'email', max: 80, check: V.email }
    ] },
    { title: 'Domicilio', fields: [
      { k: 'calle', label: 'Calle y número', ac: 'address-line1', max: 80, full: true, check: texto },
      { k: 'colonia', label: 'Colonia', ac: 'off', max: 60, check: texto },
      { k: 'cp', label: 'Código postal', im: 'numeric', ac: 'postal-code', max: 5, check: V.postal, norm: V.digits },
      { k: 'municipio', label: 'Municipio o alcaldía', ac: 'address-level2', max: 60, check: texto },
      { k: 'estado', label: 'Estado', type: 'select', opts: ESTADOS.map((e) => [e, e]), check: opcion }
    ] },
    { title: 'Ocupación y destino del crédito', fields: [
      { k: 'ocupacion', label: 'Ocupación u oficio', ac: 'organization-title', max: 60, check: texto },
      { k: 'fuente', label: 'Principal fuente de ingreso', type: 'select', opts: Object.keys(FUENTES).map((k) => [k, FUENTES[k]]), check: opcion },
      { k: 'destino', label: 'Para qué usarás el crédito', type: 'select', opts: Object.keys(DESTINOS).map((k) => [k, DESTINOS[k]]), full: true, check: opcion }
    ] },
    { title: 'Cuenta para recibir el depósito', fields: [
      { k: 'clabe', label: 'CLABE interbancaria', im: 'numeric', ac: 'off', max: 22, full: true, hint: '18 dígitos. La encuentras en tu app o estado de cuenta.', check: V.clabe, norm: V.digits },
      { k: 'titular', label: 'La cuenta está a mi nombre', type: 'checkbox', full: true, check: (v) => (v ? '' : 'Debes confirmar que la cuenta es tuya.') }
    ] }
  ];
  const ALL = GROUPS.reduce((a, g) => a.concat(g.fields), []);

  /* Datos de ejemplo, claramente ficticios (la CLABE lleva su dígito verificador correcto) */
  const EJEMPLO = {
    nombres: 'Juan', apPat: 'Pérez', apMat: 'López', nacimiento: '1990-01-01', curp: 'PELJ900101HMSRPN09', rfc: 'PELJ900101AB1',
    tel: '5512345678', email: 'juan.perez@example.com', calle: 'Calle Ejemplo 123', colonia: 'Juárez', cp: '06600', municipio: 'Cuauhtémoc',
    estado: 'Ciudad de México', ocupacion: 'Profesional independiente', fuente: 'honorarios', destino: 'equipo',
    clabe: V.clabeWithCheck('01218000011835971'), titular: true
  };

  function maxBirth() { const d = new Date(); d.setFullYear(d.getFullYear() - 18); return d.toISOString().slice(0, 10); }

  function fieldHTML(f) {
    const val = C.data[f.k];
    const id = 'c-' + f.k, desc = (f.hint ? 'h-' + f.k + ' ' : '') + 'e-' + f.k;
    const err = '<small class="fld__err" id="e-' + f.k + '" aria-live="polite"></small>';
    if (f.type === 'checkbox') {
      return '<div class="fld fld--full"><label class="chk"><input type="checkbox" id="' + id + '" data-k="' + f.k + '"' + (val ? ' checked' : '') + ' aria-describedby="e-' + f.k + '"><span>' + f.label + '</span></label>' + err + '</div>';
    }
    let control;
    if (f.type === 'select') {
      control = '<select class="inp" id="' + id + '" data-k="' + f.k + '" aria-describedby="' + desc + '"><option value="">Elige…</option>' +
        f.opts.map((o) => '<option value="' + esc(o[0]) + '"' + (val === o[0] ? ' selected' : '') + '>' + esc(o[1]) + '</option>').join('') + '</select>';
    } else {
      control = '<input class="inp" id="' + id + '" data-k="' + f.k + '" type="' + (f.type || 'text') + '"' +
        (f.im ? ' inputmode="' + f.im + '"' : '') + (f.ac ? ' autocomplete="' + f.ac + '"' : '') + (f.max ? ' maxlength="' + f.max + '"' : '') +
        (f.type === 'date' ? ' max="' + maxBirth() + '" min="1920-01-01"' : '') + (f.up ? ' spellcheck="false" autocapitalize="characters"' : '') +
        ' value="' + esc(val == null ? '' : val) + '" aria-describedby="' + desc + '">';
    }
    return '<div class="fld' + (f.full ? ' fld--full' : '') + '"><label for="' + id + '">' + f.label + (f.opt ? ' <span class="muted" style="font-weight:400">(opcional)</span>' : '') + '</label>' + control +
      (f.hint ? '<small class="hint" id="h-' + f.k + '">' + f.hint + '</small>' : '') + err + '</div>';
  }

  function formHTML() {
    return '<form class="panel" id="dataForm" novalidate aria-labelledby="creditTitle">' +
      '<div class="errsum" id="errsum" role="alert" tabindex="-1" hidden></div>' +
      '<div class="callout callout--limit" style="margin-top:0"><b>Esto es una demostración</b><br>Usa datos de ejemplo. Nada se guarda ni se envía a un servidor: vive en tu navegador y desaparece al cerrar la página.</div>' +
      '<div style="margin-top:12px"><button type="button" class="btn btn--line btn--sm" id="btnSample">Usar datos de ejemplo</button></div>' +
      GROUPS.map((g, i) => '<fieldset class="fgroup"><legend>' + g.title + '</legend><div class="fgrid">' + g.fields.map(fieldHTML).join('') + '</div></fieldset>').join('') +
      '<div class="actions"><button type="submit" class="btn btn--gold btn--lg" id="btnData">Continuar al contrato</button>' +
      '<a class="btn btn--ghost" href="#solicitud">Volver a mi solicitud</a></div></form>';
  }

  /* ---------- lectura, validación y errores ---------- */
  function readValue(f) {
    const el = $('#c-' + f.k);
    return f.type === 'checkbox' ? el.checked : el.value;
  }
  function setError(f, msg) {
    const el = $('#c-' + f.k), e = $('#e-' + f.k);
    if (!el || !e) return;
    e.textContent = msg || '';
    if (msg) el.setAttribute('aria-invalid', 'true'); else el.removeAttribute('aria-invalid');
  }
  function validateField(f) {
    const msg = f.check(readValue(f));
    setError(f, msg);
    return msg;
  }
  function validateAll() {
    const bad = [];
    ALL.forEach((f) => { const msg = validateField(f); if (msg) bad.push({ f: f, msg: msg }); });
    return bad;
  }
  function showSummary(bad) {
    const box = $('#errsum');
    if (!bad.length) { box.hidden = true; box.innerHTML = ''; return; }
    box.innerHTML = '<b>Revisa ' + bad.length + (bad.length === 1 ? ' dato' : ' datos') + ' para continuar</b><ul>' +
      bad.map((b) => '<li><button type="button" data-focus="c-' + b.f.k + '">' + b.f.label + '</button>: ' + esc(b.msg) + '</li>').join('') + '</ul>';
    box.hidden = false;
    box.focus();
  }

  /* Guarda el valor normalizado en el estado del crédito */
  function store(f) {
    const v = readValue(f);
    C.data[f.k] = f.type === 'checkbox' ? !!v : (f.norm ? f.norm(v) : String(v).trim());
  }

  function bankHint() {
    const h = $('#h-clabe'); if (!h) return;
    const d = V.digits($('#c-clabe').value), bank = d.length >= 3 ? V.bankOf(d) : '';
    h.textContent = bank ? 'Banco: ' + bank : '18 dígitos. La encuentras en tu app o estado de cuenta.';
  }

  function fillSample() {
    Object.assign(C.data, EJEMPLO);
    ALL.forEach((f) => {
      const el = $('#c-' + f.k);
      if (f.type === 'checkbox') el.checked = !!EJEMPLO[f.k]; else el.value = EJEMPLO[f.k] == null ? '' : EJEMPLO[f.k];
      setError(f, '');
    });
    showSummary([]); bankHint();
    toast('Datos de ejemplo cargados. Revísalos y continúa.');
  }

  function bind() {
    const form = $('#dataForm');
    form.addEventListener('input', (e) => {
      const f = ALL.filter((x) => x.k === e.target.dataset.k)[0];
      if (!f) return;
      if (f.up) { const pos = e.target.selectionStart; e.target.value = e.target.value.toUpperCase(); e.target.setSelectionRange(pos, pos); }
      store(f);
      if (e.target.getAttribute('aria-invalid')) validateField(f);   // corrige el error en cuanto el dato ya es válido
      if (f.k === 'clabe') bankHint();
    });
    form.addEventListener('change', (e) => {
      const f = ALL.filter((x) => x.k === e.target.dataset.k)[0];
      if (f) { store(f); validateField(f); }
    });
    form.addEventListener('focusout', (e) => {
      const f = ALL.filter((x) => x.k === e.target.dataset.k)[0];
      if (f && f.type !== 'checkbox' && (readValue(f) !== '' || e.target.getAttribute('aria-invalid'))) validateField(f);
    });
    form.addEventListener('click', (e) => {
      const b = e.target.closest('[data-focus]');
      if (b) { const t = $('#' + b.dataset.focus); if (t) t.focus(); }
    });
    $('#btnSample').addEventListener('click', fillSample);
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      ALL.forEach(store);
      const bad = validateAll();
      showSummary(bad);
      if (bad.length) return;
      MU.credit.next();
    });
    bankHint();
  }

  MU.credit.registerStep(1, { render: (box) => { box.innerHTML = formHTML(); bind(); } });
  MU.creditData = { GROUPS: GROUPS, EJEMPLO: EJEMPLO };
})(typeof window !== 'undefined' ? window : globalThis);
