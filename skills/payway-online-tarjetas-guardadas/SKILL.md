---
name: payway-online-tarjetas-guardadas
description: Payway Pagos online - guardar tarjetas (Tokenización Payway) y cobrar de nuevo con el token de tarjeta y CVV; customer_token, card_token_data, GET /usersite/{id}/cardtokens y DELETE /cardtokens/{token}. Usar para one-click, recompras, pagos recurrentes o listar y borrar tarjetas de un cliente. No usar para el token de pago de un solo uso de POST /tokens con tarjeta nueva (payway-online-tokenizacion) ni para un cobro sin tarjeta guardada (payway-online-pagos).
---

# Payway Pagos online: tarjetas guardadas

Skill no oficial, no probada contra Payway.

Requiere que el focal técnico de Payway habilite la funcionalidad en la cuenta.

## Dos tokens distintos

| | Token de pago | Token de tarjeta |
|---|---|---|
| Origen | `id` de `POST /tokens` | `customer_token` en la respuesta de `POST /payments` |
| Duración | 15 minutos | Persistente, mientras esté vigente |
| Alcance | Una transacción | Único por PAN, usuario y comercio |

## Guardar (primer pago)

1. NO PCI: `POST /tokens` con la tarjeta. PCI: no aplica.
2. `POST /payments` con `customer.id` y `customer.email` (más `token`, o `card_data` en PCI).
3. Guardar `customer_token` de la respuesta.

## Volver a cobrar

1. `GET /usersite/{id}/cardtokens` para listar las tarjetas tokenizadas y aprobadas del usuario.
2. NO PCI: `POST /tokens` con `{"token": <token de tarjeta>, "security_code": <CVV>}`, y `POST /payments` con el `id` obtenido como `token`.
3. PCI: `POST /payments` directo con `"card_token_data": {"token": <token de tarjeta>, "security_code": <CVV>}`.

Borrar una tarjeta: `DELETE /cardtokens/{token}`.

## Trampas

- El CVV se pide en cada recompra.
- La especificación define `{id}` como `customer.id`; la página escribe `{user_id}` y sus ejemplos envían `customer.id` y `user_id` con valores distintos. Sin confirmar.
- La lista trae el booleano `expired` por tarjeta.

## Recomendación nuestra, no de Payway

- Derivar el `{id}` del usuario autenticado en el backend, nunca del request del cliente, y verificar que el token a borrar o usar sea de ese usuario.
- Guardar el token de tarjeta cifrado; no guardar ni registrar el CVV. La página pide almacenar el token de forma segura.
- Usar como `customer.id` un identificador interno, no el email ni el documento.
- Enviar el mismo valor en `customer.id` y `user_id`, y no ofrecer las tarjetas con `expired: true`.

## Base URL

Probado el 2026-12-12 con credenciales de certificación: `POST /tokens` y `POST /payments` funcionan en
`https://api-homo.payway.com.ar/api/v2`. El host de producción sigue sin confirmar.

Lo que dicen las fuentes:

Especificación OpenAPI: Sandbox `https://api-test.payway.com.ar/api/v2`, Producción `https://api-sandbox.payway.com.ar/api/v2`.
Requisitos técnicos: Homologación `https://api-homo.payway.com.ar`, Producción `https://ventasonline.payway.com.ar`.
Ejemplos de las páginas: `https://developers-ventasonline.payway.com.ar/api/v2` y `https://developers.decidir.com/api/v2`. Confirmar con Payway.

## Detalle

- [references/cardtokens.md](references/cardtokens.md): campos, respuestas y errores.

## Fuentes

- https://docs.payway.com.ar/docs/pagos-online/tokenizacion-payway
- Especificación: `GET /usersite/{id}/cardtokens`, `DELETE /cardtokens/{token}`
