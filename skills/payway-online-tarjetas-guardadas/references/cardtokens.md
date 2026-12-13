# Tarjetas guardadas: campos

Header `apikey`: Private API Key para listar y borrar.

## En POST /payments

| Campo | Cuándo | Detalle |
|---|---|---|
| `customer.id` | Primer pago | ID del cliente en el comercio, máx. 50 |
| `customer.email` | Primer pago | Máx. 254 |
| `card_token_data.token` | Recompra PCI | Obligatorio dentro del objeto, máx. 64 |
| `card_token_data.security_code` | Recompra PCI | 3 o 4 dígitos |
| `token` | Recompra NO PCI | El `id` del `/tokens` hecho con el token de tarjeta |

El resto de los campos es el de un pago normal (`bin`, `payment_method_id`, etc.). Respuesta: `customer_token` (máx. 64) o `null`.

## POST /tokens con token de tarjeta

| Campo | Detalle |
|---|---|
| `token` | Token de tarjeta, máx. 64 |
| `security_code` | CVV |

Devuelve un token de pago como cualquier `/tokens` (`id`, `status`, `bin`, `last_four_digits`, `date_due`, `cardholder`, ...).

## GET /usersite/{id}/cardtokens

Respuesta `200`: `{"tokens": [ ... ]}`.

| Campo | Tipo | Detalle |
|---|---|---|
| `token` | string | Token de tarjeta, máx. 64 |
| `payment_method_id` | integer | |
| `bin` | string | 6 dígitos |
| `last_four_digits` | string | 4 |
| `expiration_month` | string | 2 |
| `expiration_year` | string | 2 |
| `card_holder.name` | string | 1 a 60 |
| `card_holder.identification` | object | `type` (`dni`, `cuil`, `cuit`), `number` |
| `expired` | boolean | |

Acá el objeto se llama `card_holder`; en la respuesta de `/tokens`, `cardholder`.

Errores: `401`, `404` (ambos `{"message": "..."}`). La especificación no muestra paginación.

## DELETE /cardtokens/{token}

`{token}`: token de tarjeta, máx. 64.

| HTTP | Significado |
|---|---|
| `204` | Eliminado |
| `401` | API Key inválida |
| `404` | No encontrado |

El borrado solo está en la especificación; ninguna página oficial lo describe.
