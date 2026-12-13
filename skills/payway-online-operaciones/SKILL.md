---
name: payway-online-operaciones
description: Payway Pagos online - anular o devolver (total o parcial) un pago con POST /payments/{payment_id}/refunds, deshacer una devolución con DELETE /payments/{payment_id}/refunds/{refund_id}, y cierre de lote con el formato del archivo de conciliación. Usar para reversas, reembolsos y conciliación de ventas online. No usar para cobrar o consultar pagos (payway-online-pagos), capturar una preautorización (payway-online-preautorizacion) ni para devoluciones o cierres de terminales presenciales.
---

# Payway Pagos online: operaciones posteriores al pago

Skill no oficial. Contra Payway solo se probó una anulación total (homologación, 2026-12-12).

## Anulación o devolución

Es el mismo endpoint, `POST /payments/{payment_id}/refunds`, con la Private API Key (o la que corresponda al modelo), server-to-server.

| Caso | Body | Momento |
|---|---|---|
| Anulación | `{}` según la documentación; **homologación lo rechazó**, enviar `{"amount": <total>}` | Pago aprobado o autorizado, antes del cierre de lote |
| Devolución total | `{}` o `{"amount": <total>}` | Después del cierre de lote |
| Devolución parcial | `{"amount": <parte>}` | Antes o después del cierre |
| Distribuido | `{"sub_payments": [{"id": ..., "amount": ...}]}` | |

Lo que distingue anulación de devolución es si ya corrió el cierre de lote. `amount` es en centavos.

Para revertir una devolución: `DELETE /payments/{payment_id}/refunds/{refund_id}`. Ninguna página oficial la explica (plazos y condiciones: sin documentar); solo está en la especificación.

## Trampas

- Probado el 2026-12-12: `DELETE .../refunds/{refund_id}` sin cuerpo (como dice la especificación) responde `400`
  `invalid_param` en `amount`; con `{"amount": <monto devuelto>}`, `200` y `approved`.
- Visto una vez en homologación (2026-12-12): una devolución parcial respondió `"id": 0749622`, que **no es JSON
  válido**, con `201` y `approved`. No asumir que falló ni repetirla: leer el cuerpo como texto antes de
  interpretarlo.
- Probado el 2026-12-12: con `{}` responde `400` `invalid_param` en `amount`; con el monto total, `201` y el pago
  queda `annulled`.
- Guardar `payment_id` al cobrar y el `id` de la respuesta de la devolución (`refund_id`).
- Devolver un pago en un estado que no lo admite da `400 invalid_status_error`.
- La respuesta tiene su propio `status`: `approved`, `rejected` o `pending`. HTTP exitoso no alcanza.

## Cierre de lote

Consolida las transacciones autorizadas. No hay endpoint en la API de Pagos online:

- **Automático**: Payway, diario, después de la medianoche; genera un archivo por medio de pago y site, enviado por email o FTP/SFTP (coordinar con el focal técnico).
- **Manual**: Backoffice de Pagos Online, menú "Cerrar lote", solo para medios de adquirencia Payway.

## Recomendación nuestra, no de Payway

- Si una devolución da timeout, consultar el pago con `GET /payments/{payment_id}` y revisar el Backoffice antes de repetirla: repetir una parcial podría devolver dos veces.
- Exigir permiso específico y registrar quién pide cada devolución.

## Base URL

Probado el 2026-12-12 con credenciales de certificación: `POST /tokens` y `POST /payments` funcionan en
`https://api-homo.payway.com.ar/api/v2`. El host de producción sigue sin confirmar.

Lo que dicen las fuentes:

Especificación OpenAPI: Sandbox `https://api-test.payway.com.ar/api/v2`, Producción `https://api-sandbox.payway.com.ar/api/v2`.
Requisitos técnicos: Homologación `https://api-homo.payway.com.ar`, Producción `https://ventasonline.payway.com.ar`.
Ejemplos de las páginas: `https://developers-ventasonline.payway.com.ar/api/v2`. Confirmar con Payway.

## Detalle

- [references/refunds.md](references/refunds.md): requests, respuestas y errores.
- [references/cierre-de-lote.md](references/cierre-de-lote.md): proceso y formato del archivo.

## Fuentes

- https://docs.payway.com.ar/docs/pagos-online/anulacion
- https://docs.payway.com.ar/docs/pagos-online/devolucion
- https://docs.payway.com.ar/docs/pagos-online/cierre-de-lote
