/* Marvin's MU · validadores de datos personales y bancarios (México).
   Módulo puro (sin DOM): se prueba con `npm test`. Cada validador regresa '' si el dato es válido,
   o el mensaje de error en español. Validan el FORMATO; no consultan RENAPO, SAT ni bancos. */
(function (root) {
  'use strict';
  const MU = (root.MU = root.MU || {});

  /* Bancos de la demostración, por los 3 primeros dígitos de la CLABE (lista parcial, claves de Banxico) */
  const BANCOS = {
    '002': 'Banamex', '012': 'BBVA México', '014': 'Santander', '021': 'HSBC', '036': 'Inbursa',
    '044': 'Scotiabank', '072': 'Banorte', '127': 'Banco Azteca', '646': 'STP'
  };

  const digits = (s) => String(s == null ? '' : s).replace(/\D/g, '');
  /* Minúsculas, sin acentos ni espacios repetidos: sirve para comparar nombres */
  const normalizeName = (s) => String(s == null ? '' : s).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/\s+/g, ' ').trim();

  /** Dígito verificador de la CLABE: pesos 3-7-1 repetidos sobre los primeros 17 dígitos. */
  function clabeCheckDigit(first17) {
    const w = [3, 7, 1];
    let sum = 0;
    for (let i = 0; i < 17; i++) sum += (Number(first17[i]) * w[i % 3]) % 10;
    return (10 - (sum % 10)) % 10;
  }
  const clabeWithCheck = (first17) => first17 + clabeCheckDigit(first17);
  const bankOf = (clabe) => BANCOS[String(clabe).slice(0, 3)] || '';

  const REQUIRED = 'Este dato es obligatorio.';
  const CURP_RE = /^[A-Z]{4}\d{6}[HMX][A-Z]{2}[B-DF-HJ-NP-TV-Z]{3}[A-Z\d]\d$/;
  const RFC_PF_RE = /^[A-ZÑ&]{4}\d{6}[A-Z\d]{3}$/;
  const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  const V = {
    required: (v) => (String(v == null ? '' : v).trim() ? '' : REQUIRED),
    curp: (v) => {
      const s = String(v || '').trim().toUpperCase();
      if (!s) return REQUIRED;
      return CURP_RE.test(s) ? '' : 'La CURP tiene 18 caracteres (4 letras, 6 números, sexo, estado, 3 consonantes y 2 caracteres finales).';
    },
    rfc: (v) => {
      const s = String(v || '').trim().toUpperCase();
      if (!s) return REQUIRED;
      return RFC_PF_RE.test(s) ? '' : 'El RFC de persona física tiene 13 caracteres: 4 letras, 6 números y la homoclave de 3.';
    },
    phone: (v) => {
      const d = digits(v);
      if (!d) return REQUIRED;
      return d.length === 10 ? '' : 'Escribe tu celular a 10 dígitos, sin lada internacional.';
    },
    email: (v) => {
      const s = String(v || '').trim();
      if (!s) return REQUIRED;
      return EMAIL_RE.test(s) ? '' : 'Escribe un correo válido, por ejemplo nombre@correo.com.';
    },
    postal: (v) => {
      const d = digits(v);
      if (!d) return REQUIRED;
      return d.length === 5 ? '' : 'El código postal tiene 5 dígitos.';
    },
    clabe: (v) => {
      const d = digits(v);
      if (!d) return REQUIRED;
      if (d.length !== 18) return 'La CLABE tiene 18 dígitos.';
      return clabeCheckDigit(d) === Number(d[17]) ? '' : 'Esta CLABE no es válida: revisa que no falte ni sobre ningún dígito.';
    },
    /** Mayoría de edad a una fecha dada (`today` se inyecta para poder probarlo). */
    adult: (v, today) => {
      if (!v) return REQUIRED;
      const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(v));
      if (!m) return 'Escribe una fecha válida.';
      const y = +m[1], mo = +m[2], d = +m[3];
      const birth = new Date(y, mo - 1, d);
      if (birth.getFullYear() !== y || birth.getMonth() !== mo - 1 || birth.getDate() !== d) return 'Escribe una fecha válida.';
      const t = today || new Date();
      let age = t.getFullYear() - y;
      if (t.getMonth() < mo - 1 || (t.getMonth() === mo - 1 && t.getDate() < d)) age--;
      if (age < 18) return 'Debes ser mayor de 18 años para solicitar un crédito.';
      if (age > 100) return 'Revisa la fecha de nacimiento.';
      return '';
    }
  };

  MU.validators = Object.assign({ BANCOS: BANCOS, digits: digits, normalizeName: normalizeName, clabeCheckDigit: clabeCheckDigit, clabeWithCheck: clabeWithCheck, bankOf: bankOf }, V);
  if (typeof module !== 'undefined' && module.exports) module.exports = MU.validators;
})(typeof window !== 'undefined' ? window : globalThis);
