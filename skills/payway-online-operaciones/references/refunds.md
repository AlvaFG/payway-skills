# Anulaciones y devoluciones

## POST /payments/{payment_id}/refunds

`payment_id`: entero. Éxito: `201`.

### Request

| Campo | Tipo | Detalle |
|---|---|---|
| `amount` | integer, admite null | Centavos, 1 a 999999999999 |
| `sub_payments[].id` | integer | Identificador del pago parcial (`subpayment_id` del pago) |
| `sub_payments[].amount` | integer | Centavos, 1 a 999999999999 |

Ningún campo es obligatorio en la especificación.

### Respuesta

| Campo | Tipo | Detalle |
|---|---|---|
| `id` | integer | `refund_id` (obligatorio) |
| `amount` | integer | Centavos (obligatorio) |
| `status` | string | `approved`, `rejected`, `pending` (obligatorio) |
| `status_details` | object | `ticket`, `card_authorization_code`, `address_validation_code`, `error` (obligatorio) |
| `tid` | string o null | Máx. 15, "ID de terminal" |
| `error` | null u objeto | |
| `sub_payments` | null u objeto | |

### Errores

| HTTP | Cuerpo |
|---|---|
| `400` | `{"error_type": "invalid_status_error", "validation_errors": {"status": "annulled"}}`: el pago está en un estado que no permite devolver (`validation_errors` es un objeto, no una lista) |
| `401` | `{"message": "..."}` API Key inválida |
| `404` | `{"message": "..."}` recurso no encontrado |

## DELETE /payments/{payment_id}/refunds/{refund_id}

Anula una devolución ya generada. Sin body. `refund_id`: entero.

### Respuesta `200`

| Campo | Detalle |
|---|---|
| `id` | `null` en anulaciones |
| `amount` | Centavos |
| `status` | `approved`, `rejected`, `pending`, `cancelled`, `refunded` |
| `status_details` | Igual que arriba |
| `error` | `null` |

### Errores

| HTTP | Cuerpo |
|---|---|
| `404` | `{"id": "1812187", "error_type": "not_found_error", "entity_name": "refunds"}` |

## Efecto sobre los estados

Antes del cierre, anulación o devolución total deja `ANNULLED`; después del cierre, `REFUNDED` (total) o `APPROVED_WITH_REFUND` (parcial). La tabla completa está en `payway-online-pagos`. La página de casos de prueba llama `cancelled` al resultado de una anulación.
