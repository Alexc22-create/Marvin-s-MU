/* Marvin's MU · matemáticas del crédito: mensualidad, tabla de amortización y CAT ilustrativo.
   Módulo puro (sin DOM): se prueba con `npm test`. Los importes se calculan en centavos enteros. */
(function (root) {
  'use strict';
  const MU = (root.MU = root.MU || {});

  /** Mensualidad de un crédito de pagos iguales (tasa anual nominal, capitalización mensual). */
  function pmt(P, apr, n) {
    const r = apr / 12;
    return r === 0 ? P / n : (P * r) / (1 - Math.pow(1 + r, -n));
  }

  /** Suma `k` meses a una fecha conservando el día; si el mes destino es más corto, usa su último día. */
  function addMonths(date, k) {
    const d = new Date(date.getFullYear(), date.getMonth() + k, 1);
    const last = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate();
    d.setDate(Math.min(date.getDate(), last));
    return d;
  }

  /**
   * Tabla de amortización. Devuelve filas con importes en pesos y totales.
   * El último pago absorbe el redondeo para que el saldo termine exactamente en cero.
   */
  function schedule(P, apr, n, firstDate) {
    const r = apr / 12;
    const pay = Math.round(pmt(P, apr, n) * 100);
    let bal = Math.round(P * 100);
    const rows = [];
    let totalPay = 0, totalInt = 0;
    for (let i = 1; i <= n; i++) {
      const interest = Math.round(bal * r);
      let capital = pay - interest;
      let paid = pay;
      if (i === n) { capital = bal; paid = bal + interest; }
      bal -= capital;
      totalPay += paid; totalInt += interest;
      rows.push({ n: i, date: addMonths(firstDate, i - 1), pay: paid / 100, interest: interest / 100, capital: capital / 100, balance: bal / 100 });
    }
    return { rows: rows, pay: pay / 100, lastPay: rows[rows.length - 1].pay, totalPay: totalPay / 100, totalInterest: totalInt / 100 };
  }

  /** Tasa mensual interna de retorno (bisección) de un préstamo con pagos iguales. */
  function monthlyIRR(P, pay, n, lastPay) {
    const last = lastPay == null ? pay : lastPay;
    const npv = (i) => {
      let v = -P;
      for (let k = 1; k < n; k++) v += pay / Math.pow(1 + i, k);
      return v + last / Math.pow(1 + i, n);
    };
    let lo = 0, hi = 1;
    for (let it = 0; it < 200; it++) {
      const mid = (lo + hi) / 2;
      if (npv(mid) > 0) lo = mid; else hi = mid;
    }
    return (lo + hi) / 2;
  }

  /** CAT ilustrativo: TIR mensual anualizada a 12 periodos, sin IVA y sin comisiones. */
  function cat(P, pay, n, lastPay) {
    return Math.pow(1 + monthlyIRR(P, pay, n, lastPay), 12) - 1;
  }

  MU.finance = { pmt: pmt, addMonths: addMonths, schedule: schedule, monthlyIRR: monthlyIRR, cat: cat };
  if (typeof module !== 'undefined' && module.exports) module.exports = MU.finance;
})(typeof window !== 'undefined' ? window : globalThis);
