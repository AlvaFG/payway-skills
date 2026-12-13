# Errores

Fuente: https://docs.payway.com.ar/docs/pagos-online/errores y especificación `payway-gateway-api`.

## Autenticación y request

| Endpoint | Error | Causa | Acción |
|---|---|---|---|
| `/tokens`, `/payments` | `401 Invalid authentication credentials` | API Key inválida o inexistente | Verificar la del entorno |
| `/tokens` | `403 You cannot consume this service` | API Key sin permisos | Focal técnico |
| `/payments` | `402 Pago rechazado por el procesador` | Fondos, tarjeta o establecimiento inválidos | Según el motivo; p. ej. otro medio |
| `/payments` | `400 Error en la solicitud` | Faltan campos | Revisar el formato |
| `/payments` | Timeout (transacción estimada: 6 segundos) | Sin respuesta | `GET /payments` con `siteOperationId` = `site_transaction_id` |

## Formas del cuerpo de error (especificación)

| `error_type` / forma | Dónde |
|---|---|
| `invalid_request_error` + `validation_errors: [{code, param}]` | `400` de `/tokens` y `/payments`. Ejemplos: `CardData`/`expired card`, `CardData`/`invalid card_number`, `invalid_param`/`currency`, `invalid_param`/`token`, `repeated`/`site_transaction_id` |
| `invalid_status_error` + `validation_errors: {status}` | `400` de devoluciones |
| `malformed_request_error` + `code`, `message` | `400` de `GET /payments` (ejemplo `Invalid Json`) |
| `not_found_error` + `entity_name`, `id` | `404` |
| `{message}` | `401`, `403`, algunos `404` |

## Campos de `status_details` ante un rechazo

| Campo | Significado |
|---|---|
| `error.type` | Tipo de error (p. ej. `insufficient_amount`, `invalid_card`) |
| `error.reason.id` | ID del motivo, propio del medio de pago |
| `error.reason.description` | Mensaje ISO del motivo |
| `error.reason.additional_description` | Información del medio de pago |
| `card_authorization_code` | Solo con transacción exitosa (vacío en rechazos) |
| `address_validation_code` | Validación de dirección, operaciones Visa |

La página avisa que en Sandbox los códigos del medio de pago no son visibles porque no se envía al medio real; los casos de prueba y los ejemplos sí muestran 05 y 51. Sin confirmar.

Las fuentes solo muestran los `type` `insufficient_amount` e `invalid_card`.

## Motivos del autorizador

| ID | Descripción corta | Indicación |
|---|---|---|
| 01 | PEDIR AUTORIZACIÓN | Pedir autorización telefónica; si se aprueba, cargar el código y dejar la operación OFFLINE |
| 02 | PEDIR AUTORIZACIÓN | Igual que 01 |
| 03 | COMERCIO INVÁLIDO | Verificar parámetros: código de comercio mal cargado |
| 04 | CAPTURAR TARJETA | Denegada, capturar la tarjeta |
| 05 | DENEGADA | Denegada |
| 07 | RETENGA Y LLAME | Denegada, llamar al Centro de Autorizaciones |
| 08 | INGRESO MANUAL INCORRECTO | Ingreso manual incorrecto |
| 12 | TRANSAC. INVÁLIDA | Transacción no reconocida |
| 13 | MONTO INVÁLIDO | Error de formato en el importe |
| 14 | TARJETA INVÁLIDA | Denegada, tarjeta no corresponde |
| 19 | AUTO APPROVE IN RECEIVEPAYMENT | Sin otra indicación |
| 25 | NO EXISTE ORIGINAL | Denegada, registro no encontrado |
| 28 | SERVICIO NO DISPONIBLE | Reintentar en unos segundos |
| 30 | ERROR EN FORMATO | Error en el formato del mensaje |
| 31 | THE PARAMETER MUST BE SPECIFIED | Parámetro requerido cuando se envía otro |
| 38 | EXCEDE ING. DE PIN | Denegada, excede reintentos de PIN |
| 39 | INGRESO MANUAL INCORRECTO | Ingreso manual incorrecto |
| 43 | RETENER TARJETA | Denegada, retener tarjeta |
| 45 | NO OPERA EN CUOTAS | Denegada, tarjeta inhibida para cuotas |
| 46 | TARJETA NO VIGENTE | Denegada, aún no vigente |
| 47 | PIN REQUERIDO | Denegada, requiere PIN |
| 48 | EXCEDE MÁX. CUOTAS | Denegada, excede cuotas permitidas |
| 49 | ERROR FECHA VENCIM. | Formato de vencimiento erróneo |
| 50 | ENTREGA SUPERA LIMITE | Entrega supera límite |
| 51 | FONDOS INSUFICIENTES | Denegada, sin fondos |
| 53 | CUENTA INEXISTENTE | Denegada, sin cuenta asociada |
| 54 | TARJETA VENCIDA | Denegada, expirada |
| 55 | PIN INCORRECTO | Denegada, PIN incorrecto |
| 56 | TARJ. NO HABILITADA | Denegada, emisor no habilitado |
| 57 | TRANS. NO PERMITIDA | No permitida a esa tarjeta |
| 58 | SERVICIO INVÁLIDO | No permitida a esa terminal |
| 61 | EXCEDE LÍMITE | Denegada, excede el límite remanente |
| 65 | EXCEDE LIM. TARJETA | Denegada, excede el límite remanente |
| 76 | LLAMAR AL EMISOR | Autorización telefónica, como 01 |
| 77 | ERROR PLAN/CUOTAS | Denegada, cuotas inválidas para el plan |
| 89 | TERMINAL INVÁLIDA | Denegada, terminal no habilitada por el emisor |
| 91 | EMISOR FUERA LÍNEA | Autorización telefónica, como 01 |
| 94 | NRO. SEC. DUPLICAD | Denegada; reenviar incrementando en uno el system trace |
| 95 | RE-TRANSMITIENDO | Diferencias en la conciliación del cierre; enviar Batch Upload |
| 96 | ERROR EN SISTEMA | Falla del sistema; autorización telefónica |
| 97 | ERROR EN SISTEMA HOST | Error en sistema host |
| 98 | VER RECHAZO EN TICKET | Imprimir lo informado en el campo ISO 63 |

## Soporte

Contactar solo si el error persiste con datos de prueba válidos, el comportamiento no coincide con lo documentado o el estado del pago no puede determinarse. Incluir `site_transaction_id`, `payment_id`, entorno, request y response completos.

Soporte post despliegue: Webcenter, `https://webcenter.prismamp.com/`, con usuario pedido al ejecutivo comercial.

## Recomendación nuestra, no de Payway

- Al enviar requests a soporte, enmascarar tarjeta, CVV y API Keys.
- No mostrar al comprador el texto crudo del motivo; mapearlo a un mensaje propio, y no sugerir reintento automático.
- Varias indicaciones del autorizador (teléfono, OFFLINE, system trace) son de operatoria presencial: no seguirlas al pie de la letra en la integración online.
