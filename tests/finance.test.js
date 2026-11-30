const test = require('node:test');
const assert = require('node:assert/strict');
const F = require('../js/core/finance.js');

const near = (a, b, eps, msg) => assert.ok(Math.abs(a - b) <= eps, (msg || '') + ` esperado ${b}, obtenido ${a}`);

test('mensualidad conocida: $100,000 al 24 % anual a 24 meses', () => {
  near(F.pmt(100000, 0.24, 24), 5287.11, 0.01);
});

test('mensualidad con tasa cero reparte el capital en partes iguales', () => {
  near(F.pmt(12000, 0, 12), 1000, 1e-9);
});

test('tabla de amortización: el saldo cierra en cero y el capital suma el monto', () => {
  for (const [P, apr, n] of [[100000, 0.257, 24], [20000, 0.45, 12], [300000, 0.229, 48], [33333, 0.31, 36]]) {
    const s = F.schedule(P, apr, n, new Date(2026, 11, 30));
    assert.equal(s.rows.length, n);
    assert.equal(s.rows[n - 1].balance, 0, `saldo final ${P}/${n}`);
    near(s.rows.reduce((a, r) => a + r.capital, 0), P, 0.005, 'capital total');
    near(s.totalPay, P + s.totalInterest, 0.005, 'pagos = capital + intereses');
    s.rows.forEach((r) => near(r.pay, r.capital + r.interest, 0.005, `fila ${r.n}`));
  }
});

test('el último pago sólo absorbe el redondeo (diferencia de centavos)', () => {
  const s = F.schedule(100000, 0.257, 24, new Date(2026, 11, 30));
  near(s.lastPay, s.pay, 0.5);
});

test('fechas de pago: conserva el día y ajusta fin de mes', () => {
  const s = F.schedule(10000, 0.3, 4, new Date(2026, 0, 31));
  assert.deepEqual(s.rows.map((r) => [r.date.getMonth(), r.date.getDate()]), [[0, 31], [1, 28], [2, 31], [3, 30]]);
  const bisiesto = F.addMonths(new Date(2028, 0, 31), 1);   // 2028 es bisiesto
  assert.deepEqual([bisiesto.getMonth(), bisiesto.getDate()], [1, 29]);
});

test('CAT ilustrativo sin comisiones = (1 + tasa/12)^12 - 1', () => {
  const apr = 0.24, P = 100000, n = 24;
  const s = F.schedule(P, apr, n, new Date(2026, 11, 30));
  near(F.cat(P, s.pay, n, s.lastPay), Math.pow(1 + apr / 12, 12) - 1, 1e-4);
});
