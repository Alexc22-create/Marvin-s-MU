/* Marvin's MU · vista Cómo decidimos: cinco compromisos en lenguaje de cliente */
(function (root) {
  'use strict';
  const MU = root.MU;
  const { $ } = MU.utils;

  const COMPROMISOS = [
    { t: 'Equidad', sub: 'A igual capacidad de pago, igual decisión.',
      p: 'Tu resultado depende de tus finanzas, no de cómo cobras.',
      c: ['Decidimos con siete datos financieros.', 'No usamos cuántas plataformas tienes, cuántas personas te pagan ni el tipo de comprobante.', 'Antes de darte la ficha probamos tu caso como si cobraras de otra forma: la respuesta debe ser la misma.'],
      y: 'Empleado, con honorarios o con plataformas: pides tu decisión con el mismo formulario.', v: 'solicitud', vl: 'Solicitar un crédito' },
    { t: 'Transparencia', sub: 'Razones ciertas, en un lenguaje que se entienda.',
      p: 'Te decimos qué pesó de verdad en tu decisión y qué puedes hacer.',
      c: ['Razones en palabras de todos los días, nunca una etiqueta interna.', 'Una ruta de mejora con los cambios más pequeños hacia el «sí».', 'Una huella de integridad en cada ficha para comprobar que no se alteró.'],
      y: 'En tu ficha ves qué ayudó, qué pesó en contra y cuánto te acercaría cada cambio.', v: 'solicitud', vl: 'Ver una ficha' },
    { t: 'Revisión humana', sub: 'Una persona puede revisar cualquier decisión.',
      p: 'Si lo pides, una persona, no el modelo, tiene la última palabra.',
      c: ['Pides la revisión desde la ficha, con una nota opcional.', 'Quien revisa ve tus finanzas y la decisión, no cómo cobras.', 'Respondemos en 48 horas, con una razón por escrito.'],
      y: 'Si una decisión no te convence, pídela desde tu ficha y sigue su estado en Ayuda.', v: 'clientes', vl: 'Ir a Ayuda' },
    { t: 'Privacidad', sub: 'Pedir sólo lo que sirve para decidir.',
      p: 'Separamos lo que sirve para verificar de lo que sirve para decidir.',
      c: ['El comprobante de ingreso se usa para verificar y no entra al puntaje.', 'El modelo sólo ve siete datos financieros.', 'Puedes oponerte a una decisión automatizada y pedir que la revise una persona.'],
      y: 'Eliges qué comprobante presentar: nómina, estados de cuenta o declaración anual.', v: 'solicitud', vl: 'Ver la solicitud' },
    { t: 'Sostenibilidad', sub: 'El modelo más pequeño que haga bien el trabajo.',
      p: 'Cuidamos la energía que gasta cada decisión.',
      c: ['Usamos una red neuronal pequeña, no un modelo de lenguaje gigante.', 'Una decisión completa necesita una fracción de la energía de una consulta a un modelo de lenguaje.', 'La redacción de las razones se hace con reglas claras, no con generación libre de texto.'],
      y: 'Tu decisión llega al momento, sin esperar a un servidor remoto.', v: 'solicitud', vl: 'Pedir una decisión' }
  ];

  function render() {
    $('#acc').innerHTML = COMPROMISOS.map((p, i) =>
      '<details' + (i === 0 ? ' open' : '') + '><summary><div><h3>' + p.t + '</h3><span class="sub">' + p.sub + '</span></div></summary>' +
      '<div class="acc__body"><div><h4>Lo que prometemos</h4><p>' + p.p + '</p></div>' +
      '<div><h4>Cómo lo hacemos</h4><ul>' + p.c.map((x) => '<li>' + x + '</li>').join('') + '</ul></div>' +
      '<div><h4>Lo que puedes hacer tú</h4><p>' + p.y + '</p><p style="margin-top:8px"><a class="link" href="#' + p.v + '">' + p.vl + '</a></p></div></div></details>').join('');
  }

  MU.router.register('etica', { show: render });
})(typeof window !== 'undefined' ? window : globalThis);
