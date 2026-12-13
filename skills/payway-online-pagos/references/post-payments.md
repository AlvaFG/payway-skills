# POST /payments: request

Fuentes: https://docs.payway.com.ar/docs/pagos-online/ejecutar-pago y especificación `payway-gateway-api`.

## Campos principales

| Campo | Tipo | Obligatorio | Detalle |
|---|---|---|---|
| `site_transaction_id` | string | Sí | ID único del comercio, hasta 40. La página dice alfanumérico; ejemplos de la especificación usan guiones (`ORDER-12345`) |
| `token` | string | NO PCI | Token de pago de `POST /tokens`, 36 caracteres (UUID) |
| `card_data` | object | PCI | Datos de la tarjeta |
| `card_token_data` | object | Tarjeta guardada en PCI | Ver abajo |
| `payment_method_id` | integer | Sí | Ver `medios-de-pago.md`. La página lo describe como "numérico de 10 caracteres" |
| `bin` | string | Sí | `^\d{6}$` |
| `amount` | integer | Sí | Centavos; 1 a 999999999999 |
| `currency` | string | Sí | `ARS`, `USD`; la especificación admite también `ars`, `usd` |
| `installments` | integer | Sí | 1 a 99 |
| `payment_type` | string | Sí | `single` o `distributed` |
| `sub_payments` | array | Sí | `[]` en pago simple |
| `description` | string | No | Hasta 255 |
| `user_id` | string | No | ID del usuario en el comercio |
| `customer` | object | No (se usa para guardar tarjeta) | `id` (máx. 50), `email` (máx. 254) |
| `aggregate_data` | object | Solo agregador | `payway-online-agregador` |
| `token_card_data` | object | No | Network token, ver abajo |

Algunos ejemplos de las páginas envían además `site_id` y `establishment_name`, que no figuran en el request de la especificación.

## card_data

| Campo | Formato |
|---|---|
| `card_number` | `^\d{13,19}$` |
| `card_expiration_month` | MM |
| `card_expiration_year` | YY |
| `security_code` | 3 o 4 dígitos |
| `card_holder_name` | 1 a 60 |
| `card_holder_birthday` | ddmmyyyy |
| `card_holder_door_number` | string, máx. 10 |
| `card_holder_identification` | `type` (`dni`, `cuil`, `cuit`), `number` (7 a 11 dígitos) |
| `ip_address` | IP del titular, máx. 45 |
| `last_four_digits` | 4 dígitos |

## card_token_data

| Campo | Obligatorio | Detalle |
|---|---|---|
| `token` | Sí | Token de tarjeta guardada, máx. 64 (la especificación lo describe como "token de pago generado previamente") |
| `security_code` | No | 3 o 4 dígitos |

## token_card_data (network token)

Solo está en la especificación; ninguna página lo explica.

| Campo | Obligatorio | Detalle |
|---|---|---|
| `token` | Sí | Token de marca, máx. 19 |
| `eci` | Sí | Valores `0`, `2`, `5`, `6`, `7`; declarado string con ejemplo `"05"` |
| `cryptogram` | Sí | Máx. 40 (nota: Visa 40, Master 28) |
| `expiration_month` | Sí | 2 dígitos |
| `expiration_year` | Sí | 2 dígitos (YY) |
| `device_type` | Solo Mastercard (obligatorio) | `1`, `2`, `3` |
| `token_requestor_id` | Solo Mastercard | máx. 11 |
| `remote_commerce_acceptor_identifier` | Solo Mastercard | máx. 111 |

## Ejemplo mínimo NO PCI

```json
{
  "site_transaction_id": "ORDER-12345",
  "token": "b71442ed-099a-4476-914a-e9b07b7733cc",
  "payment_method_id": 1,
  "bin": "450799",
  "amount": 1000,
  "currency": "ARS",
  "installments": 1,
  "payment_type": "single",
  "sub_payments": []
}
```

En PCI se reemplaza `token` por `card_data`.
