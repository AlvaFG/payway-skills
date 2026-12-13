# Reserva y captura

## Reserva: POST /payments

Campos de un pago simple: `site_transaction_id`, `token` (NO PCI) o `card_data` (PCI), `payment_method_id`, `bin`, `amount`, `currency`, `installments`, `payment_type`, `sub_payments` (`[]`). Detalle en `payway-online-pagos`.

Respuesta: objeto de pago con `status: "pre_approved"`, `status_details.ticket` y `status_details.card_authorization_code`, `confirmed: null`.

## Captura: PUT /payments/{payment_id}

Header `apikey` (privada, o la API Key PCI en el modelo PCI). `payment_id`: entero. Requiere un pago en `pre_approved`. Es igual en PCI y NO PCI.

| Campo | Obligatorio | Detalle |
|---|---|---|
| `amount` | Sí | Centavos, 1 a 999999999999 |

### Respuesta `200`

Objeto de pago con `status: "approved"` y:

| Campo | Detalle |
|---|---|
| `confirmed.id` | ID de la confirmación |
| `confirmed.origin_amount` | Monto autorizado originalmente, en centavos |
| `confirmed.date` | ISO 8601 |

### Errores

| HTTP | Cuerpo |
|---|---|
| `400` | `{"error_type": "invalid_request_error", "validation_errors": [{"code", "param"}]}` |
| `401` | `{"message": "..."}` |
| `404` | `{"message": "..."}` |

La especificación no da ejemplos de los códigos de error de captura (monto fuera de rango, reserva vencida o ya capturada).
