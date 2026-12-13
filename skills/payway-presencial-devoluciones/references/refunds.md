# Refunds: devolución no referenciada

Fuentes: https://docs.payway.com.ar/docs/terminal-integrada-api/devolver-pago-no-referenciado y especificación
Refunds. Base: `.../v1/paystore_terminals/terminal_refunds` (`paystore_terminals_mock` en la especificación;
hosts sin confirmar). Requiere habilitación del adquirente y homologación de la API Refunds. La especificación
marca estas operaciones como no habilitadas en sandbox (`x-sandbox-enabled: false`).

## Endpoints
| Método y ruta | Query obligatoria | HTTP |
|---|---|---|
| `POST /refunds` | `cuit_cuil` | 200, 400, 401, 404, 409, 500, 503 |
| `GET /refunds/{refund_id}` | `cuit_cuil`, `subnet_acquirer_id` | ídem |
| `PUT /refunds/{refund_id}/cancellations` | `cuit_cuil`, `subnet_acquirer_id` | ídem |
| `POST /refunds/searches` | `cuit_cuil` | ídem |

409 al crear: la terminal ya tiene una transacción pendiente. 409 al cancelar: ya procesada o no cancelable.

## Crear
El body va **plano** (sin objeto envolvente):

```json
{
  "subnet_acquirer_id": "9",
  "refund_amount": "110200",
  "terminal_menu_text": "Devolucion NR",
  "ecr_provider": "Software Company",
  "ecr_name": "Software Name",
  "ecr_version": "1.0",
  "ecr_transaction_id": null,
  "print_copies": "BOTH",
  "terminals_list": [{ "terminal_id": "38010897" }]
}
```

| Campo | Obl. página / especificación | Detalle |
|---|---|---|
| `subnet_acquirer_id` | sí / sí | string, máx. 10 |
| `refund_amount` | sí / sí | Centavos, máx. 12 |
| `terminal_menu_text` | sí / sí | máx. 20 |
| `ecr_provider` | sí / sí | máx. 40 |
| `ecr_name` | sí / sí | máx. 40 (en Payments es 20) |
| `ecr_version` | sí / sí | máx. 20 |
| `ecr_transaction_id` | **no / sí** | La página: enviar siempre `null`. La especificación: máx. 255, filtrable, ejemplo `"123345"` |
| `print_copies` | **sí / no** | `BOTH` (default), `MERCHANT_ONLY`, `CUSTOMER_ONLY`, `NONE` (la página escribe `CUSTOMERz_ONLY`, errata) |
| `print_preview` | no figura / no | Mismos valores; default `BOTH` |
| `terminals_list` | sí / sí | Mínimo 1 |
| `currency_code` | no figura / no | `"032"` (default) o `"840"` |
| `card_brand_product` | no figura / no | máx. 2; null acepta cualquier marca; no usar en QR |
| `merchant_group_code` | no figura / no | máx. 15; obligatorio en terminales multiestablecimiento |

La página ejemplifica `$11,00` como `"110300"` y su request usa `"110200"` para "$11,00": once pesos en
centavos son `"1100"`, como en la especificación.

## Respuesta
`{ "refund_request_data": {...}, "refund_data": {...} }`

| Campo de `refund_data` | Fuente |
|---|---|
| `refund_id` (máx. 36), `refund_status`, `refund_request_date`, `refund_status_date` | especificación, obligatorios |
| `tid` | especificación |
| `merchant_id`, `merchant_name`, `cuit_cuil` | ejemplos de la página |
| `terminal_id`, `terminal_serial`, `terminal_model`, `mobitef_app_vers` | ejemplos de la página |
| `card_brand_product`, `refund_client_id`, `refund_transaction_receipt`, `batch_number` | ejemplos de la página |
| `acquirer_response_code`, `authorization_code`, `refund_auth_nsu` | ejemplos de la página |
| `client_receipt_detail`, `merchant_receipt_detail` | ejemplos de la página |
| `errors` (`{code, title}`) | ejemplos de la página |

## Estados
| Estado | Tipo | Significado |
|---|---|---|
| `REFUND_REQUEST` | transitorio | Recibida, sin procesar |
| `PROCESSING_REFUND` | transitorio | La terminal pide la tarjeta o habla con el autorizador |
| `UNDO_REQUEST` | transitorio | La caja pidió cancelarla |
| `CONFIRMED` | final | Autorizada |
| `DECLINED` | final | Rechazada |
| `UNDONE` | final | Cancelada antes de procesarse |
| `ERROR` | final | Error, incluye comunicación |

## Cancelar
`PUT /refunds/{refund_id}/cancellations`, sin body, solo en `REFUND_REQUEST`; pasa a `UNDONE`.

## Buscar
```json
{
  "filters": [{ "operation": "btw", "field": "refund_request_date",
    "values": ["2025-09-16T00:00:00.000Z", "2025-09-16T23:59:59.999Z"] }],
  "paging": { "page_size": "10", "page_number": "0" },
  "sorting": { "sort_order": "ASC", "sort_by": "refund_request_date" }
}
```

`filters`, `paging` y `sorting` son obligatorios. **La lista de campos filtrables no está documentada** (la
especificación lo dice y pide validarlo con Payway). Solo aparecen en ejemplos `refund_request_date`,
`req_terminal_id` y `refund_status`. Operaciones: `btw`, `in`, `nin`, `nl`, `nnl`, `eq`, `neq`, `gt`, `gte`,
`lt`, `lte`, `lk`, `nlk`.

Respuesta: `content_response` (obligatorio), `page_size`, `total_pages`, `current_page`, `total_elements`.
