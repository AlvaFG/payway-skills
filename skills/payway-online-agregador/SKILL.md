---
name: payway-online-agregador
description: Payway Pagos online - agregador o Payfac, cobrar en nombre de subcomercios enviando el objeto aggregate_data en POST /payments (campos, longitudes, medios soportados). Usar cuando el dinero se acredita al agregador y este transfiere a los comercios. No usar para repartir un pago entre varios site_id al cobrar (payway-online-pago-distribuido) ni para un comercio que vende lo propio (payway-online-pagos).
---

# Payway Pagos online: agregador / Payfac

Skill no oficial, no probada contra Payway.

El equipo comercial de Payway debe dar de alta al comercio como agregador y registrar los subcomercios.

## Cómo funciona

1. El comprador paga.
2. El agregador envía `POST /payments` con `aggregate_data` del subcomercio.
3. Payway procesa y acredita **en la cuenta del agregador**.
4. El agregador transfiere al comercio final, bajo sus condiciones y responsabilidad.

El resumen del comprador muestra el nombre del agregador seguido del comercio. El resto del flujo (PCI con `card_data`, NO PCI con `POST /tokens`) es el de un pago simple.

## Medios soportados

Visa, MasterCard y AMEX puro (`payment_method_id` 65).

## Trampas

- `aggregate_data` mal cargado puede provocar rechazos.
- Respetar las longitudes: la provincia va como código (`B`) y el país como `ARG`, aunque algún ejemplo de respuesta muestre `"Buenos Aires"` y `"Argentina"`.
- `seller_id` y `gateway_id` son obligatorios según la página y opcionales según la especificación (sin confirmar).
- Los ejemplos envían `establishment_name` (descriptor) a nivel raíz; no figura en el request de la especificación.
- Las fuentes no explican los valores de `indicator` ni de `channel`: pedirlos a Payway.

## Recomendación nuestra, no de Payway

Armar `aggregate_data` en el backend desde los datos registrados del subcomercio, validando longitudes antes de enviar.

- Enviar siempre `seller_id` y `gateway_id`.

## Base URL

Probado el 2026-12-12 con credenciales de certificación: `POST /tokens` y `POST /payments` funcionan en
`https://api-homo.payway.com.ar/api/v2`. El host de producción sigue sin confirmar.

Lo que dicen las fuentes:

Especificación OpenAPI: Sandbox `https://api-test.payway.com.ar/api/v2`, Producción `https://api-sandbox.payway.com.ar/api/v2`.
Requisitos técnicos: Homologación `https://api-homo.payway.com.ar`, Producción `https://ventasonline.payway.com.ar`.
Ejemplos de las páginas: `https://developers-ventasonline.payway.com.ar/api/v2` y `https://developers.decidir.com/api/v2`. Confirmar con Payway.

## Detalle

- [references/aggregate-data.md](references/aggregate-data.md)

## Fuente

- https://docs.payway.com.ar/docs/pagos-online/payfac
