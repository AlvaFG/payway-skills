# `sub_payments`

## Request (distribución por monto)

| Campo | Obligatorio | Detalle |
|---|---|---|
| `site_id` | Sí | Máx. 8 |
| `amount` | Sí | Centavos, 1 a 999999999999 |
| `installments` | Sí | 1 a 99 |

```json
{
  "payment_type": "distributed",
  "amount": 220000,
  "sub_payments": [
    { "site_id": "20240007", "installments": 1, "amount": 120000 },
    { "site_id": "20240008", "installments": 1, "amount": 100000 }
  ]
}
```

El resto del body es el de un pago simple (`payway-online-pagos`).

## Respuesta

| Campo | Detalle |
|---|---|
| `subpayment_id` | ID del pago parcial |
| `site_id` | Máx. 8 |
| `amount` | Centavos |
| `installments` | 1 a 99 |
| `status` | `approved`, `rejected`, `pre_approved`, `pending`, `cancelled`, `refunded` |
| `ticket` | Máx. 6, `null` si no fue exitoso |
| `card_authorization_code` | Máx. 6, `null` si no fue exitoso |
| `tid` | Aparece (`null`) en ejemplos de la página; no está en la especificación |

El `site_id` de nivel superior de la respuesta no necesariamente es uno de los de `sub_payments`.

## Devolución

`POST /payments/{payment_id}/refunds`:

```json
{ "sub_payments": [ { "id": 1628971, "amount": 500 } ] }
```

`id` es el identificador del pago parcial.

## Nota sobre la fuente

En el ejemplo NO PCI por porcentaje, el request rotulado como de `/tokens` apunta a la URL de `/payments`. La URL correcta para tokenizar es `/tokens`.
