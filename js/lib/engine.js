/* Marvin Mind · motor de inferencia y auditoría.
   Sin dependencias. Se usa igual en el navegador y en Node (pruebas). */
(function (root) {
  'use strict';

  var sig = function (z) { return 1 / (1 + Math.exp(-z)); };

  // Metadatos de las 11 señales (orden = orden de entrada de la red)
  var FEATURES = [
    { k: 'ingreso',   label: 'Ingreso mensual',                 short: 'Ingreso',     group: 'cap',   reason: 'Nivel de ingreso mensual verificado' },
    { k: 'pagos',     label: 'Pagos a tiempo',                  short: 'Pagos',       group: 'cap',   reason: 'Historial reciente de pagos' },
    { k: 'dti',       label: 'Deuda sobre ingreso',             short: 'Deuda',       group: 'cap',   reason: 'Nivel de endeudamiento actual' },
    { k: 'colchon',   label: 'Ahorro disponible',               short: 'Ahorro',      group: 'cap',   reason: 'Reservas de liquidez disponibles' },
    { k: 'historial', label: 'Historial crediticio',            short: 'Historial',   group: 'cap',   reason: 'Antigüedad del historial crediticio' },
    { k: 'ratio',     label: 'Monto sobre ingreso anual',       short: 'Monto',       group: 'cap',   reason: 'Monto solicitado respecto a tu ingreso' },
    { k: 'vol',       label: 'Variación del ingreso',           short: 'Variación',   group: 'est',   reason: 'Variabilidad del ingreso mensual' },
    { k: 'nomina',    label: 'Ingreso vía nómina',              short: 'Nómina',      group: 'proxy', reason: 'No se pudo verificar una relación laboral con ingresos recurrentes' },
    { k: 'npag',      label: 'Pagadores distintos',             short: 'Pagadores',   group: 'proxy', reason: 'Ingresos distribuidos entre varias fuentes' },
    { k: 'antig',     label: 'Antigüedad con pagador principal', short: 'Antigüedad', group: 'proxy', reason: 'Antigüedad limitada con tu fuente principal de ingresos' },
    { k: 'plat',      label: 'Ingreso por plataformas de pago', short: 'Plataformas', group: 'proxy', reason: 'Ingresos recibidos por canales de pago digitales' }
  ];
  var GROUPS = {
    cap:   'Capacidad de pago',
    est:   'Estabilidad del ingreso',
    proxy: 'Canal de ingreso'
  };

  function Engine(M) {
    var N = M.names.length;
    var models = {};
    ['v42', 'v50u', 'v50p', 'v50'].forEach(function (k) { if (M[k]) models[k] = M[k]; });
    var TWIN = M.twin;
    var fact = [1];
    for (var i = 1; i <= N; i++) fact[i] = fact[i - 1] * i;

    // ---- preparación de entradas ----
    function vecFromProfile(p) {
      return [p.ingreso, p.pagos, p.dti, p.colchon, p.historial, p.ratio,
              p.vol, p.nomina, p.npag, p.antig, p.plat];
    }
    function stdz(raw) {
      var z = new Float64Array(N);
      for (var j = 0; j < N; j++) {
        var v = j === 0 ? Math.log(Math.max(raw[0], 1)) : raw[j];
        z[j] = (v - M.mean[j]) / M.std[j];
      }
      return z;
    }
    function inputFor(m, z) {
      var v = new Float64Array(m.idx.length);
      for (var j = 0; j < m.idx.length; j++) v[j] = z[m.idx[j]];
      return v;
    }

    // ---- red neuronal (MLP: ReLU en capas ocultas, sigmoide a la salida) ----
    function fastP(m, x) {
      var L = m.layers, cur = x;
      for (var l = 0; l < L.length; l++) {
        var ly = L[l], o = ly.out, n = ly.in, W = ly.W, b = ly.b;
        var out = ly.buf || (ly.buf = new Float64Array(o));
        for (var j = 0; j < o; j++) {
          var s = b[j];
          for (var i2 = 0; i2 < n; i2++) s += cur[i2] * W[i2 * o + j];
          out[j] = (l < L.length - 1 && s < 0) ? 0 : s;
        }
        cur = out;
      }
      return sig(cur[0]);
    }
    function detail(key, raw) {
      var m = models[key], x = inputFor(m, stdz(raw)), acts = [Array.prototype.slice.call(x)];
      var L = m.layers, cur = x;
      for (var l = 0; l < L.length; l++) {
        var ly = L[l], out = new Float64Array(ly.out);
        for (var j = 0; j < ly.out; j++) {
          var s = ly.b[j];
          for (var i2 = 0; i2 < ly.in; i2++) s += cur[i2] * ly.W[i2 * ly.out + j];
          out[j] = (l < L.length - 1 && s < 0) ? 0 : s;
        }
        cur = out;
        acts.push(Array.prototype.slice.call(out));
      }
      return { p: sig(cur[0]), acts: acts };
    }
    function predict(key, raw) {
      var m = models[key];
      return fastP(m, inputFor(m, stdz(raw)));
    }

    // ---- Shapley exacto (valor = probabilidad; línea base = cliente promedio) ----
    function shapley(key, raw) {
      var m = models[key], k = m.idx.length, z = inputFor(m, stdz(raw));
      var tot = 1 << k, v = new Float64Array(tot), buf = new Float64Array(k), pc = new Uint8Array(tot);
      for (var S = 0; S < tot; S++) {
        if (S) pc[S] = pc[S >> 1] + (S & 1);
        for (var j = 0; j < k; j++) buf[j] = ((S >> j) & 1) ? z[j] : 0;
        v[S] = fastP(m, buf);
      }
      var w = [];
      for (var s = 0; s < k; s++) w[s] = fact[s] * fact[k - s - 1] / fact[k];
      var phi = new Float64Array(k);
      for (var f = 0; f < k; f++) {
        var bit = 1 << f, acc = 0;
        for (var T = 0; T < tot; T++) if (!(T & bit)) acc += w[pc[T]] * (v[T | bit] - v[T]);
        phi[f] = acc;
      }
      return { base: v[0], full: v[tot - 1], phi: phi, idx: m.idx };
    }

    // ---- riesgo real (sólo existe en la simulación) ----
    function truePD(raw) {
      var ing = raw[0], pagos = raw[1], dti = raw[2], col = raw[3], his = raw[4], rat = raw[5], vol = raw[6];
      var lin = -2.9 + 3.0 * (dti - 0.30) - 11.0 * (pagos - 0.925) - 0.28 * (col - 2.6) - 0.06 * (his - 6) +
                1.3 * (rat - 0.45) - 0.8 * (Math.log(ing) - Math.log(19000)) +
                2.6 * vol * Math.max(0, 3 - col) / 3;
      return sig(lin);
    }

    // ---- población de auditoría ----
    var sample = M.sample.map(function (r) { return { raw: r.slice(0, 11), seg: r[11], pd: r[12] }; });
    var cache = {};
    function scores(key) {
      if (cache[key]) return cache[key];
      var m = models[key], sc = new Float64Array(sample.length);
      for (var i3 = 0; i3 < sample.length; i3++) sc[i3] = fastP(m, inputFor(m, stdz(sample[i3].raw)));
      var sorted = Float64Array.from(sc).sort();
      cache[key] = { sc: sc, sorted: sorted };
      return cache[key];
    }
    function quantile(sorted, q) {
      var pos = Math.min(Math.max(q, 0), 1) * (sorted.length - 1), lo = Math.floor(pos), hi = Math.ceil(pos);
      return sorted[lo] + (sorted[hi] - sorted[lo]) * (pos - lo);
    }
    // Umbrales de decisión: top (rate-0.17) aprobado, hasta 'rate' aprobado con condiciones
    function bands(key, rate) {
      rate = rate || M.targetRate;
      var s = scores(key).sorted;
      return { reject: quantile(s, 1 - rate), full: quantile(s, 1 - Math.max(rate - 0.17, 0.05)) };
    }
    function fairness(key, rate) {
      var c = scores(key), thr = quantile(c.sorted, 1 - rate);
      var n = [0, 0], ap = [0, 0], low = [0, 0], lowAp = [0, 0], pdAp = [0, 0];
      for (var i4 = 0; i4 < sample.length; i4++) {
        var s = sample[i4].seg, a = c.sc[i4] >= thr, isLow = sample[i4].pd < M.lowRiskPD;
        n[s]++;
        if (a) { ap[s]++; pdAp[s] += sample[i4].pd; }
        if (isLow) { low[s]++; if (a) lowAp[s]++; }
      }
      var d = function (x, y) { return y ? x / y : 0; };
      var rateE = d(ap[0], n[0]), rateF = d(ap[1], n[1]);
      return {
        thr: thr, nE: n[0], nF: n[1], rateE: rateE, rateF: rateF, di: d(rateF, rateE),
        lowE: d(lowAp[0], low[0]), lowF: d(lowAp[1], low[1]),
        pdE: d(pdAp[0], ap[0]), pdF: d(pdAp[1], ap[1])
      };
    }
    function auc(sc, labels) {
      var n = sc.length, ord = Array.from(sc.keys ? sc.keys() : sc.map(function (_, i) { return i; }));
      ord.sort(function (a, b) { return sc[a] - sc[b]; });
      var ranks = new Float64Array(n), i5 = 0;
      while (i5 < n) {
        var j2 = i5;
        while (j2 + 1 < n && sc[ord[j2 + 1]] === sc[ord[i5]]) j2++;
        var r = (i5 + j2) / 2 + 1;
        for (var t = i5; t <= j2; t++) ranks[ord[t]] = r;
        i5 = j2 + 1;
      }
      var nPos = 0, sumPos = 0;
      for (var q = 0; q < n; q++) if (labels[q] === 1) { nPos++; sumPos += ranks[q]; }
      var nNeg = n - nPos;
      return (sumPos - nPos * (nPos + 1) / 2) / (nPos * nNeg);
    }
    // ¿Con qué precisión las entradas (sin el tipo de empleo) reconstruyen el tipo de empleo?
    function leakAUC() {
      var sc = new Float64Array(sample.length), lab = new Array(sample.length);
      for (var i6 = 0; i6 < sample.length; i6++) {
        var z = stdz(sample[i6].raw), s = M.seg.b;
        for (var j3 = 0; j3 < N; j3++) s += M.seg.w[j3] * z[j3];
        sc[i6] = s; lab[i6] = sample[i6].seg;
      }
      return auc(sc, lab);
    }
    function segMeans() {
      var sum = [new Float64Array(N), new Float64Array(N)], n = [0, 0];
      sample.forEach(function (r) { n[r.seg]++; for (var j4 = 0; j4 < N; j4++) sum[r.seg][j4] += r.raw[j4]; });
      return [0, 1].map(function (s) { return Array.prototype.map.call(sum[s], function (v) { return v / n[s]; }); });
    }
    // Atribución media por grupo (Shapley en una submuestra estratificada)
    var attrCache = {};
    function groupAttribution(key, perSeg) {
      perSeg = perSeg || 110;
      if (attrCache[key]) return attrCache[key];
      var m = models[key], k = m.idx.length, acc = [new Float64Array(k), new Float64Array(k)], cnt = [0, 0], base = 0, nb = 0;
      for (var i7 = 0; i7 < sample.length; i7++) {
        var r = sample[i7];
        if (cnt[r.seg] >= perSeg) continue;
        var sh = shapley(key, r.raw);
        for (var j5 = 0; j5 < k; j5++) acc[r.seg][j5] += sh.phi[j5];
        base += sh.base; nb++; cnt[r.seg]++;
        if (cnt[0] >= perSeg && cnt[1] >= perSeg) break;
      }
      var res = {
        idx: m.idx, base: base / nb, n: cnt,
        e: Array.prototype.map.call(acc[0], function (v) { return v / cnt[0]; }),
        f: Array.prototype.map.call(acc[1], function (v) { return v / cnt[1]; })
      };
      attrCache[key] = res;
      return res;
    }


    // ---- gemelo contrafactual: mismo perfil financiero, canal de ingreso de empleado típico ----
    function twinOf(raw) {
      var t = raw.slice();
      t[7] = TWIN.nomina; t[8] = TWIN.npag; t[9] = TWIN.antig; t[10] = TWIN.plat;
      return t;
    }
    function twinCheck(key, raw, rate) {
      var thr = quantile(scores(key).sorted, 1 - (rate || M.targetRate));
      var p0 = predict(key, raw), p1 = predict(key, twinOf(raw));
      return { p: p0, pTwin: p1, thr: thr, a: p0 >= thr, aTwin: p1 >= thr, flip: (p0 >= thr) !== (p1 >= thr), gap: p1 - p0 };
    }
    function flipRate(key, rate) {
      var thr = quantile(scores(key).sorted, 1 - (rate || M.targetRate)), sc = scores(key).sc;
      var n = [0, 0], fl = [0, 0], fav = [0, 0];
      for (var i = 0; i < sample.length; i++) {
        var s = sample[i].seg, a = sc[i] >= thr, b = predict(key, twinOf(sample[i].raw)) >= thr;
        n[s]++; if (a !== b) { fl[s]++; if (!a && b) fav[s]++; }
      }
      var d = function (x, y) { return y ? x / y : 0; };
      return { total: d(fl[0] + fl[1], n[0] + n[1]), e: d(fl[0], n[0]), f: d(fl[1], n[1]), favF: d(fav[1], n[1]) };
    }

    // ---- AUC esperado de repago: P(un buen pagador puntúa más que un moroso), con el riesgo real como etiqueta suave ----
    function expectedAUC(sc) {
      var n = sample.length, ord = Array.from({ length: n }, function (_, i) { return i; });
      ord.sort(function (x, y) { return sc[x] - sc[y]; });
      var sumG = 0, sumB = 0, sumGB = 0, num = 0, cumB = 0, i = 0;
      for (i = 0; i < n; i++) { var pd = sample[i].pd; sumG += 1 - pd; sumB += pd; sumGB += (1 - pd) * pd; }
      i = 0;
      while (i < n) {
        var j = i, gTie = 0, bTie = 0;
        while (j + 1 < n && sc[ord[j + 1]] === sc[ord[i]]) j++;
        for (var t = i; t <= j; t++) { gTie += 1 - sample[ord[t]].pd; bTie += sample[ord[t]].pd; }
        num += gTie * cumB + 0.5 * (gTie * bTie);
        cumB += bTie; i = j + 1;
      }
      num -= 0.5 * sumGB;                       // quita el emparejamiento de cada persona consigo misma
      return num / (sumG * sumB - sumGB);
    }
    function repayAUC(key) { return expectedAUC(key === 'oracle' ? sample.map(function (r) { return -r.pd; }) : scores(key).sc); }
    function gate(key, rate) {
      var f = fairness(key, rate || M.targetRate), t = flipRate(key, rate);
      return {
        key: key, di: f.di, rateE: f.rateE, rateF: f.rateF, gapLow: f.lowE - f.lowF, lowE: f.lowE, lowF: f.lowF,
        flip: t.total, flipF: t.f, auc: repayAUC(key), pdE: f.pdE, pdF: f.pdF
      };
    }

    // ---- recurso algorítmico: ruta mínima, en variables que la persona sí puede cambiar, hacia "aprobado" ----
    // Búsqueda voraz por esfuerzo: en cada paso aplica el movimiento con mayor mejora de probabilidad por unidad de
    // esfuerzo. Cada variable tiene un tope realista de cambio (no se le pide a nadie triplicar su ahorro).
    var ACT = [
      { k: 'ratio',   label: 'Pedir un monto menor',        idx: 5, dir: -1, unit: 0.02, lo: 0.05, hi: 1.2, max: 12, effort: 1.0, when: 'al instante' },
      { k: 'dti',     label: 'Bajar tu deuda mensual',      idx: 2, dir: -1, unit: 0.01, lo: 0,    hi: 0.8, max: 10, effort: 1.5, when: 'en unos meses' },
      { k: 'colchon', label: 'Juntar más ahorro',           idx: 3, dir: +1, unit: 0.25, lo: 0,    hi: 12,  max: 8,  effort: 1.2, when: 'en unos meses' },
      { k: 'pagos',   label: 'Mantener tus pagos a tiempo', idx: 1, dir: +1, unit: 0.01, lo: 0.55, hi: 1,   max: 5,  effort: 1.0, when: 'a 6–12 meses' }
    ];
    function recourse(key, raw, thr, maxIter) {
      maxIter = maxIter || 60;
      var cur = raw.slice(), p = predict(key, cur), evals = 1, used = {}, iter = 0, i, a;
      while (p < thr && iter < maxIter) {
        var best = -1, bestP = p, bestScore = 0;
        for (i = 0; i < ACT.length; i++) {
          a = ACT[i];
          if ((used[a.k] || 0) >= a.max) continue;
          var nv = cur[a.idx] + a.dir * a.unit;
          if (nv < a.lo - 1e-9 || nv > a.hi + 1e-9) continue;
          var save = cur[a.idx]; cur[a.idx] = nv;
          var q = predict(key, cur); evals++;
          cur[a.idx] = save;
          var sc = (q - p) / a.effort;
          if (q > p + 1e-7 && sc > bestScore) { bestScore = sc; bestP = q; best = i; }
        }
        if (best < 0) break;
        a = ACT[best];
        cur[a.idx] += a.dir * a.unit; p = bestP; iter++;
        used[a.k] = (used[a.k] || 0) + 1;
      }
      var plan = [];
      ACT.forEach(function (a2) {
        if (used[a2.k]) plan.push({ k: a2.k, label: a2.label, when: a2.when, from: raw[a2.idx], to: cur[a2.idx], idx: a2.idx });
      });
      return { reached: p >= thr, p: p, p0: predict(key, raw), plan: plan, steps: iter, evals: evals, target: cur };
    }

    // ---- costo computacional ----
    function macs(key) {
      var L = models[key].layers, t = 0;
      for (var i = 0; i < L.length; i++) t += L[i].in * L[i].out;
      return t;
    }
    function bench(key, n) {
      n = n || 20000;
      var m = models[key], z = inputFor(m, stdz(sample[0].raw)), acc = 0, t0, t1, i;
      for (i = 0; i < 2000; i++) acc += fastP(m, z);                 // calentamiento
      t0 = (typeof performance !== 'undefined' ? performance : Date).now();
      for (i = 0; i < n; i++) { z[0] = -1 + (i % 7) * 0.3; acc += fastP(m, z); }
      t1 = (typeof performance !== 'undefined' ? performance : Date).now();
      return { usPer: (t1 - t0) * 1000 / n, n: n, sink: acc };
    }
    function leakAUC7() {
      var sc = new Float64Array(sample.length), lab = new Array(sample.length), w = M.seg7.w, ix = M.seg7.idx;
      for (var i = 0; i < sample.length; i++) {
        var z = stdz(sample[i].raw), s = M.seg7.b;
        for (var j = 0; j < ix.length; j++) s += w[j] * z[ix[j]];
        sc[i] = s; lab[i] = sample[i].seg;
      }
      return auc(sc, lab);
    }

    return {
      FEATURES: FEATURES, GROUPS: GROUPS, N: N, M: M,
      vecFromProfile: vecFromProfile, stdz: stdz, detail: detail, predict: predict, shapley: shapley,
      truePD: truePD, bands: bands, fairness: fairness, leakAUC: leakAUC, segMeans: segMeans,
      groupAttribution: groupAttribution, auc: auc, sampleSize: sample.length, sample: sample.map(function (r) { return r; }),
      twinOf: twinOf, twinCheck: twinCheck, flipRate: flipRate, gate: gate, repayAUC: repayAUC,
      recourse: recourse, ACT: ACT, expectedAUC: expectedAUC, macs: macs, bench: bench, leakAUC7: leakAUC7, models: models,
      scoreOf: function (p) { return Math.round(300 + 550 * p); }
    };
  }

  root.MarvinEngine = Engine;
  if (typeof module !== 'undefined' && module.exports) module.exports = Engine;
})(typeof window !== 'undefined' ? window : globalThis);
