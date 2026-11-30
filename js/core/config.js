/* Marvin's MU · configuración y catálogos: vistas, perfiles, campos del formulario y textos de razones */
(function (root) {
  'use strict';
  const MU = root.MU;
  const { mxn } = MU.utils;

  /* Vistas de la página. El orden define la navegación. */
  const VIEWS = ['panel', 'solicitud', 'credito', 'etica', 'clientes'];
  const TITLES = { panel: 'Inicio', solicitud: 'Solicitar', credito: 'Tu crédito', etica: 'Cómo decidimos', clientes: 'Ayuda' };
  /* Vistas que no están en el menú se resaltan bajo otra sección */
  const NAV_OF = { credito: 'solicitud' };

  /* Perfiles de canal de cobro. Sólo se usan para la prueba de equidad (gemelo contrafactual). */
  const CHAN = {
    emp:  { nomina: 0.98, npag: 1, antig: 4.0, plat: 0.01, name: 'Empleado típico' },
    mix:  { nomina: 0.50, npag: 3, antig: 2.8, plat: 0.22, name: 'Mixto' },
    free: { nomina: 0.00, npag: 6, antig: 1.6, plat: 0.45, name: 'Freelancer típico' }
  };
  const BASE = { ingreso: 24000, pagos: 94, dti: 27, colchon: 2.8, historial: 5, vol: 5, monto: 100000, plazo: 24 };
  const PROOF = {
    nomina:  'Recibo de nómina más reciente',
    estados: 'Estados de cuenta de los últimos 12 meses',
    fiscal:  'Declaración anual de impuestos'
  };
  const FIELDS = [
    { k: 'ingreso',   label: 'Ingreso mensual promedio',            min: 6000, max: 120000, step: 500, fmt: mxn },
    { k: 'pagos',     label: 'Pagos a tiempo en 24 meses',          min: 60, max: 100, step: 1, fmt: (v) => v + ' %' },
    { k: 'dti',       label: 'Deuda mensual sobre ingreso',         min: 0, max: 80, step: 1, fmt: (v) => v + ' %' },
    { k: 'colchon',   label: 'Ahorro disponible',                   min: 0, max: 12, step: 0.1, fmt: (v) => Number(v).toFixed(1) + ' meses de gastos' },
    { k: 'historial', label: 'Antigüedad del historial crediticio', min: 0, max: 20, step: 0.5, fmt: (v) => v + ' años' },
    { k: 'vol',       label: 'Variación de tu ingreso mes a mes',   min: 0, max: 60, step: 1, fmt: (v) => v + ' %', hint: 'Se calcula de tus estados de cuenta, no de cuántos clientes tengas.' },
    { k: 'monto',     label: 'Monto que solicitas',                 min: 20000, max: 300000, step: 5000, fmt: mxn }
  ];

  /* Razones en palabras de todos los días (a favor / en contra) */
  const UP = {
    ingreso: 'Tu nivel de ingreso respalda el pago', pagos: 'Pagas a tiempo de forma consistente', dti: 'Tu deuda actual es manejable',
    colchon: 'Tienes ahorro para imprevistos', historial: 'Tu historial crediticio es largo', ratio: 'El monto que pides es razonable para tu ingreso',
    vol: 'Tu ingreso es estable de un mes a otro'
  };
  const DN = {
    ingreso: 'Tu ingreso es bajo para este crédito', pagos: 'Has tenido pagos tardíos', dti: 'Tu deuda mensual es alta',
    colchon: 'Tu ahorro disponible es limitado', historial: 'Tu historial crediticio es corto', ratio: 'El monto que pides es alto para tu ingreso',
    vol: 'Tu ingreso varía bastante de un mes a otro'
  };

  /* Catálogos del formulario de datos del crédito */
  const ESTADOS = ['Aguascalientes', 'Baja California', 'Baja California Sur', 'Campeche', 'Chiapas', 'Chihuahua', 'Ciudad de México', 'Coahuila', 'Colima', 'Durango', 'Guanajuato', 'Guerrero', 'Hidalgo', 'Jalisco', 'México', 'Michoacán', 'Morelos', 'Nayarit', 'Nuevo León', 'Oaxaca', 'Puebla', 'Querétaro', 'Quintana Roo', 'San Luis Potosí', 'Sinaloa', 'Sonora', 'Tabasco', 'Tamaulipas', 'Tlaxcala', 'Veracruz', 'Yucatán', 'Zacatecas'];
  const FUENTES = { nomina: 'Sueldo o nómina', honorarios: 'Honorarios o plataformas', negocio: 'Negocio propio', otra: 'Otra fuente' };
  const DESTINOS = { personal: 'Gastos personales', equipo: 'Equipo o herramientas de trabajo', educacion: 'Educación', salud: 'Salud', vivienda: 'Mejoras a la vivienda', deudas: 'Pagar otras deudas', otro: 'Otro' };

  MU.config = { ESTADOS: ESTADOS, FUENTES: FUENTES, DESTINOS: DESTINOS, VIEWS, TITLES, NAV_OF, CHAN, BASE, PROOF, FIELDS, UP, DN };
})(typeof window !== 'undefined' ? window : globalThis);
