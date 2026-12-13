---
name: payway-presencial-cierre-de-lote
description: "Usar para el cierre de lote (batch close, settlements) de terminales en Payway Terminal integrada por API, para iniciarlo al final de la jornada, consultar su estado, buscar cierres anteriores y saber cuándo se acreditan las ventas. No usar para cobrar o devolver, ni para el cierre de lote de Pagos online (payway-online-operaciones)."
---

# Payway Terminal integrada: cierre de lote

Skill no oficial. Solo se probó en parte, contra el ambiente simulado de homologación: lo que figura en
`payway-presencial-certificacion`.

**Las ventas de la terminal no se acreditan hasta que su cierre llega a `CONFIRMED`.** Cerrar cada terminal
activa al final de cada jornada.

## Flujo
1. `POST /settlements` con todos los datos en la query (sin body), uno por terminal.
2. Guardar el `settlement_id`.
3. La terminal toma la orden.
4. Consultar `GET /settlements/{settlement_id}` hasta `CONFIRMED`, `DECLINED` o `ERROR`.
5. Con `DECLINED` o `ERROR` no se acredita nada: reintentar o contactar a soporte con el `settlement_id`.

Estados: `SETTLEMENT_REQUEST` y `PROCESSING_SETTLEMENT` (transitorios); `CONFIRMED`, `DECLINED`, `ERROR` (finales).

Historial: `POST /settlements/searches`.

## Trampas
- 409: la terminal ya tiene un cierre en curso.
- `print_receipt` es obligatorio aunque tenga default `true`.
- El cierre cambia cómo se revierte una venta: antes es anulación (`VOID`), después devolución (`REFUND`).
- El ejemplo de respuesta de búsqueda en la página es en realidad un pago: no usarlo para modelar la respuesta.
- Ninguna fuente documenta cómo cancelar un cierre pedido, ni un cierre automático, ni cada cuánto consultarlo.

## Recomendación nuestra, no de Payway
- Consultar cada 5 segundos, como en los pagos.
- Antes de cerrar, no dejar cobros ni devoluciones pendientes en esa terminal.
- **Ante un timeout, buscar antes de repetir** (`POST /settlements/searches` por fecha y `terminal_id`).
- Alertar si al final del día una terminal con ventas no tiene un cierre `CONFIRMED`.

## Referencias
- [Endpoints, campos y filtros](references/settlements.md)

## Fuentes oficiales
- https://docs.payway.com.ar/docs/terminal-integrada-api/cierre-de-lote
