# POST /tokens

Genera un token de pago a partir de los datos sensibles de la tarjeta. Header `apikey` con la Public API Key. Éxito: `201` (según la especificación).

## Request con tarjeta

La especificación no marca ningún campo como obligatorio y las páginas no traen tabla de obligatoriedad.

| Campo | Tipo | Formato | Descripción |
|---|---|---|---|
| `card_number` | string | `^\d{13,19}$` | Número de tarjeta, sin espacios ni guiones |
| `card_expiration_month` | string | MM, `^(0[1-9]\|1[0-2])$` | Mes de vencimiento |
| `card_expiration_year` | string | YY, `^\d{2}$` | Año de vencimiento |
| `security_code` | string | `^\d{3,4}$` | CVV/CVC |
| `card_holder_name` | string | 1 a 60 | Titular como figura en la tarjeta |
| `card_holder_birthday` | string | ddmmyyyy, 8 | Fecha de nacimiento |
| `card_holder_door_number` | string | máx. 10 | Número de puerta. Los ejemplos de las páginas lo envían como número |
| `card_holder_identification.type` | string | `dni`, `cuil`, `cuit` | Tipo de documento (obligatorio dentro del objeto) |
| `card_holder_identification.number` | string | `^\d{7,11}$` | Número de documento (obligatorio dentro del objeto) |

## Request con tarjeta guardada

| Campo | Tipo | Formato | Descripción |
|---|---|---|---|
| `token` | string | máx. 64 | Token de tarjeta (`customer_token`) |
| `security_code` | string | `^\d{3,4}$` | CVV |

Detalle del flujo en `payway-online-tarjetas-guardadas`.

## Respuesta

| Campo | Tipo | Detalle |
|---|---|---|
| `id` | string (UUID, máx. 36) | Token de pago |
| `status` | string | `active`, `used`, `expired` |
| `bin` | string | `^\d{6,8}$` (6 u 8 dígitos) |
| `last_four_digits` | string | 4 dígitos |
| `card_number_length` | integer | Longitud del número |
| `security_code_length` | integer | La especificación admite `3` o `4`; un ejemplo de la página de pago distribuido muestra `0` |
| `expiration_month` | integer | 1 a 12 |
| `expiration_year` | integer | YY |
| `date_created` | string | ISO 8601 |
| `date_due` | string | Vencimiento del token, ISO 8601 |
| `cardholder.name` | string | |
| `cardholder.identification` | object | `type`, `number` |

Todos obligatorios en la especificación salvo `security_code_length`. Algunos ejemplos de las páginas devuelven además `cardholder.birthday` y `cardholder.nro_puerta`, que no están en la especificación.

`/payments` pide `bin` de exactamente 6 dígitos, aunque acá puede venir de hasta 8.

## Errores

| HTTP | Cuerpo | Causa |
|---|---|---|
| `400` | `{"error_type": "invalid_request_error", "validation_errors": [{"code": "CardData", "param": "expired card"}]}` | Tarjeta vencida |
| `400` | igual, con `"param": "invalid card_number"` | Número de tarjeta inválido |
| `401` | `{"message": "Invalid authentication credentials"}` | API Key inválida o inexistente, o de otro entorno |
| `403` | `{"message": "You cannot consume this service"}` | API Key sin permisos: revisar habilitaciones del sitio con el focal técnico |

Cada elemento de `validation_errors` tiene `code` y `param`.
