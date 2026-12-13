---
name: payway-online-preautorizacion
description: Payway Pagos online - preautorización en dos pasos, reservar fondos en una tarjeta de crédito con POST /payments y capturarlos después con PUT /payments/{payment_id}, con monto fijo o variable. Usar para hoteles, alquileres, rent a car o reservas donde se cobra más tarde, y para el estado pre_approved. No usar para un cobro en un solo paso (payway-online-pagos) ni para devolver un pago ya capturado (payway-online-operaciones).
---

# Payway Pagos online: preautorización

Skill no oficial, no probada contra Payway.

Requiere que el focal técnico de Payway la habilite y configure en la cuenta. Es para tarjetas de crédito.

## Flujo

1. NO PCI: `POST /tokens`. PCI: se omite.
2. **Reserva**: `POST /payments` como un pago simple (`payment_type: "single"`). La respuesta viene con `status: "pre_approved"`. El request documentado no tiene un campo que pida preautorizar; se deduce que depende de la configuración del site (sin confirmar).
3. **Captura**: `PUT /payments/{payment_id}` con `{"amount": <centavos>}`. Pasa a `approved` y trae `confirmed`.

Para cancelar sin capturar, la tabla de estados contempla anulación antes de confirmar (`POST /payments/{payment_id}/refunds`, ver `payway-online-operaciones`).

## Monto de captura

| | Estándar | Captura variable |
|---|---|---|
| Captura | Igual a lo reservado | Puede variar dentro de un porcentaje |
| Cambios en el código | | Ninguno; se configura en el site |

La misma página dice además que el monto a capturar "debe estar dentro de los rangos permitidos configurados a nivel ID Site".

## Trampas

- Guardar el `payment_id` de la reserva: es lo único que identifica la captura.
- Mientras esté `pre_approved` el monto no está acreditado.
- Una reserva rechazada no habilita captura.
- Las fuentes **no dicen** cuánto dura la reserva, si admite captura parcial múltiple ni el porcentaje permitido: preguntar a Payway.
- La tabla de estados lo escribe `PREAPPROVED`; la API, `pre_approved`.
- El ejemplo de captura de la página tiene una coma sobrante (`{"amount": 5000,}`), que no es JSON válido.

## Recomendación nuestra, no de Payway

- Guardar la reserva con fecha y monto, y controlar las que quedan sin capturar ni anular.
- Si la captura da timeout, consultar `GET /payments/{payment_id}` antes de repetirla.

## Base URL

Probado el 2026-12-12 con credenciales de certificación: `POST /tokens` y `POST /payments` funcionan en
`https://api-homo.payway.com.ar/api/v2`. El host de producción sigue sin confirmar.

Lo que dicen las fuentes:

Especificación OpenAPI: Sandbox `https://api-test.payway.com.ar/api/v2`, Producción `https://api-sandbox.payway.com.ar/api/v2`.
Requisitos técnicos: Homologación `https://api-homo.payway.com.ar`, Producción `https://ventasonline.payway.com.ar`.
Ejemplos de las páginas: `https://developers-ventasonline.payway.com.ar/api/v2` y `https://developers.decidir.com/api/v2`. Confirmar con Payway.

## Detalle

- [references/captura.md](references/captura.md)

## Fuente

- https://docs.payway.com.ar/docs/pagos-online/preautorizacion
