# Propina y retiro de efectivo

Fuentes: páginas `propina` y `extra-cash` de Terminal integrada, especificación Payments.

| Campo | Tipo | Detalle |
|---|---|---|
| `change_amount` | string, máx. 12 | Centavos, sin separadores. Propina si `is_tip` es `true`; si no, retiro de efectivo. `"0"` si no se usa |
| `is_tip` | boolean | Si falta, se presume `false` |

Fragmento de `payment_request_data` para una compra de $87.000 con propina de $4.000 cargada en la caja:

```json
{ "payment_amount": "8700000", "change_amount": "400000", "is_tip": true }
```

## Propina
Dos modos, según la configuración del comercio:
- **Desde la terminal:** enviar `is_tip: true` y `change_amount: "0"`. La terminal ofrece porcentajes y
  recalcula el total.
- **Desde la caja:** preguntar al cliente antes y enviar el monto; la terminal recibe el total final.

El total procesado es compra más propina. Rubros donde se usa, según la página: gastronomía, bares y
cafeterías, hotelería, belleza y spa, taxis y transporte, estaciones de servicio.

## Retiro de efectivo
La terminal muestra el total, el cliente paga con débito o prepaga y el comercio entrega el efectivo. El
resultado se ve en el estado de la transacción.
