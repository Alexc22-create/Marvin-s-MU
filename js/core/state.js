/* Marvin's MU · estado de la sesión (sólo en memoria: nada se guarda ni se envía) */
(function (root) {
  'use strict';
  const MU = root.MU;
  const { BASE } = MU.config;

  MU.state = {
    /* Solicitud: datos del formulario, última decisión y su folio */
    S: { f: Object.assign({}, BASE), chan: 'emp', proof: 'estados', decided: false, stale: false, last: null, caseId: null, folio: null },
    /* Solicitudes de revisión humana y respuestas de la encuesta */
    X: { cases: [], sat: [] }
  };
})(typeof window !== 'undefined' ? window : globalThis);
