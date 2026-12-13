# Multiestablecimiento

Fuentes: https://docs.payway.com.ar/docs/terminal-integrada-api/multiestablecimiento y especificaciones
Payments y Refunds (que lo llaman MultiMerchant).

La caja elige el establecimiento en cada operación con `merchant_group_code`: el número de comercio de la
marca con la que se opera.

| Campo | Tipo | Detalle |
|---|---|---|
| `merchant_group_code` | string, máx. 15 dígitos | Opcional salvo en terminales parametrizadas para multiestablecimiento |

- Disponible en `POST /payments` (dentro de `payment_request_data`) y en `POST /refunds` (en la raíz del body).
- Las fuentes no lo mencionan para `POST /reversals`.
- Todos los establecimientos comparten el CUIT.
- Marcas: Visa, Mastercard, Amex.

```json
{ "terminal_operation_method": "CARD", "merchant_group_code": "0061361945" }
```

Enviarlo como string: puede empezar con ceros.
