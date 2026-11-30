/* Marvin's MU · decisión: puntaje, razones, ruta de mejora y oferta */
(function (root) {
  'use strict';
  const MU = root.MU;
  const { CHAN } = MU.config;
  const { pmt } = MU.finance;

  const M = root.MARVIN_MODEL;
  const E = root.MarvinEngine(M);
  const FEAT = E.FEATURES;

  /* Las siete entradas financieras + el perfil de canal (que el modelo v5.0 ignora al decidir) */
  function rawFrom(f, chan) {
    const c = CHAN[chan];
    return [f.ingreso, f.pagos / 100, f.dti / 100, f.colchon, f.historial,
      Math.min(Math.max(f.monto / (f.ingreso * 12), 0.05), 1.2), f.vol / 100, c.nomina, c.npag, c.antig, c.plat];
  }
  const statusOf = (p, b) => (p >= b.full ? 'ok' : (p >= b.reject ? 'cond' : 'no'));

  function evaluate(f, chan) {
    const raw = rawFrom(f, chan), b = E.bands('v50'), has42 = !!M.v42, b42 = has42 ? E.bands('v42') : null;
    const p = E.predict('v50', raw), st = statusOf(p, b), sh = E.shapley('v50', raw);
    const rows = Array.prototype.map.call(sh.phi, (v, j) => ({ k: FEAT[sh.idx[j]].k, v: v }));
    const up = rows.filter((r) => r.v > 0.002).sort((a, c) => c.v - a.v).slice(0, 2);
    const dn = rows.filter((r) => r.v < -0.002).sort((a, c) => a.v - c.v).slice(0, 2);
    const tw = E.twinCheck('v50', raw);
    const p42 = has42 ? E.predict('v42', raw) : null, st42 = has42 ? statusOf(p42, b42) : null;
    const rec = st === 'ok' ? null : E.recourse('v50', raw, b.full);
    const evals = 1 + Math.pow(2, sh.idx.length) + 2 + 1 + (rec ? rec.evals : 0);
    let offer = null;
    if (st !== 'no') {
      const amt = st === 'ok' ? f.monto : Math.round(f.monto * 0.8 / 1000) * 1000;
      const apr = Math.min(0.229 + 0.9 * (1 - p) + (st === 'cond' ? 0.02 : 0), 0.45);
      offer = { amt: amt, apr: apr, pay: pmt(amt, apr, f.plazo), plazo: f.plazo };
    }
    return { f: f, chan: chan, raw: raw, p: p, st: st, b: b, up: up, dn: dn, twin: tw, rec: rec, evals: evals, offer: offer,
      shadow: { p: p42, st: st42, b: b42 } };
  }

  MU.decision = { evaluate: evaluate, rawFrom: rawFrom, statusOf: statusOf };
})(typeof window !== 'undefined' ? window : globalThis);
