---
name: payway-presencial-devoluciones
description: "Usar para devolver dinero en Payway Terminal integrada por API, ya sea anular o devolver un pago confirmado (reversals, con payment_id) o hacer una devolución no referenciada (refunds, sin pago original), consultarlas, buscarlas y cancelarlas mientras están pendientes. No usar para cancelar un cobro que la terminal todavía no procesó (payway-presencial-cobros), para el cierre de lote, ni para devoluciones de Pagos online (payway-online-operaciones)."
---

# Payway Terminal integrada: anulaciones y devoluciones

Skill no oficial. Solo se probó en parte, contra el ambiente simulado de homologación: lo que figura en
`payway-presencial-certificacion`.

## Qué usar
| Situación | Operación |
|---|---|
| Pago en `PAYMENT_REQUEST` | Cancelar el pago (`payway-presencial-cobros`), no es devolución |
| Pago `CONFIRMED` y se tiene su `payment_id` | `POST /reversals` (referenciada) |
| Sin `payment_id`, o se devuelve en otra terminal | `POST /refunds` (no referenciada; requiere habilitación y homologación) |

En reversals el adquirente decide según el cierre de lote: `reversal_type` `VOID` (anulación, antes del cierre,
sin impacto en la liquidación) o `REFUND` (devolución, después; débito en la próxima liquidación).

## Flujo (ambas)
1. Crear: queda en `REVERSAL_REQUEST` o `REFUND_REQUEST`.
2. La terminal toma la operación; el operador y el cliente la completan.
3. Hacer polling hasta un estado final.
   - Reversal: `GET /reversals/{payment_id}` (usa el `payment_id` del pago original, no hay otro ID).
   - Refund: `GET /refunds/{refund_id}`.
4. Cancelar solo si la terminal no la tomó: `PUT /reversals/{payment_id}/cancellations` o
   `PUT /refunds/{refund_id}/cancellations`.

| | Final | Transitorio |
|---|---|---|
| Reversal | `REVERSED`, `REVERSAL_DECLINED`, `REVERSAL_ERROR`, `REVERSAL_UNDONE`, `UNDO_REVERSAL_DECLINED` | `REVERSAL_REQUEST`, `PROCESSING_REVERSAL`, `UNDO_REVERSAL_REQUEST`, `PROCESSING_UNDO_REVERSAL` |
| Refund | `CONFIRMED`, `DECLINED`, `UNDONE`, `ERROR` | `REFUND_REQUEST`, `PROCESSING_REFUND`, `UNDO_REQUEST` |

## Trampas
- Ninguna fuente documenta devolución parcial referenciada: `POST /reversals` no lleva monto.
- `UNDO_REVERSAL_DECLINED` está solo en la especificación; las páginas no lo listan.
- La página pide `ecr_provider`, `ecr_name` y `ecr_version` en reversals; la especificación y los ejemplos no los tienen.
- En refunds la página manda `ecr_transaction_id` siempre `null`; la especificación lo marca obligatorio.
- 409: el pago no está confirmado, ya tiene un reversal en curso o el estado no permite la operación.

## Recomendación nuestra, no de Payway
- **Ante un timeout, consultar antes de repetir.** Reversal: `GET /reversals/{payment_id}` (404 indica que no se
  creó). Refund: `POST /refunds/searches` por fecha y terminal y revisar monto y hora; sin ID propio confiable,
  si hay dudas que lo resuelva una persona, porque repetirla entrega dinero dos veces.
- Exigir permiso y confirmación para devolver, sobre todo sin referencia, y auditar quién la hizo.
- No marcar la venta como devuelta hasta `REVERSED` o `CONFIRMED`.

## Referencias
- [Anulación y devolución referenciada (reversals)](references/reversals.md)
- [Devolución no referenciada (refunds)](references/refunds.md)

## Fuentes oficiales
- https://docs.payway.com.ar/docs/terminal-integrada-api/anular-devolver-pago-referenciado
- https://docs.payway.com.ar/docs/terminal-integrada-api/devolver-pago-no-referenciado
