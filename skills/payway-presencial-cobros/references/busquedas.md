# Buscar pagos: `POST /payments/searches`

Fuentes: https://docs.payway.com.ar/docs/terminal-integrada-api/consultar-pagos y especificación Payments.
Query `cuit_cuil` obligatorio. Los tres bloques del body son obligatorios.

```json
{
  "filters": [
    { "operation": "btw", "field": "payment_date",
      "values": ["2025-07-10T00:00:00.000Z", "2025-07-10T23:59:59.999Z"] },
    { "operation": "eq", "field": "req_terminal_id", "values": ["38012093"] }
  ],
  "paging": { "page_size": "10", "page_number": "0" },
  "sorting": { "sort_order": "ASC", "sort_by": "payment_date" }
}
```

`page_number` empieza en 0. `sort_order`: `ASC` o `DESC`.

El filtro `payment_date` es obligatorio (según la página) y su rango máximo es de 24 horas de un mismo día.
Fechas: la página usa ISO 8601 UTC; la especificación muestra epoch en milisegundos. Sin confirmar si acepta ambos.

## Campos filtrables
| Campo | Operaciones |
|---|---|
| `payment_id` | `eq` |
| `subnet_acquirer_id` | `eq` |
| `req_terminal_id` | `eq` |
| `terminal_id` | `eq`, `nl` (solo en la especificación) |
| `payment_date` | `btw` |
| `ecr_transaction_id` | `eq`, `nl` |
| `payment_status` | `eq`, `in`, `nin`, `neq` |
| `payment_status_date` | `btw` |
| `payment_amount` | `btw`, `eq`, `neq`, `gt`, `gte`, `lt`, `lte` |
| `card_brand_product` | `eq`, `nl`, `neq` |
| `transaction_receipt` | `btw`, `eq`, `neq`, `nl`, `gt`, `gte`, `lt`, `lte` |
| `batch_number` | `btw`, `eq`, `neq`, `nl`, `gt`, `gte`, `lt`, `lte` |
| `acquirer_response_code` | `eq`, `nl`, `neq` |
| `acquirer_id` | `eq`, `nl`, `neq` |
| `card_type` | `eq`, `nl`, `neq` |
| `qr_code_id` | `eq`, `nl` |
| `error_code` | `eq`, `nl`, `neq` |

## Operaciones
| Operación | Significado | Valores |
|---|---|---|
| `btw` | entre | 2 |
| `eq` / `neq` | igual / distinto | 1 |
| `in` / `nin` | en la lista / fuera de la lista | varios |
| `gt` `gte` `lt` `lte` | comparaciones | 1 |
| `nl` / `nnl` | es nulo / no es nulo | ninguno |
| `lk` / `nlk` | contiene / no contiene texto (solo especificación) | 1 |

La especificación marca `values` como obligatorio también para `nl` y `nnl`.

## Respuesta 200
| Campo | Detalle |
|---|---|
| `current_page` | Página devuelta |
| `total_pages` | Total de páginas |
| `total_elements` | Total de resultados |
| `content_response` | Lista de `{payment_request_data, payment_data}` (la especificación la tipa como lista de strings) |
| `page_size` | Aparece en el ejemplo de la página, no en la especificación |

HTTP: 200, 400, 401, 404 (sin resultados), 409, 500, 503.
