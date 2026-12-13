---
name: payway-online-certificacion
description: Payway Pagos online - ejecutar paso a paso los 10 casos del Proceso de Certificación "Pago simple" contra homologación. Usar después de armar o modificar un cobro online, o cuando pidan certificar, homologar o comprobar que la integración funciona. No usar para diseñar la integración (payway-online-pagos, payway-online-tokenizacion), para salir a producción (payway-online-pruebas-produccion) ni para la terminal presencial.
---

# Payway Pagos online: certificación "Pago simple"

Skill no oficial. Recorre los pasos que muestra la pantalla "Proceso de Certificación" del proyecto en el portal de
Payway. Los 10 pasos se completaron en homologación el 2026-12-12, todos marcados en verde.
**Si la pantalla del portal dice otra cosa, manda la pantalla.**

## Antes de empezar

Cargar `PAYWAY_BASEPATH`, `PAYWAY_PUBLIC_KEY` y `PAYWAY_PRIVATE_KEY` con la skill `payway-credenciales`.

## Reglas para quien ejecuta (persona o agente)

1. Armar la integración no la termina: hay que pasar estos pasos **desde el sistema construido**.
2. Solo claves de prueba, leídas de variables de entorno. No pedirlas por chat ni imprimirlas.
3. Un paso por vez, en orden. Guardar `payment_id` y `site_transaction_id` de cada uno: los pasos de anulación y
   devolución los necesitan.
4. Un paso está hecho cuando la respuesta es la esperada **y** el portal lo marca en verde. El portal requiere
   sesión: pedirle a la persona que lo confirme y que muestre el paso siguiente.
5. Si la respuesta no es la esperada, no seguir: informar el HTTP y el cuerpo.

## Base

`<PAYWAY_BASEPATH>/api/v2`, con `PAYWAY_BASEPATH=https://api-homo.payway.com.ar`. Headers: `apikey` y
`Content-Type: application/json`.

Cada pago son dos llamadas. El token vence a los 15 minutos.

`POST /tokens` (clave pública), responde `201`:

```json
{"card_number": "<tarjeta>", "card_expiration_month": "08", "card_expiration_year": "36",
 "security_code": "258", "card_holder_name": "Prueba Certificacion",
 "card_holder_identification": {"type": "dni", "number": "11111111"}}
```

`POST /payments` (clave privada), responde `201` con `status: "approved"`. `amount` en centavos, `bin` son los
primeros 6 dígitos:

```json
{"site_transaction_id": "<único>", "token": "<id del token>", "payment_method_id": 1, "bin": "450799",
 "amount": 100000, "currency": "ARS", "installments": 1, "payment_type": "single", "sub_payments": []}
```

## Pasos

| # | Paso del portal | Datos | Se espera |
|---|---|---|---|
| 1 | Pago Visa Crédito | 4507990000004905, $1000,00, 1 cuota, `payment_method_id` 1 | `approved` |
| 2 | Pago Mastercard Crédito | 5299910010000015, $1000,00, 3 cuotas, `payment_method_id` 104 | `approved` |
| 3 | Anulación total de compra Visa Crédito (Caso 1) | El pago del paso 1 | Ver abajo |
| 4 | Pago en cuotas Mastercard Crédito | 5299910010000015, $1000,00, 6 cuotas, `payment_method_id` 104 | `approved` |
| 5 | Pago rechazado por fondos insuficientes | 4258210000474094, $1000,00, 1 cuota, `payment_method_id` 1 | HTTP `402`, `rejected`, `error.type` `insufficient_amount`, `reason.id` 51 |
| 6 | Devolución parcial de compra Mastercard Crédito (Caso 2) | `{"amount": 50000}` sobre el pago del paso 2 | `201`, `approved`; el pago sigue `approved` |
| 7 | Pago Visa Débito con timeout | 4517720194823929, $1000,00, 1 cuota, `payment_method_id` 31 | HTTP `504` a los ~20 s |
| 8 | Consulta utilizando el `site_transaction_id` | `GET /payments?siteOperationId=<el del paso 7>`, clave privada | `200`, un resultado; en la prueba, `rejected` |
| 9 | Devolución total de compra Mastercard Crédito (Caso 4) | `{"amount": 100000}` sobre el pago del paso 4; guardar el `id` de la respuesta | `201`, `approved`; el pago queda `annulled` |
| 10 | Anulación de devolución total (Caso 9) | `DELETE /payments/{payment_id}/refunds/{refund_id}` del paso 9, clave privada, con `{"amount": 100000}` | `200`, `approved`, `id: null`; el pago sigue mostrando `annulled` |

Vencimiento 08/36 y CVV 258 en los pasos con tarjeta. El portal no indica qué compra usar en los pasos 6 y 9:
se usaron las de los pasos 2 y 4, y las aceptó.

### Paso 3: anulación total

`POST /payments/{payment_id}/refunds` con la clave privada y `{"amount": 100000}`. Responde `201` con
`status: "approved"`; después, `GET /payments/{payment_id}` muestra `status: "annulled"`.

**Con cuerpo `{}`, que es lo que indica la documentación para anular, homologación responde `400`**
(`invalid_param`, `amount`). Enviar el monto. Lo mismo pasa con el `DELETE` del paso 10, que la especificación define
sin cuerpo.

### Ojo en el paso 6

Homologación respondió `"id": 0749622` (número con cero adelante), que no es JSON válido: `res.json()` falla
aunque la devolución se haya hecho. Leer el cuerpo como texto antes de interpretarlo y, si no parsea, consultar
en vez de repetir.
