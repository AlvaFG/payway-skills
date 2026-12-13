# Casos de prueba

Fuente: https://docs.payway.com.ar/docs/terminal-integrada-api/casos-de-prueba. Entorno de homologación.

## Lista de homologación
1. Intención de pago con tarjeta.
2. Cancelar una intención de pago.
3. Crear una intención y consultar hasta que se pague.
4. Anulación del caso 3.
5. Intención de pago QR y consultar hasta que se pague.
6. Intención de pago QR (la fuente repite el texto del caso 5).
7. Cierre de lote y consultar hasta que se apruebe.
8. Devolución del caso 5 (la fuente no aclara si por reversals o refunds).

## Escenarios con resultado esperado
| # | Escenario | Esperado |
|---|---|---|
| 1 | Pago con monto válido y terminal activa | `PAYMENT_REQUEST` con `payment_id` |
| 2 | Consultar apenas creado | `PAYMENT_REQUEST` o `PROCESSING_PAYMENT` |
| 3 | Polling hasta la autorización | `PROCESSING_PAYMENT` o `CONFIRMED` |
| 4 | GET de un pago confirmado | `CONFIRMED` con `authorization_code`, `payment_auth_nsu` y datos de tarjeta |
| 5 | Cancelar en `PAYMENT_REQUEST` | `UNDONE` |
| 6 | Cancelar un pago `CONFIRMED` | HTTP 409 |
| 7 | Revertir un pago `CONFIRMED` | `REVERSAL_REQUEST` y luego `REVERSED` |
| 8 | GET del reversal con el `payment_id` original | Datos con `reversal_type` `VOID` o `REFUND` |
| 9 | Revertir un pago ya revertido | HTTP 409 |
| 10 | Devolución sin `payment_id` | `REFUND_REQUEST` con `refund_id` |
| 11 | Polling de la devolución | `CONFIRMED` o `DECLINED` |
| 12 | Cancelar en `REFUND_REQUEST` | `UNDONE` |
| 13 | Cierre con `print_receipt=true` | `SETTLEMENT_REQUEST` con `settlement_id` |
| 14 | Polling hasta `CONFIRMED` | `batch_number` y `merchant_receipt_detail` disponibles |
| 15 | Sin token o token vencido | HTTP 401 |
| 16 | `payment_amount` en pesos (`"15.00"`) | Monto mal procesado o error de formato |
| 17 | `currency_code` inválido (`"999"`) | HTTP 400 |
| 18 | `payment_id` de otro comercio | HTTP 404 |
