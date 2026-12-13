# Consultar, estados y cancelar

Fuentes: páginas `consultar-estado` y `cancelar-pago` de Terminal integrada y especificación Payments.

## `GET /payments/{payment_id}`
Query: `cuit_cuil` y `subnet_acquirer_id`, ambos obligatorios. Devuelve `payment_request_data` y `payment_data`.
Polling cada 5 segundos mientras el estado sea transitorio (menos genera requests de más; más demora al operador).

HTTP: 200, 400, 401, 404 (no existe para ese comercio), 409, 500, 503.

## Estados
| Estado | Tipo | Significado |
|---|---|---|
| `PAYMENT_REQUEST` | transitorio | Creado, la terminal no lo tomó |
| `PROCESSING_PAYMENT` | transitorio | La terminal captura el medio de pago y habla con el adquirente |
| `UNDO_REQUEST` | transitorio | Se pidió cancelar (no está en el enum de la especificación) |
| `PROCESSING_UNDO` | transitorio | La terminal está cancelando (no está en el enum de la especificación) |
| `CONFIRMED` | final | Autorizado y confirmado |
| `DECLINED` | final | Rechazado; mirar `acquirer_response_code` y `acquirer_additional_message` |
| `UNDONE` | final | Cancelado antes de confirmarse |
| `ERROR` | final | Error al procesar |

## `PUT /payments/{payment_id}/cancellations`
| Query | Obligatorio | Detalle |
|---|---|---|
| `cuit_cuil` | sí | |
| `subnet_acquirer_id` | sí | |
| `order_notes` | no | Texto de intervención manual (soporte), máx. 65535 |

Sin body. Secuencia según la página: `PAYMENT_REQUEST` → `UNDO_REQUEST` → `PROCESSING_UNDO` → `UNDONE`; verificar
con `GET /payments/{payment_id}`. El ejemplo de respuesta muestra `UNDONE` directamente. Sin impacto financiero.

**Sin confirmar:** la especificación describe que cancela pagos "que aún no fueron tomados por la terminal o en
un estado final"; las páginas solo permiten `PAYMENT_REQUEST`, y cancelar un `CONFIRMED` da 409.

HTTP: 200, 400, 401, 404, 409 (estado no cancelable), 500, 503.

## Si la terminal no toma el cobro
Queda en `PAYMENT_REQUEST`. Causas que da Payway: terminal sin red o sin conexión con Payway, `terminal_id` que
no es el del equipo encendido, u otra operación en curso.
También puede estar desintegrada ("Modo integrado", ver `payway-presencial-pruebas-produccion`).

La documentación **no dice** si una intención de cobro que nadie toma vence sola, ni cuándo.
