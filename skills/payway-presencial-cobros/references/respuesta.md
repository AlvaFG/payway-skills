# Campos de `payment_data`

Fuente: especificación Payments. Obligatorios: `payment_id`, `payment_status`, `payment_request_date`,
`payment_status_date`. El resto aparece según el avance de la operación.

| Campo | Tipo (máx.) | Detalle |
|---|---|---|
| `payment_id` | string (36) | UUID |
| `payment_status` | enum | `PAYMENT_REQUEST`, `PROCESSING_PAYMENT`, `CONFIRMED`, `DECLINED`, `UNDONE`, `ERROR` |
| `payment_request_date` | string | UTC |
| `payment_status_date` | string | UTC |
| `merchant_id` | string (15) | |
| `merchant_name` | string (255) | Nombre de fantasía |
| `cuit_cuil` | string (14) | |
| `terminal_id` | string (8) | Terminal que cobró |
| `terminal_serial` | string (30) | |
| `terminal_model` | string (30) | |
| `mobitef_app_vers` | string (255) | Versión de la app en la terminal |
| `authorized_payment_amount` | string (12) | Centavos autorizados |
| `change_amount` | string (12) | Retiro de efectivo (débito y prepaga) o propina, `"0"` si no aplica |
| `installments_number` | number (99) | |
| `payment_plan_id` | string (2) | |
| `acquirer_id` | enum | `PRISMA`, `AMEX` |
| `card_brand` | string (255) | |
| `card_brand_product` | string (2) | |
| `card_type` | enum | `MANUAL`, `MAGNETIC_STRIPE`, `CHIP`, `FALLBACK_MANUAL`, `FALLBACK_MAGNETIC_STRIPE`, `CHIP_CONTACTLESS`, `MAGNETIC_STRIP_CONTACTLESS`, `QR_CODE` |
| `bin` | string (6) | No viene en pagos inmediatos (PI) |
| `last_four_digits` | string (4) | No viene en PI |
| `card_holder` | string (255) | Del chip o la banda |
| `card_holder_id` | string | DNI |
| `bank_account_type` | number (9) | |
| `qr_code_id` | string | |
| `qr_original_amount` | string (12) | Monto antes de descuentos, solo QR |
| `client_transaction_id` | number | |
| `transaction_receipt` | number (9999) | Cupón (Prisma/AMEX) |
| `batch_number` | number | Lote (Prisma/AMEX) |
| `acquirer_response_code` | string (255) | `"00"` aprobado |
| `acquirer_response_date` | string | |
| `acquirer_additional_message` | string (255) | |
| `authorization_code` | string (255) | |
| `payment_auth_nsu` | string (255) | Número secuencial del autorizador |
| `tid` | string (255) | ID del adquirente, para conciliar |
| `client_receipt_detail` | string (65535) | Comprobante, copia cliente |
| `merchant_receipt_detail` | string (65535) | Comprobante, copia comercio |
| `tax_receipt_content` | string (65535) | Sin descripción |
| `trx_receipt_notes` | string | |
| `order_notes` | string (65535) | Intervención manual |

Las páginas muestran `batch_number` y `transaction_receipt` como string (la especificación dice number), y
`payment_type` (por ejemplo `CREDIT`), que no está en la especificación. Las fechas aparecen como
`2025-11-18 18:25:44.373000+00:00`, como ISO 8601 con `T` y, en la especificación, como epoch en ms.

## Recomendación nuestra, no de Payway

- El parser de fechas debe tolerar las tres formas.
