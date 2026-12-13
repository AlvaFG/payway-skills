---
name: payway-online-pagos
description: Payway Pagos online - cobro simple y consulta de pagos con POST /payments, GET /payments y GET /payments/{payment_id}; campos del request, respuesta, estados y transiciones, payment_method_id, orden interna, validación en backend y qué hacer ante timeout. Usar para integrar o depurar un cobro online. No usar para POST /tokens (payway-online-tokenizacion), anular, devolver o cierre de lote (payway-online-operaciones), captura de preautorización, pago distribuido, agregador, tarjetas guardadas ni la tabla de errores y motivos de rechazo (cada uno tiene su skill), ni para cobros en terminal presencial.
---

# Payway Pagos online: pagos

Skill no oficial. Solo se probó en parte, contra homologación: lo que figura en `payway-online-certificacion`.

## Flujo

1. **Crear la orden interna** con `site_transaction_id` único, monto, moneda y comprador. No llama a Payway.
2. **Capturar datos** de pago (`payway-online-tokenizacion`).
3. **Validar en backend**: la orden existe, el monto coincide, no fue procesada.
4. **`POST /payments`** desde el backend.
5. **Procesar la respuesta**: guardar `payment_id` (el `id`), leer `status` y `status_details`, actualizar la orden.
6. **Responder al usuario** con un resultado propio; el frontend no interpreta estados de Payway.

## Operaciones

| Operación | Para qué |
|---|---|
| `POST /payments` | Cobrar o autorizar |
| `GET /payments` | Listar, o buscar uno con `siteOperationId` |
| `GET /payments/{payment_id}` | Detalle de un pago |
| `PUT /payments/{payment_id}` | Capturar una preautorización (`payway-online-preautorizacion`) |

Todas con header `apikey` privada (o API Key PCI en el modelo PCI) y `Content-Type: application/json`.

## Trampas

- `amount` es entero en centavos: `1000` son $10,00.
- `sub_payments` es obligatorio: `[]` en un pago simple.
- `bin` son los primeros 6 dígitos y es obligatorio aun pagando con token.
- Un rechazo llega como HTTP `402` con el cuerpo de un pago (`status: "rejected"`), no como error genérico.
- La respuesta devuelve `currency` en minúsculas.
- Un rechazado no se reintenta automáticamente; se puede ofrecer otro medio.
- Ante un timeout no hay que asumir rechazo: consultar antes (ver abajo).

## Notificaciones

La documentación de Pagos online que cubren estas skills **no describe webhooks**, URL de notificación ni firma.
La página [Responder al usuario](https://docs.payway.com.ar/docs/pagos-online/responder-al-usuario) deja las notificaciones
posteriores al pago fuera de su alcance. Para saber el estado hay que consultar el pago. Confirmar con Payway.

## Timeout

La página de errores indica: tiempo estimado de transacción 6 segundos; si no hay respuesta, consultar `GET /payments?siteOperationId=<site_transaction_id>`.

Probado en homologación (2026-12-12): el caso de timeout respondió `504` a los ~20 s y la consulta devolvió el pago
registrado como `rejected`. Un `504` no significa que Payway no lo haya procesado.

## Recomendación nuestra, no de Payway

- Ante timeout o error de red, consultar por `siteOperationId` **antes** de reintentar. Si aparece el pago, usar ese resultado. Si no aparece, repetir la consulta con espera: que no figure todavía no garantiza que no se haya procesado.
- Reintentar siempre con el mismo `site_transaction_id` (la especificación muestra un error `repeated` para ese campo). Payway no documenta que sirva como clave de idempotencia: no darlo por hecho.
- Guardar el `site_transaction_id` antes de llamar, con restricción de unicidad en la base.
- No registrar `card_data`, CVV ni la API Key.

## Base URL

Probado el 2026-12-12 con credenciales de certificación: `POST /tokens` y `POST /payments` funcionan en
`https://api-homo.payway.com.ar/api/v2`. El host de producción sigue sin confirmar.

Lo que dicen las fuentes:

Especificación OpenAPI: Sandbox `https://api-test.payway.com.ar/api/v2`, Producción `https://api-sandbox.payway.com.ar/api/v2`.
Requisitos técnicos: Homologación `https://api-homo.payway.com.ar`, Producción `https://ventasonline.payway.com.ar`.
Ejemplos de las páginas: `https://developers-ventasonline.payway.com.ar/api/v2`. Confirmar con Payway.

## Detalle

- [references/post-payments.md](references/post-payments.md): request.
- [references/respuestas-y-consultas.md](references/respuestas-y-consultas.md): respuesta, consultas y errores.
- [references/estados.md](references/estados.md): estados y transiciones.
- [references/medios-de-pago.md](references/medios-de-pago.md): tabla de `payment_method_id`.

## Fuentes

- https://docs.payway.com.ar/docs/pagos-online/diagramas-de-secuencia (diagramas PCI y NO PCI, en imágenes)
- https://docs.payway.com.ar/docs/pagos-online/crear-orden-interna
- https://docs.payway.com.ar/docs/pagos-online/validar-en-backend
- https://docs.payway.com.ar/docs/pagos-online/ejecutar-pago
- https://docs.payway.com.ar/docs/pagos-online/procesar-respuesta
- https://docs.payway.com.ar/docs/pagos-online/responder-al-usuario
- https://docs.payway.com.ar/docs/pagos-online/medios-de-pago
- https://docs.payway.com.ar/docs/pagos-online/estado-de-transacciones
