---
name: payway-online-pruebas-produccion
description: Payway Pagos online - casos de prueba de homologación, tarjetas de prueba, tabla de errores y motivos de rechazo del autorizador (05, 51, etc.), soporte y pasaje a producción. Usar para probar la integración, interpretar un error o rechazo, o preparar el despliegue. No usar para diseñar el request o el flujo de cobro (payway-online-pagos y demás skills online) ni para pruebas de terminales presenciales.
---

# Payway Pagos online: pruebas, errores y producción

Skill no oficial, no probada contra Payway.

## Antes de probar

Se necesitan credenciales de Sandbox, API Keys del entorno y acceso al Backoffice de Pagos Online (lo entrega Payway en el alta).
Backoffice: `https://developers-ventasonline.payway.com.ar/sac/LoginServlet`

## Orden

1. Pago aprobado.
2. Pago rechazado.
3. Anulación.

Payway no habilita producción hasta aprobar los casos de prueba.

## Errores: primer diagnóstico

| Síntoma | Revisar |
|---|---|
| `401 Invalid authentication credentials` | API Key del entorno correcto |
| `403 You cannot consume this service` | Habilitaciones del sitio, con el focal técnico |
| `400` | Formato y campos del request |
| `402` | Rechazo del procesador: mirar `status_details.error` |
| Sin respuesta en `POST /payments` | `GET /payments?siteOperationId=<site_transaction_id>` antes de reintentar |

## Pasar a producción

Según Payway solo cambian las credenciales y la base URL; no cambian flujo, requests, respuestas ni estados. Las credenciales productivas las otorga el focal técnico tras validar las pruebas.

Checklist: funciona en Sandbox; los estados se persisten; no hay pagos duplicados; mensajes al usuario consistentes; operatorias adicionales validadas. Luego, un pago real de monto mínimo verificado de punta a punta antes de abrir al tráfico.

## Base URL

Probado el 2026-12-12 con credenciales de certificación: `POST /tokens` y `POST /payments` funcionan en
`https://api-homo.payway.com.ar/api/v2`. El host de producción sigue sin confirmar.

Lo que dicen las fuentes:

| Fuente | Pruebas | Producción |
|---|---|---|
| Especificación OpenAPI | `https://api-test.payway.com.ar/api/v2` | `https://api-sandbox.payway.com.ar/api/v2` |
| Requisitos técnicos | `https://api-homo.payway.com.ar` | `https://ventasonline.payway.com.ar` |
| Ejemplos de las páginas | `https://developers-ventasonline.payway.com.ar/api/v2` | |

En la especificación, el host que se llama `api-sandbox` figura como producción.

## Recomendación nuestra, no de Payway

- En producción, anular o devolver el pago real de prueba.
- Probar además timeout, `site_transaction_id` repetido y token vencido.
- No cobrar en producción sin confirmar el host con Payway.

## Detalle

- [references/casos-y-tarjetas.md](references/casos-y-tarjetas.md)
- [references/errores.md](references/errores.md)

## Fuentes

- https://docs.payway.com.ar/docs/pagos-online/casos-de-prueba
- https://docs.payway.com.ar/docs/pagos-online/tarjetas-de-prueba
- https://docs.payway.com.ar/docs/pagos-online/errores
- https://docs.payway.com.ar/docs/pagos-online/despliegue
