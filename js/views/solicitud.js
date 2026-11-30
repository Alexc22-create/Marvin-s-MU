/* Marvin's MU · vista Solicitar: formulario de finanzas, decisión animada y revisión humana */
(function (root) {
  'use strict';
  const MU = root.MU;
  const { $, $$, toast, reduced, hashHex } = MU.utils;
  const { FIELDS, PROOF } = MU.config;
  const { evaluate } = MU.decision;
  const { S, X } = MU.state;

  function fieldHTML(c) {
    return '<div class="field"><div class="field__top"><label for="f-' + c.k + '">' + c.label + '</label><output id="o-' + c.k + '" for="f-' + c.k + '"></output></div>' +
      '<input type="range" id="f-' + c.k + '" data-k="' + c.k + '" min="' + c.min + '" max="' + c.max + '" step="' + c.step + '">' +
      (c.hint ? '<small class="hint">' + c.hint + '</small>' : '') + '</div>';
  }
  function buildForm() {
    $('#fields').innerHTML = FIELDS.map(fieldHTML).join('');
    $('#proofOpts').innerHTML = Object.keys(PROOF).map((k) =>
      '<label class="opt"><input type="radio" name="proof" value="' + k + '"><span>' + PROOF[k] + '</span></label>').join('');
    $('#dropped').innerHTML = '<b>Sólo miramos tus finanzas</b><br>' +
      'Para decidir no usamos cuántas plataformas tienes conectadas, cuántas personas o empresas te pagan, cuánto llevas con tu pagador ni si tu comprobante es de nómina.';
  }
  function syncForm() {
    FIELDS.forEach((c) => {
      $('#f-' + c.k).value = S.f[c.k];
      $('#o-' + c.k).textContent = c.fmt(Number(S.f[c.k]));
    });
    $('#plazo').value = S.f.plazo;
    $$('input[name="proof"]').forEach((r) => { r.checked = (r.value === S.proof); });
  }

  function decide(animate) {
    const steps = ['Verificando tu comprobante…', 'Calculando tu puntaje…', 'Comprobando que la decisión sea justa…', 'Redactando razones y ruta de mejora…'];
    const btn = $('#btnDecide');
    function finish() {
      const r = evaluate(S.f, S.chan);
      S.last = r; S.decided = true; S.stale = false; S.caseId = null; S.folio = null;
      $('#fichaBox').innerHTML = MU.ficha.render(r, { ingreso: S.f.ingreso, caseId: S.caseId });
      $('#decStatus').textContent = 'Listo. Si cambias algo, pide una nueva decisión.';
      btn.disabled = false;
      const payload = JSON.stringify({ model: 'v50', inputs: r.raw.slice(0, 7).map((v) => +v.toFixed(4)), p: +r.p.toFixed(5), status: r.st, t: Date.now() });
      hashHex(payload).then((h) => {
        const el = $('#hash'); if (!el) return;
        el.textContent = h.hex.slice(0, 20) + '…'; $('#algo').textContent = h.alg;
        S.folio = 'MM5-' + h.hex.slice(0, 6).toUpperCase();
        $('#folio').textContent = S.folio;
      });
      const bind = (id, fn) => { const el = $(id); if (el) el.addEventListener('click', fn); };
      bind('#btnAppeal', function () { $('#appealForm').hidden = false; this.hidden = true; $('#appealTxt').focus(); });
      bind('#btnAppealSend', sendAppeal);
      bind('#btnContinue', () => MU.credit.begin());
    }
    if (!animate || reduced()) { finish(); return; }
    btn.disabled = true;
    steps.forEach((s, i) => { setTimeout(() => { $('#decStatus').textContent = s; }, i * 240); });
    setTimeout(finish, steps.length * 240);
  }

  function sendAppeal() {
    const r = S.last; if (!r) return;
    const id = 'RH-' + String(X.cases.length + 1).padStart(3, '0');
    const txt = ($('#appealTxt').value || '').trim();
    X.cases.push({ id: id, st: r.st, p: r.p, f: Object.assign({}, r.f), txt: txt, status: 'En revisión', t: Date.now() });
    S.caseId = id;
    $('#appealBox').innerHTML = MU.ficha.appealDone(id);
    toast('Listo. Una persona revisará tu caso y te responderá en 48 horas.');
  }

  /* Cambiar algún dato invalida la decisión mostrada */
  function markStale() {
    if (!S.decided) return;
    S.stale = true;
    $('#decStatus').textContent = 'Cambiaste tus datos. Pide una nueva decisión.';
    const f = $('#ficha'); if (f) f.style.opacity = '.55';
    const c = $('#btnContinue'); if (c) c.disabled = true;
  }

  MU.router.register('solicitud', {
    init: () => {
      buildForm(); syncForm();
      $('#applyForm').addEventListener('submit', (e) => { e.preventDefault(); decide(true); });
      $('#applyForm').addEventListener('input', (e) => {
        const k = e.target.dataset && e.target.dataset.k;
        if (k) {
          S.f[k] = Number(e.target.value);
          const c = FIELDS.filter((x) => x.k === k)[0];
          $('#o-' + k).textContent = c.fmt(S.f[k]);
          markStale();
        }
      });
      $('#applyForm').addEventListener('change', (e) => {
        if (e.target.name === 'proof') { S.proof = e.target.value; markStale(); }
        if (e.target.id === 'plazo') { S.f.plazo = Number(e.target.value); markStale(); }
      });
    },
    show: () => { if (!S.decided) decide(false); }
  });
})(typeof window !== 'undefined' ? window : globalThis);
