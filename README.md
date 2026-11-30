# Marvin's MU · Marvin Mind 5.0

Prototipo web de una empresa **ficticia** de crédito personal. Muestra una decisión de crédito *justa* (el resultado depende de las finanzas de la persona, no de cómo cobra) y, cuando la solicitud se aprueba, el trámite completo: **datos del solicitante → contrato → firma → comprobante**.

> Todos los datos son sintéticos y nada se envía a ningún servidor. El contrato es un **modelo de demostración sin validez legal**.

## Qué hace

| Vista | Ruta | Descripción |
|---|---|---|
| Inicio | `#panel` | Ficha de ejemplo: dos personas con las mismas finanzas reciben la misma respuesta. |
| Solicitar | `#solicitud` | Siete datos financieros → decisión con razones, ruta de mejora, oferta y revisión humana. |
| **Tu crédito** | `#credito` | **Nuevo.** Asistente de 3 pasos que se abre desde la ficha aprobada. |
| Cómo decidimos | `#etica` | Los cinco compromisos (equidad, transparencia, revisión humana, privacidad, sostenibilidad). |
| Ayuda | `#clientes` | Encuesta corta y estado de las solicitudes de revisión humana. |

### Flujo de aprobación → contrato

1. En **Solicitar**, al obtener *Aprobado* o *Aprobado con condiciones* aparece el botón **Continuar con mi crédito**. Si cambias algún dato, el botón se desactiva hasta pedir una decisión nueva. Con *No aprobado* no aparece.
2. **Tus datos:** datos personales, domicilio, ocupación, destino y CLABE. Validación en línea (CURP, RFC, celular, correo, C.P., mayoría de edad y CLABE con dígito verificador), resumen de errores accesible y botón de datos de ejemplo.
3. **Contrato:** texto con los datos del solicitante, resumen de condiciones, cláusulas y Anexo A (tabla de amortización). Se firma con consentimientos, nombre escrito igual al de los datos y firma dibujada (o sólo nombre escrito, como alternativa accesible). Se calcula una huella SHA-256 del texto, la fecha y el firmante.
4. **Listo:** comprobante con folio `CR-XXXXXX`, qué sigue y el contrato firmado, que se puede **imprimir o guardar en PDF** (los estilos de impresión dejan sólo el contrato).

Si se entra directo a `#credito` sin una oferta aceptada, la página redirige a Solicitar.

## Cómo correrlo

No necesita compilación ni dependencias. Opciones:

```bash
# 1) Abrir index.html con doble clic (funciona desde file://)

# 2) Servidor local
npm start            # http://localhost:8080  (usa python3 -m http.server)

# Pruebas unitarias (Node 18+)
npm test
```

## Estructura

```
index.html              Cascarón: cabecera, las cinco vistas y los <script> en orden
css/
  base.css              Variables de diseño, reset y tipografía
  layout.css            Barra de aviso, cabecera, páginas, pie y toast
  components.css        Botones, chips, formularios y animaciones
  home.css              Héroe, ficha de decisión, "Así funciona"
  etica.css · ayuda.css Acordeón y encuesta
  credito.css           Pasos, formulario, contrato, firma e impresión
js/
  data/model.js         Pesos del modelo (datos sintéticos)
  lib/engine.js         Motor de inferencia: puntaje, razones, equidad y ruta de mejora
  core/
    utils.js            DOM, formato, hash de integridad
    ui.js               Iconos, chips de estado y sello
    config.js           Vistas, campos, textos de razones y catálogos
    finance.js          Mensualidad, tabla de amortización y CAT  (puro, con pruebas)
    validators.js       CURP, RFC, CLABE, edad…                    (puro, con pruebas)
    decision.js         Evaluación de una solicitud
    state.js            Estado de la sesión, sólo en memoria
    router.js           Enrutado por hash con guardas por vista
  views/                home · ficha · solicitud · etica · ayuda · credito (+ datos, contrato, listo)
  main.js               Arranque
tests/                  node:test: finanzas y validadores
```

Los scripts son clásicos (no módulos ES) y cuelgan de un único espacio de nombres `window.MU`, para que el sitio funcione al abrirlo desde el disco y en cualquier hosting estático. Los módulos puros (`finance`, `validators`) también se exportan con `module.exports` para probarlos en Node.

## Decisiones de diseño

- **Dinero en centavos enteros** en la tabla de amortización; el último pago absorbe el redondeo y el saldo cierra exactamente en cero.
- **CAT ilustrativo:** TIR mensual anualizada a 12 periodos, sin IVA ni comisiones. Es informativo, no cumple una metodología regulatoria.
- **Seguridad:** todo dato escrito por la persona se escapa antes de entrar al contrato (`esc`); la CLABE aparece enmascarada (sólo la terminación) en el comprobante y en «Qué sigue».
- **Privacidad:** el estado vive en memoria; no hay `localStorage`, cookies ni peticiones de red (salvo las fuentes de Google Fonts).
- **Accesibilidad:** etiquetas visibles, errores enlazados con `aria-describedby`, foco al título al cambiar de paso, firma alternativa sin dibujar, respeto de `prefers-reduced-motion`.

## Alcance y límites

- Los validadores comprueban el **formato**; no consultan RENAPO, SAT ni bancos. La lista de bancos por prefijo de CLABE es parcial.
- No hay backend: ni depósito real, ni firma con validez legal, ni persistencia.

## Flujo de trabajo con git

Cada cambio se desarrolló en su rama y se integró a `main` con un merge:

| Rama | Contenido |
|---|---|
| `refactor/modularizar` | Separación del prototipo en módulos CSS/JS, verificada pixel a pixel |
| `feature/validaciones-y-finanzas` | Validadores y pruebas del cálculo de crédito |
| `feature/formulario-datos` | Botón de continuar, asistente y paso 1 |
| `feature/contrato-firma` | Contrato, tabla de amortización y firma |
| `feature/comprobante-final` | Comprobante, impresión y reinicio |
| `docs/readme` | Esta documentación |
