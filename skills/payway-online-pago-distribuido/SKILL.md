---
name: payway-online-pago-distribuido
description: Payway Pagos online - pago distribuido (split) entre varios site_id con payment_type distributed y sub_payments, por porcentaje o por monto, y su devolución. Usar para marketplaces o comisiones donde el dinero se reparte al momento del cobro. No usar si el dinero se acredita a un agregador que luego transfiere a sus comercios (payway-online-agregador) ni para un pago simple (payway-online-pagos).
---

# Payway Pagos online: pago distribuido

Skill no oficial, no probada contra Payway.

Requiere que el focal técnico de Payway la habilite y configure en la cuenta.

Es un pago online normal con dos diferencias en `POST /payments`: `payment_type: "distributed"` y el uso de `sub_payments`.

| Distribución | `sub_payments` en el request | Quién define las partes |
|---|---|---|
| Por porcentaje | `[]` (no completar) | Configuración del site, la hace el focal técnico |
| Por monto | Una entrada por parte: `site_id`, `installments`, `amount` | El request |

Flujo: NO PCI hace `POST /tokens` (Public API Key) y luego `POST /payments` (Private API Key). PCI envía `card_data` directo.

## Trampas

- Por monto, la suma de las partes debe ser **exactamente** igual al `amount` total.
- En la respuesta, `ticket` y `card_authorization_code` de nivel superior vienen `null`: están en cada `sub_payments[]`. `installments` superior también viene `null` en los ejemplos.
- Guardar cada `subpayment_id`: se usa para devolver partes (`POST /payments/{payment_id}/refunds` con `sub_payments: [{id, amount}]`, ver `payway-online-operaciones`).
- Estados propios: `PROCESS`, `GROUP_REJECTED` (tarjeta inválida), `GROUP_ANNULLED` (falla en hijas).
- Una anulación impacta en todas las cuentas; un rechazo no acredita en ninguna.

## Recomendación nuestra, no de Payway

- Calcular las partes en enteros y asignar el resto del redondeo a una de ellas.
- Tomar los `site_id` de la configuración del backend, nunca del cliente.

## Base URL

Probado el 2026-12-12 con credenciales de certificación: `POST /tokens` y `POST /payments` funcionan en
`https://api-homo.payway.com.ar/api/v2`. El host de producción sigue sin confirmar.

Lo que dicen las fuentes:

Especificación OpenAPI: Sandbox `https://api-test.payway.com.ar/api/v2`, Producción `https://api-sandbox.payway.com.ar/api/v2`.
Requisitos técnicos: Homologación `https://api-homo.payway.com.ar`, Producción `https://ventasonline.payway.com.ar`.
Ejemplos de las páginas: `https://developers-ventasonline.payway.com.ar/api/v2` y `https://developers.decidir.com/api/v2`. Confirmar con Payway.

## Detalle

- [references/sub-payments.md](references/sub-payments.md)

## Fuente

- https://docs.payway.com.ar/docs/pagos-online/transaccion-distribuida (título de la página: "Pago distribuido")
