const test = require('node:test');
const assert = require('node:assert/strict');
const V = require('../js/core/validators.js');

test('CLABE: el dígito verificador detecta errores de captura', () => {
  const ok = V.clabeWithCheck('01218000011835971');
  assert.equal(ok.length, 18);
  assert.equal(V.clabe(ok), '');
  // cambiar un dígito invalida la CLABE
  const bad = ok.slice(0, 5) + (ok[5] === '9' ? '0' : String(Number(ok[5]) + 1)) + ok.slice(6);
  assert.notEqual(V.clabe(bad), '');
  assert.match(V.clabe('1234'), /18 dígitos/);
  assert.equal(V.clabe(''), 'Este dato es obligatorio.');
});

test('CLABE: acepta separadores y reconoce el banco', () => {
  const c = V.clabeWithCheck('01218000011835971');
  assert.equal(V.clabe(c.replace(/(\d{4})/g, '$1 ')), '');
  assert.equal(V.bankOf(c), 'BBVA México');
  assert.equal(V.bankOf('999000000000000000'), '');
});

test('CURP: formato de 18 caracteres', () => {
  assert.equal(V.curp('PELJ900101HMSRPN09'), '');
  assert.equal(V.curp(' pelj900101hmsrpn09 '), '');
  assert.notEqual(V.curp('PELJ900101HMSRPN0'), '');
  assert.notEqual(V.curp('1234567890ABCDEFGH'), '');
});

test('RFC de persona física: 13 caracteres', () => {
  assert.equal(V.rfc('PELJ900101AB1'), '');
  assert.notEqual(V.rfc('PELJ900101'), '');
  assert.notEqual(V.rfc('PELJ9001AB1AB'), '');
});

test('teléfono, correo y código postal', () => {
  assert.equal(V.phone('(777) 123 4567'), '');
  assert.notEqual(V.phone('123456789'), '');
  assert.equal(V.email('ana@example.com'), '');
  assert.notEqual(V.email('ana@example'), '');
  assert.notEqual(V.email('ana example.com'), '');
  assert.equal(V.postal('06600'), '');
  assert.notEqual(V.postal('6600'), '');
});

test('mayoría de edad', () => {
  const hoy = new Date(2026, 10, 30);
  assert.equal(V.adult('2008-11-30', hoy), '');           // cumple 18 hoy
  assert.match(V.adult('2008-12-01', hoy), /mayor de 18/); // le falta un día
  assert.equal(V.adult('1990-01-01', hoy), '');
  assert.match(V.adult('1900-01-01', hoy), /Revisa/);
  assert.match(V.adult('2001-02-31', hoy), /fecha válida/);
  assert.equal(V.adult('', hoy), 'Este dato es obligatorio.');
});

test('normalizeName ignora acentos, mayúsculas y espacios', () => {
  assert.equal(V.normalizeName('  JOSÉ   Pérez  '), 'jose perez');
  assert.equal(V.normalizeName('Ángel Núñez'), 'angel nunez');
});
