# Settlements

Fuentes: https://docs.payway.com.ar/docs/terminal-integrada-api/cierre-de-lote y especificación Settlements.
Base: `.../v1/paystore_terminals/terminal_settlements` (`paystore_terminals_mock` en la especificación; hosts sin
confirmar, ver `payway-presencial-autenticacion`).

## Endpoints
| Método y ruta | Query obligatoria | HTTP |
|---|---|---|
| `POST /settlements` | `cuit_cuil`, `subnet_acquirer_id`, `terminal_id`, `print_receipt` | 200, 400, 401, 404, 409, 500, 503 |
| `GET /settlements/{settlement_id}` | `cuit_cuil`, `subnet_acquirer_id` | ídem |
| `POST /settlements/searches` | `cuit_cuil` | ídem |

| Parámetro | Detalle |
|---|---|
| `cuit_cuil` | máx. 14. La página dice solo dígitos, su ejemplo usa guiones y otras fuentes piden guiones: sin confirmar |
| `subnet_acquirer_id` | máx. 10; homologación `9`, producción `2` |
| `terminal_id` | máx. 8 |
| `print_receipt` | Si la terminal imprime el comprobante; default `true` |
| `settlement_id` | UUID, máx. 36 |

```bash
curl -X POST 'https://api-homo.payway.com.ar/v1/paystore_terminals/terminal_settlements/settlements?cuit_cuil=<cuit>&subnet_acquirer_id=9&terminal_id=38010897&print_receipt=false' \
  -H 'Authorization: Bearer <token>'
```

## Respuesta: `{ "settlements_data": {...} }`
| Campo | Detalle |
|---|---|
| `settlement_id` | Obligatorio |
| `terminal_id` | Obligatorio |
| `cuit_cuil` | Obligatorio |
| `subnet_acquirer_id` | Obligatorio |
| `settlement_status` | Obligatorio |
| `settlement_request_date`, `settlement_status_date` | Obligatorios; reloj del servidor, UTC |
| `print_receipt` | boolean en la especificación, string en los ejemplos |
| `merchant_id`, `merchant_name` | |
| `terminal_serial`, `terminal_model`, `mobitef_app_vers` | |
| `batch_number` | Lote cerrado (Prisma/AMEX), máx. 3 |
| `acquirer_response_code`, `acquirer_additional_message` | |
| `merchant_receipt_detail` | Texto del comprobante con totales por marca, máx. 65535 |
| `errors` | `{status, code, message, title}` si falló |

## Estados
| Estado | Tipo | Significado |
|---|---|---|
| `SETTLEMENT_REQUEST` | transitorio | Recibido, la terminal no lo tomó |
| `PROCESSING_SETTLEMENT` | transitorio | La terminal habla con el adquirente |
| `CONFIRMED` | final | Autorizado; recién ahora se acreditan las ventas |
| `DECLINED` | final | Rechazado por el adquirente |
| `ERROR` | final | Error, incluye comunicación |

## Buscar
```json
{
  "filters": [{ "operation": "btw", "field": "settlement_request_date",
    "values": ["2025-10-07T00:00:00.000Z", "2025-10-07T23:59:59.999Z"] }],
  "paging": { "page_size": "10", "page_number": "0" },
  "sorting": { "sort_order": "ASC", "sort_by": "settlement_request_date" }
}
```

`filters`, `paging` (`page_number` desde 0) y `sorting` (`ASC`/`DESC`) son obligatorios. Las fuentes no dicen el
rango máximo de fechas para cierres. La especificación muestra fechas como epoch en ms; la página, ISO 8601.

| Campo filtrable | Operaciones |
|---|---|
| `settlement_id`, `subnet_acquirer_id`, `terminal_id` | `eq` |
| `settlement_request_date`, `settlement_status_date` | `btw` |
| `settlement_status` | `eq`, `in`, `nin`, `neq` |
| `batch_number` | `btw`, `eq`, `neq`, `nl`, `gt`, `gte`, `lt`, `lte` |
| `acquirer_response_code`, `error_code` | `eq`, `nl`, `neq` |

Operaciones posibles: `btw`, `in`, `nin`, `nl`, `nnl`, `eq`, `neq`, `gt`, `gte`, `lt`, `lte`, `lk`, `nlk`.

Respuesta: `current_page`, `total_pages`, `total_elements`, `page_size` y `content_response`, lista de
`{settlements_data}`.
