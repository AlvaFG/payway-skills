---
name: payway-presencial-cobros
description: "Usar para cobrar con una terminal Payway desde un sistema de caja (Terminal integrada por API), es decir iniciar la intención de pago (tarjeta o QR), hacer polling del estado, buscar o listar pagos y cancelar un pago pendiente. No usar para propina, retiro de efectivo o multiestablecimiento (payway-presencial-adicionales), anular o devolver un pago confirmado (payway-presencial-devoluciones), el token (payway-presencial-autenticacion) ni para pagos web (payway-online-pagos)."
---

# Payway Terminal integrada: cobros

Skill no oficial. Solo se probó en parte, contra el ambiente simulado de homologación: lo que figura en
`payway-presencial-certificacion`.

## Flujo
1. `POST /payments` crea la intención de cobro; responde `PAYMENT_REQUEST` y un `payment_id`.
2. Guardar el `payment_id` antes de seguir.
3. El operador elige la operación pendiente en la terminal y cobra (la caja no interviene).
4. Consultar `GET /payments/{payment_id}` cada 5 segundos mientras el estado sea transitorio.
5. Terminar en `CONFIRMED`, `DECLINED`, `UNDONE` o `ERROR`.

Cancelar (`PUT /payments/{payment_id}/cancellations`) solo aplica en `PAYMENT_REQUEST`. Un `CONFIRMED` se
revierte con `POST /reversals` (ver `payway-presencial-devoluciones`).

| Estado | Tipo |
|---|---|
| `PAYMENT_REQUEST`, `PROCESSING_PAYMENT`, `UNDO_REQUEST`, `PROCESSING_UNDO` | transitorio |
| `CONFIRMED`, `DECLINED`, `UNDONE`, `ERROR` | final |

## Trampas
- Montos en centavos, como string y sin separadores (`$87.000` es `"8700000"`).
- `terminal_menu_text` admite 20 caracteres (especificación).
- Con varias terminales en `terminals_list`, todas ven el cobro pendiente.
- 409 al crear significa que la terminal ya tiene una transacción pendiente; procesa de a una.
- `UNDO_REQUEST` y `PROCESSING_UNDO` figuran en las páginas pero no en el enum `payment_status` de la
  especificación.
- `terminal_operation_method` `QR_CODE` exige `card_brand_product` en null; si no se envía, es `CARD`.
- El host y el path de homologación no coinciden entre fuentes (ver `payway-presencial-autenticacion`).

## Recomendación nuestra, no de Payway
Payway no documenta idempotencia para `POST /payments`.
- **Ante un timeout o error de red al crear, no reintentar a ciegas.** Primero buscar con
  `POST /payments/searches` filtrando `payment_date` (`btw`, obligatorio) y `ecr_transaction_id` (`eq`). Si
  existe, seguir ese `payment_id`. Si no hay resultados (puede responder 404), recién entonces crear de nuevo.
- Para eso, generar y guardar un `ecr_transaction_id` único **antes** de llamar.
- El filtro cubre un mismo día: cerca de la medianoche UTC buscar en los dos días.
- Un timeout del polling no es un rechazo: seguir consultando hasta un estado final, y cortar la espera en
  pantalla sin dar la venta por fallida.
- Antes de cancelar o de cobrar por otro medio, consultar el estado; después de cancelar, seguir hasta `UNDONE`
  o `CONFIRMED` (la terminal pudo haber cobrado).
- Comparar `authorized_payment_amount` con el monto esperado antes de marcar la venta como pagada.
- No registrar `card_holder`, `card_holder_id`, datos de tarjeta ni el texto de los comprobantes en logs.
- Tratar todo estado desconocido como no final.

## Referencias
- [Iniciar un pago: request completo](references/iniciar-pago.md)
- [Consultar, estados y cancelar](references/consultar-y-cancelar.md)
- [Buscar pagos con filtros](references/busquedas.md)
- [Campos de la respuesta](references/respuesta.md)

## Fuentes oficiales
- https://docs.payway.com.ar/docs/terminal-integrada-api/diagramas-de-secuencia
- https://docs.payway.com.ar/docs/terminal-integrada-api/iniciar-pago
- https://docs.payway.com.ar/docs/terminal-integrada-api/consultar-estado
- https://docs.payway.com.ar/docs/terminal-integrada-api/realizar-el-cobro
- https://docs.payway.com.ar/docs/terminal-integrada-api/consultar-pagos
- https://docs.payway.com.ar/docs/terminal-integrada-api/cancelar-pago
