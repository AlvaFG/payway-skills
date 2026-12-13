# Reversals: anulación y devolución referenciada

Fuentes: https://docs.payway.com.ar/docs/terminal-integrada-api/anular-devolver-pago-referenciado y
especificación Reversals. Base: `.../v1/paystore_terminals/terminal_reversals` (`paystore_terminals_mock` en la
especificación; hosts sin confirmar, ver `payway-presencial-autenticacion`).

## Endpoints
| Método y ruta | Query obligatoria | HTTP |
|---|---|---|
| `POST /reversals` | `cuit_cuil` | 200, 400, 401, 404, 409, 500, 503 |
| `GET /reversals/{payment_id}` | `cuit_cuil`, `subnet_acquirer_id` | ídem |
| `PUT /reversals/{payment_id}/cancellations` | `cuit_cuil`, `subnet_acquirer_id` | ídem |
| `POST /reversals/searches` | `cuit_cuil` | ídem |

`cuit_cuil` con guiones. `subnet_acquirer_id`: sandbox `1`, homologación `9`, producción `2`.
404: pago o reversal inexistente, o búsqueda sin resultados. 409: estado incompatible.

## Crear
```json
{
  "reversal_request_data": {
    "subnet_acquirer_id": "9",
    "payment_id": "<payment_id original>",
    "ecr_transaction_id": "123456ABCDEF",
    "terminal_menu_text": "Anular pedido 001",
    "print_copies": "BOTH",
    "print_preview": "NONE",
    "terminals_list": [{ "terminal_id": "38010897" }]
  }
}
```

El ejemplo de la página trae `"print_copies": BOTH` sin comillas (JSON inválido) y omite `print_preview`.

| Campo | Obl. página / especificación | Detalle |
|---|---|---|
| `subnet_acquirer_id` | sí / sí | string, máx. 10 |
| `payment_id` | sí / sí | Pago original en `CONFIRMED` |
| `ecr_transaction_id` | **no / sí** | string, máx. 255 |
| `terminal_menu_text` | sí / sí | máx. 20 |
| `print_copies` | sí / sí | `BOTH` (default), `MERCHANT_ONLY`, `CUSTOMER_ONLY`, `NONE` |
| `print_preview` | **no figura / sí** | Mismos valores; default `BOTH` |
| `terminals_list` | sí / sí | `[{terminal_id}]`, máx. 8 caracteres |
| `ecr_provider`, `ecr_name`, `ecr_version` | **sí / no existen** | Sin confirmar |
| `change_amount` | no / no existe | La página lo describe como vuelto, `"0"` si no aplica |

## Respuesta
`{ "reversal_request_data": {...}, "reversal_data": {...} }`

| Campo de `reversal_data` | Detalle |
|---|---|
| `payment_id` | El del pago original |
| `payment_request` | Request del pago original |
| `payment_data` | Resultado del pago original |
| `reversal_status` | Ver estados |
| `reversal_type` | `VOID` o `REFUND` (los ejemplos de la página no lo incluyen, aunque la especificación lo exige) |
| `reversal_request_date`, `reversal_status_date` | UTC |
| `merchant_id`, `merchant_name`, `cuit_cuil` | |
| `terminal_id`, `terminal_serial`, `terminal_model`, `mobitef_app_vers` | |
| `client_reversal_id`, `server_reversal_id` | integer |
| `reversal_transaction_receipt` | Cupón, máx. 4 |
| `batch_number` | Lote, máx. 3 |
| `reversal_undo_enabled` | Si el adquirente permite deshacer (boolean; el ejemplo trae `"false"` como string) |
| `acquirer_response_code`, `acquirer_response_message`, `acquirer_additional_message`, `acquirer_response_date` | |
| `authorization_code` | |
| `reversal_auth_nsu` | integer |
| `client_receipt_detail`, `merchant_receipt_detail` | Comprobantes, máx. 65535 |
| `errors` | Lista de errores en la especificación; los ejemplos traen un objeto `{code, title}` |
| `refund_balance` | Solo en los ejemplos de la página; sin descripción |

Un ejemplo `REVERSED` trae `errors` con `code` `"03"` y título `PC-1061: Pago no realizado` junto a
`acquirer_response_code` `"00"`. Ninguna fuente lo explica.

`payment_data` usa los campos de la respuesta de pago (ver `payway-presencial-cobros`). `payment_request` usa los
del request de pago, con dos diferencias en esta especificación: `terminal_operation_method` figura como array
(los ejemplos traen string) e `is_tip` como "por defecto: propina".

## Estados
| Estado | Tipo | Significado |
|---|---|---|
| `REVERSAL_REQUEST` | transitorio | Recibida, la terminal no la tomó |
| `PROCESSING_REVERSAL` | transitorio | La terminal la procesa |
| `REVERSED` | final | Hecha |
| `REVERSAL_DECLINED` | final | Rechazada por el adquirente |
| `REVERSAL_ERROR` | final | Error, incluye comunicación |
| `UNDO_REVERSAL_REQUEST` | transitorio | Se pidió cancelarla |
| `PROCESSING_UNDO_REVERSAL` | transitorio | La terminal la está cancelando |
| `REVERSAL_UNDONE` | final | Cancelada |
| `UNDO_REVERSAL_DECLINED` | final | El adquirente no autorizó deshacerla (solo especificación) |

## Cancelar
Sin body. La página lo limita a `REVERSAL_REQUEST`; la especificación, a intenciones no terminales o no tomadas
por la terminal. Secuencia: `UNDO_REVERSAL_REQUEST` → `PROCESSING_UNDO_REVERSAL` → `REVERSAL_UNDONE`. La página
menciona `POST` en el paso a paso, pero su endpoint, su ejemplo y la especificación usan `PUT`.

## Buscar
Body `filters`, `paging` (`page_size`, `page_number` desde 0) y `sorting` (`sort_by`, `sort_order` `ASC`/`DESC`),
los tres obligatorios. Con filtro de fecha, rango máximo de 24 horas.

```json
{
  "filters": [{ "operation": "btw", "field": "reversal_request_date",
    "values": ["2025-07-10T00:00:00.000Z", "2025-07-10T23:59:59.999Z"] }],
  "paging": { "page_size": "10", "page_number": "0" },
  "sorting": { "sort_order": "ASC", "sort_by": "reversal_request_date" }
}
```

| Campo filtrable | Operaciones |
|---|---|
| `payment_id`, `subnet_acquirer_id`, `req_terminal_id` | `eq` |
| `terminal_id`, `ecr_transaction_id`, `qr_code_id`, `reversal_type` | `eq`, `nl` |
| `reversal_request_date`, `payment_status_date` | `btw` |
| `reversal_status` | `eq`, `in`, `nin`, `neq` |
| `payment_amount` | `btw`, `eq`, `neq`, `gt`, `gte`, `lt`, `lte` |
| `transaction_receipt`, `batch_number` | `btw`, `eq`, `neq`, `nl`, `gt`, `gte`, `lt`, `lte` |
| `card_brand_product`, `acquirer_response_code`, `acquirer_id`, `error_code` | `eq`, `nl`, `neq` |

Operaciones posibles: `btw`, `in`, `nin`, `nl`, `nnl`, `eq`, `neq`, `gt`, `gte`, `lt`, `lte`, `lk`, `nlk`.

Respuesta: `current_page`, `total_pages`, `total_elements`, `content_response` (y `page_size` en el ejemplo).
La página muestra cada elemento como `{reversal_request_data, reversal_data}`; la especificación lo anida dentro
de una propiedad `reversal_request_data`. Sin confirmar.

## Recomendación nuestra, no de Payway

- Decidir el resultado por `reversal_status`, no por la presencia de `errors`.
