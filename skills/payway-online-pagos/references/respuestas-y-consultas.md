# Respuestas, consultas y errores

## Objeto de pago

Lo devuelven `POST /payments` (`201`, o `402` si se rechaza), `GET /payments/{payment_id}` y `PUT /payments/{payment_id}`; `GET /payments` devuelve una lista.

| Campo | Tipo | Detalle |
|---|---|---|
| `id` | integer | `payment_id` |
| `site_transaction_id` | string | |
| `payment_method_id` | integer | |
| `card_brand` | string | |
| `amount` | integer | Centavos |
| `currency` | string | `ars`, `usd` |
| `status` | string | `approved`, `rejected`, `pre_approved`, `pending`, `cancelled`, `refunded` |
| `status_details.ticket` | string o null | Máx. 6 |
| `status_details.card_authorization_code` | string o null | Máx. 6 |
| `status_details.address_validation_code` | string o null | Máx. 7 |
| `status_details.error` | object o null | `type`, `reason.id` (0 a 99), `reason.description`, `reason.additional_description` |
| `date` | string | ISO 8601 |
| `bin` | string | 6 dígitos |
| `installments` | integer | `null` en pagos distribuidos según los ejemplos |
| `first_installment_expiration_date` | string o null | |
| `payment_type` | string | `single`, `distributed` |
| `sub_payments` | array | Ver `payway-online-pago-distribuido` |
| `site_id` | string | Máx. 8 |
| `token` | string | Token usado |
| `customer` | object o null | `id`, `email` |
| `customer_token` | string o null | Token de tarjeta guardada |
| `card_data` | string | Referencia, p. ej. `/tokens/15403386` |
| `confirmed` | object o null | Captura: `id`, `origin_amount`, `date` |
| `pan` | string | PAN tokenizado |
| `payment_mode` | string o null | |
| `fraud_detection` | object o null | `status` |
| `aggregate_data` | object o null | |
| `establishment_name` | string o null | |
| `spv` | null | |
| `authenticated_token` | string o null | |
| `emv_issuer_data` | string o null | |

Obligatorios según la especificación: `id`, `site_transaction_id`, `payment_method_id`, `card_brand`, `amount`, `currency`, `status`, `status_details`, `date`, `bin`, `installments`, `payment_type`, `sub_payments`, `site_id`, `token`.

## GET /payments

| Query | Detalle |
|---|---|
| `siteOperationId` | El `site_transaction_id`, máx. 40. Si se envía, ignora la paginación y devuelve solo ese pago |
| `offset` | Mín. 0, por defecto 0 |
| `pageSize` | 1 a 100, por defecto 50 |
| `dateFrom` | `YYYY-MM-DD` |
| `dateTo` | `YYYY-MM-DD` |

Respuesta `200`: `{ "limit", "offset", "hasMore", "results": [pago] }`. El tamaño de página se pide con `pageSize` y vuelve como `limit`.

## GET /payments/{payment_id}

`payment_id`: entero. Respuesta `200` con el objeto de pago.

## Errores

| Operación | HTTP | Cuerpo |
|---|---|---|
| POST | `400` | `error_type: "invalid_request_error"`, `validation_errors: [{code, param}]` |
| POST | `400` | ejemplo `invalid_param` / `currency` |
| POST | `400` | ejemplo `invalid_param` / `token` (inválido o expirado) |
| POST | `400` | ejemplo `repeated` / `site_transaction_id` |
| Todas | `401` | `{"message": "Invalid authentication credentials"}` |
| POST | `402` | Objeto de pago con `status: "rejected"` |
| POST | `404` | `{id, error_type: "not_found_error", entity_name}` (ejemplo "token erróneo", `entity_name: "OperationResource"`) |
| GET lista | `400` | `{code, message, error_type}`, p. ej. `malformed_request_error` |
| GET por id | `404` | `{id, error_type, entity_name}` |

Los motivos de rechazo (`reason.id`) están en `payway-online-pruebas-produccion`.
