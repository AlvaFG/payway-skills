# Iniciar un pago: `POST /payments`

Fuentes: https://docs.payway.com.ar/docs/terminal-integrada-api/iniciar-pago y especificación Payments 1.0.1.

`POST /payments?cuit_cuil={cuit_cuil}` sobre `.../v1/paystore_terminals/terminal_payments`
(`paystore_terminals_mock` según la especificación y la tabla de homologación; sin confirmar).
Header `Authorization: Bearer <token>`.

```json
{
  "payment_request_data": {
    "subnet_acquirer_id": "9",
    "payment_amount": "8700000",
    "terminal_menu_text": "Venta $87.000",
    "ecr_provider": "Software Company",
    "ecr_name": "Software Name",
    "ecr_version": "1.0",
    "ecr_transaction_id": "12354",
    "installments_number": 1,
    "change_amount": "0",
    "print_method": "MOBITEF_NON_FISCAL",
    "print_copies": "BOTH",
    "terminals_list": [{ "terminal_id": "12345678" }],
    "terminal_operation_method": "CARD"
  }
}
```

## Campos de `payment_request_data`
"Obl." compara la página (P) y la especificación (E).

| Campo | Tipo | Obl. P / E | Detalle |
|---|---|---|---|
| `subnet_acquirer_id` | string, máx. 10 | sí / sí | Homologación `"9"`, producción `"2"` |
| `payment_amount` | string, máx. 12 | sí / sí | Centavos |
| `terminal_menu_text` | string, máx. 20 | sí / sí | Texto visible en la cola de la terminal |
| `ecr_provider` | string, máx. 40 | sí / sí | Empresa que desarrolla el sistema de caja |
| `ecr_name` | string, máx. 20 | sí / sí | Nombre del sistema |
| `ecr_version` | string, máx. 20 | sí / sí | Versión del sistema |
| `ecr_transaction_id` | string, máx. 255 | **no / sí** | ID propio; sirve para buscar. El ejemplo de la especificación envía `null` |
| `installments_number` | number, máx. 99 | sí / sí | Cuotas, solo crédito; débito y prepaga siempre `1` |
| `terminals_list` | array de `{terminal_id}` (máx. 8) | sí / sí | Terminales que reciben el cobro |
| `print_method` | string | **sí / no** | P: `MOBITEF_NON_FISCAL` o `MOBITEF_FISCAL`. E: solo `MOBITEF_NON_FISCAL` (default). Sin confirmar |
| `print_copies` | string | **sí / no** | `BOTH` (default), `MERCHANT_ONLY`, `CUSTOMER_ONLY`, `NONE` |
| `print_preview` | string | no figura / no | Vista previa en pantalla. Mismos valores que `print_copies`; default `BOTH` |
| `change_amount` | string, máx. 12 | no / no | Retiro de efectivo o propina según `is_tip`; sin uso `"0"`. La página lo llama "vuelto" |
| `is_tip` | boolean | no / no | Si falta, `false` |
| `terminal_operation_method` | string | no / no | `CARD` (default) o `QR_CODE` |
| `merchant_group_code` | string, máx. 15 | no figura / no | Obligatorio si la terminal es multiestablecimiento |
| `currency_code` | string | no figura / no | `"032"` pesos (default), `"840"` dólares; otro valor da 400 |
| `payment_type` | string | no figura / no | Tipos de pago habilitados; vacío permite todos, uno solo lo fuerza. La especificación no lista valores |
| `payment_plan_id` | string, máx. 2 | no figura / no | Plan (1 carácter Payway, 2 AMEX). Con null la terminal puede preguntarlo |
| `card_brand_product` | string, máx. 2 | no figura / no | Restringe a una marca; null acepta todas. No usar en QR salvo que transferencias inmediatas T3.0 retorne `PI` |
| `bank_account_type` | number | no figura / no | Solo MAESTRO: `1` caja de ahorro en pesos, `2` cuenta corriente en pesos; con null la terminal puede preguntar |
| `card_holder_id` | string | no figura / no | DNI del titular para el comprobante |
| `trx_receipt_notes` | string | no figura / no | Notas en el comprobante |
| `qr_benefit_code` | boolean | no figura / no | QR con opciones de beneficios; marcado "en desuso" |

Códigos de `card_brand_product`: PDF citado por la especificación,
https://apiportal-docs.s3.amazonaws.com/vertical_payment_platform/documentacion/Paystore_Terminals_codTarjetas_v1.0.pdf
(no transcripto aquí).

Las respuestas de ejemplo traen además `tokenize_card` (boolean), que ninguna fuente describe.

## Respuesta 200
`{ "payment_request_data": {...}, "payment_data": {...} }`, con `payment_data.payment_id`,
`payment_status: "PAYMENT_REQUEST"`, `payment_request_date` y `payment_status_date`.

## Errores
| HTTP | Motivo |
|---|---|
| 400 | Parámetros mal formados o faltantes |
| 401 | Token inválido o ausente |
| 404 | Recurso no encontrado |
| 409 | La terminal ya tiene una transacción pendiente |
| 500 | Error interno |
| 503 | Servicio no disponible |

## En la terminal
El operador ve la operación en la lista de pendientes, la selecciona y cobra (tarjeta o QR); luego puede
imprimir el comprobante o enviarlo por email. Desde la terminal también se ve el historial de operaciones
enviadas por la caja.
