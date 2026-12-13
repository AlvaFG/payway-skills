---
name: payway-presencial-adicionales
description: "Usar en Payway Terminal integrada por API para sumar propina a un cobro (is_tip), entregar efectivo junto con la compra (retiro de efectivo, extra cash, cashback) o elegir el establecimiento con merchant_group_code en una terminal compartida (multiestablecimiento). No usar para el ciclo normal del cobro (payway-presencial-cobros) ni para devoluciones en sí (payway-presencial-devoluciones)."
---

# Payway Terminal integrada: propina, retiro y multiestablecimiento

Skill no oficial. Solo se probó en parte, contra el ambiente simulado de homologación: lo que figura en
`payway-presencial-certificacion`. Visto ahí: con propina o extracción, `authorized_payment_amount` trae solo la
compra, y el resto viene en `change_amount`; sumar los dos para conciliar. Son campos extra de `POST /payments` (y, en
multiestablecimiento, de `POST /refunds`); el resto del flujo está en `payway-presencial-cobros`.

## Elegir
| Necesidad | `is_tip` | `change_amount` |
|---|---|---|
| Venta común | omitido o `false` | `"0"` |
| Retiro de efectivo | omitido o `false` | monto a entregar |
| Propina que elige el cliente en la terminal | `true` | `"0"` |
| Propina cargada en la caja | `true` | monto de la propina |

`payment_amount` es siempre el importe de la compra; todo en centavos como string.

## Límites
- **Propina:** mínimo $10 (`"1000"`) y máximo 20% del monto original; solo rubros habilitados. Según Payway no
  paga comisiones.
- **Retiro:** solo débito y prepaga; depende de la habilitación y del límite del adquirente y del comercio.
- **Multiestablecimiento:** mismo CUIT; Visa, Mastercard y Amex; `merchant_group_code` de hasta 15 dígitos,
  obligatorio si la terminal está parametrizada así.

## Trampas
- Olvidar `is_tip: true` convierte la propina en retiro de efectivo.
- La especificación de reversals describe `is_tip` como "por defecto: propina", al revés que Payments y las
  páginas. Sin confirmar.
- La página de propina escribe `change_amunt` en un paso: es una errata; el campo es `change_amount`.
- Sin `merchant_group_code` en una terminal multiestablecimiento la operación se rechaza; con un valor inválido,
  se rechaza por comercio inválido.

## Recomendación nuestra, no de Payway
- Validar los límites de propina en la caja antes de enviar.
- No entregar el efectivo hasta ver `CONFIRMED` y `change_amount` en la respuesta.
- Guardar con cada venta el `merchant_group_code` usado, para devolver sobre el mismo establecimiento.
- Enviar `is_tip` siempre explícito cuando `change_amount` no sea `"0"`.

## Referencias
- [Propina y retiro de efectivo](references/propina-y-retiro.md)
- [Multiestablecimiento](references/multiestablecimiento.md)

## Fuentes oficiales
- https://docs.payway.com.ar/docs/terminal-integrada-api/extra-cash
- https://docs.payway.com.ar/docs/terminal-integrada-api/propina
- https://docs.payway.com.ar/docs/terminal-integrada-api/multiestablecimiento
