---
name: payway-online-tokenizacion
description: Payway Pagos online - requisitos técnicos, modelos PCI y NO PCI, captura de datos de tarjeta y token de pago con POST /tokens (API keys, headers, campos, respuesta, errores, vencimiento). Usar al elegir el modelo de integración, armar el formulario de tarjeta o depurar /tokens. No usar para cobrar con POST /payments (payway-online-pagos), para guardar tarjetas y reutilizarlas (payway-online-tarjetas-guardadas) ni para pagos presenciales en terminal.
---

# Payway Pagos online: captura de datos y tokenización

Skill no oficial. Solo se probó en parte, contra homologación: lo que figura en `payway-online-certificacion`.

## Elegir el modelo

| | PCI | NO PCI |
|---|---|---|
| Requisito | Certificación PCI DSS vigente y back-end propio | Sin PCI DSS: el comercio no puede recolectar ni almacenar datos sensibles de tarjeta |
| Captura | Checkout propio, el frontend envía los datos al backend del comercio | El frontend (SDK en web, o la app móvil por API) envía los datos directo a Payway |
| `/tokens` | No se usa | `POST /tokens` con la Public API Key |
| `/payments` | Con `card_data`, API Key PCI | Con `token`, Private API Key |

Ambos modelos son server-to-server para el pago: el backend del comercio llama a `POST /payments` por HTTPS.

## Flujo NO PCI

1. El dispositivo del comprador envía los datos de tarjeta a `POST /tokens`.
2. La respuesta trae `id`: ese es el token de pago.
3. El frontend manda el token (nunca la tarjeta) al backend.
4. El backend cobra con `POST /payments` (`token`, `bin`, ...). Ver `payway-online-pagos`.

## Trampas

- El token de pago dura 15 minutos (el glosario dice "aproximada"). Vencido, hay que generar otro.
- El token de pago (`id` de `/tokens`, UUID) no es el token de tarjeta persistente (`customer_token`).
- En PCI el frontend no habla con Payway.
- La Private API Key y la API Key PCI nunca van al frontend.
- La página oficial llama a la ruta `/api/v2/tokens`; en la especificación es `/tokens` sobre una base que ya incluye `/api/v2`.

## Base URL

Probado el 2026-12-12 con credenciales de certificación: `POST /tokens` y `POST /payments` funcionan en
`https://api-homo.payway.com.ar/api/v2`. El host de producción sigue sin confirmar.

Lo que dicen las fuentes:

| Fuente | Pruebas | Producción |
|---|---|---|
| Especificación OpenAPI | `https://api-test.payway.com.ar/api/v2` | `https://api-sandbox.payway.com.ar/api/v2` |
| Página de requisitos técnicos | `https://api-homo.payway.com.ar` | `https://ventasonline.payway.com.ar` |
| Ejemplos de las páginas | `https://developers-ventasonline.payway.com.ar/api/v2` | |

Confirmar la URL con el focal técnico de Payway antes de integrar.

## Detalle

- [references/requisitos-y-captura.md](references/requisitos-y-captura.md): requisitos, headers y captura.
- [references/post-tokens.md](references/post-tokens.md): campos, respuesta y errores de `POST /tokens`.

## Fuentes

- https://docs.payway.com.ar/docs/pagos-online/requisitos-tecnicos
- https://docs.payway.com.ar/docs/pagos-online/capturar-datos
- Especificación `payway-gateway-api`: `POST /tokens`
