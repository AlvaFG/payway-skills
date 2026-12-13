---
name: payway-presencial-certificacion
description: Payway Terminal integrada por API - ejecutar paso a paso los 23 casos del Proceso de Certificación "Integración vía API" contra homologación (tarjeta, QR, anulaciones, devoluciones, cierre de lote, multiestablecimiento, propina y extracción). Usar después de armar o modificar un sistema de caja, o cuando pidan certificar, homologar o comprobar que la integración funciona. No usar para diseñar la integración (las otras skills payway-presencial-*), para salir a producción (payway-presencial-pruebas-produccion) ni para pagos online.
---

# Payway Terminal integrada: certificación "Integración vía API"

Skill no oficial. Recorre los pasos que muestra la pantalla "Proceso de Certificación" del proyecto en el portal de
Payway. Los 23 pasos se ejecutaron en homologación el 2026-12-12, sin terminal física.
**Si la pantalla del portal dice otra cosa, manda la pantalla.**

## Antes de empezar

Cargar `PAYWAY_BASEPATH`, `PAYWAY_CLIENT_ID` y `PAYWAY_CLIENT_SECRET` con la skill `payway-credenciales`.

## Reglas para quien ejecuta (persona o agente)

1. Armar la integración no la termina: hay que pasar estos pasos **desde el sistema construido**.
2. Solo claves de prueba, leídas de variables de entorno. **No imprimir la respuesta del token:** trae las claves.
3. Un paso por vez, en orden. Guardar el `payment_id` de cada pago: las anulaciones y devoluciones lo piden por
   número de paso.
4. Un paso está hecho cuando llega al estado final esperado **y** el portal lo marca en verde. El portal requiere
   sesión: pedirle a la persona que lo confirme y que muestre el paso siguiente.
5. Si la respuesta no es la esperada, no seguir: informar el HTTP y el cuerpo.

## Base y datos fijos

- Token: `GET <PAYWAY_BASEPATH>/v1/oauth/accesstoken` con HTTP Basic (`CLIENT_ID:CLIENT_SECRET`). Dura 1 hora
  (la pantalla dice 15 minutos: pedirlo antes de cada paso evita el problema).
- APIs: `<PAYWAY_BASEPATH>/v1/paystore_terminals_mock/` con `Authorization: Bearer <token>`.
  Sin `_mock` responde `401`.
- `cuit_cuil=20-16689006-4` (el de los ejemplos de la documentación; lo aceptó), `subnet_acquirer_id` `"9"`,
  `terminal_id` `38010897` (lo muestra el portal).

Montos en centavos, como string y sin separadores: $5.000,00 es `"500000"`.

## Pedidos

`Q` = `cuit_cuil=20-16689006-4`, `QS` = `Q&subnet_acquirer_id=9`.

**Pago** - `POST terminal_payments/payments?Q`, luego `GET terminal_payments/payments/{payment_id}?QS` cada 5 s hasta
`CONFIRMED` (en las pruebas, a la primera o segunda consulta):

```json
{"payment_request_data": {"subnet_acquirer_id": "9", "payment_amount": "500000",
  "terminal_menu_text": "Venta prueba", "ecr_provider": "<empresa>", "ecr_name": "<sistema>",
  "ecr_version": "1.0", "ecr_transaction_id": "<único>", "installments_number": 1, "change_amount": "0",
  "print_method": "MOBITEF_NON_FISCAL", "print_copies": "BOTH",
  "terminals_list": [{"terminal_id": "38010897"}], "terminal_operation_method": "CARD"}}
```

Variantes, todas dentro de `payment_request_data`: QR `"terminal_operation_method": "QR_CODE"`; establecimiento
`"merchant_group_code": "<número>"`; propina `"is_tip": true` con `change_amount`; extracción solo `change_amount`.

**Anulación o devolución** - `POST terminal_reversals/reversals?Q`, luego
`GET terminal_reversals/reversals/{payment_id}?QS` hasta `REVERSED`. Es el mismo pedido antes y después del cierre
de lote:

```json
{"reversal_request_data": {"subnet_acquirer_id": "9", "payment_id": "<del pago original>",
  "ecr_transaction_id": "<único>", "terminal_menu_text": "Anular venta", "print_copies": "BOTH",
  "print_preview": "BOTH", "terminals_list": [{"terminal_id": "38010897"}]}}
```

**Cierre de lote** - `POST terminal_settlements/settlements?QS&terminal_id=38010897&print_receipt=false` sin
cuerpo, luego `GET terminal_settlements/settlements/{settlement_id}?QS` hasta `CONFIRMED`.

## Pasos

| # | Paso del portal | Qué mandar | Se espera |
|---|---|---|---|
| 1 | Pago con tarjeta | Pago `"8700000"` | `PAYMENT_REQUEST` (no hace falta esperar más) |
| 2 | Cancelación de intención de pago | `PUT terminal_payments/payments/{payment_id del 1}/cancellations?QS`, sin cuerpo | `UNDONE` |
| 3 | Pago con tarjeta y consulta de estado | Pago `"500000"` | `CONFIRMED` |
| 4 | Anulación de pago | Anulación del 3 | `REVERSED` |
| 5 | Pago con QR (Caso 1) | QR `"700000"`, 3 cuotas | `CONFIRMED` |
| 6 | Pago con QR (Caso 2) | QR `"1400000"`, 1 cuota | `CONFIRMED` |
| 7 | Cierre de lote | Cierre | `CONFIRMED` |
| 8 | Devolución de pago | Devolución del 5 | `REVERSED` |
| 9 | Pago con Visa en establecimiento 1 | Pago `"500000"`, establecimiento `"22938450"` | `CONFIRMED` |
| 10 | Pago con Visa en establecimiento 2 | Pago `"500000"`, establecimiento `"61349312"` | `CONFIRMED` |
| 11 | Pago con Mastercard en establecimiento 1 | Pago `"500000"`, establecimiento `"41617457"` | `CONFIRMED` |
| 12 | Pago con Mastercard en establecimiento 2 | Pago `"500000"`, establecimiento `"0061349346"` (con los ceros) | `CONFIRMED` |
| 13 | Anulación de pago en establecimiento Visa 1 | Anulación del 9 | `REVERSED` |
| 14 | Cierre de lote | Cierre | `CONFIRMED` |
| 15 | Devolución de pago en establecimiento Mastercard 1 | Devolución del 11 | `REVERSED` |
| 16 | Pago con propina desde la caja | Pago `"5000000"`, `is_tip` `true`, `change_amount` `"550000"` | `CONFIRMED` |
| 17 | Pago con propina desde la terminal | Pago `"2500000"`, `is_tip` `true`, `change_amount` `"0"` | `CONFIRMED` |
| 18 | Anulación de pago con propina | Anulación del 16 | `REVERSED` |
| 19 | Pago sin agregar propina desde la terminal | Igual al 17 | `CONFIRMED` |
| 20 | Pago con extracción de dinero (Caso 1) | Pago `"500000"`, `change_amount` `"4000000"` | `CONFIRMED` |
| 21 | Pago con extracción de dinero (Caso 2) | Pago `"2500000"`, `change_amount` `"3500000"` | `CONFIRMED` |
| 22 | Anulación de pago con extracción de dinero | Anulación del 20 | `REVERSED` |
| 23 | Cierre de lote | Cierre | `CONFIRMED` |

Los establecimientos y montos son los que mostró la pantalla en esta certificación: comprobar los del proyecto propio.

## Lo que hace el ambiente simulado

- No guarda el estado: tras cancelar, un `GET` volvió a mostrar `PAYMENT_REQUEST`.
- La tarjeta informada no depende del paso (en los pasos de Mastercard dijo `VISA DEBITO`); el portal los aceptó.
- Con propina o extracción, `authorized_payment_amount` trae solo la compra; el resto viene en `change_amount`.
- Un cierre de lote respondió `502` una vez; al repetirlo funcionó.

Nada de esto describe lo que hace producción.
