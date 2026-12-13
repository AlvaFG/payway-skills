---
name: payway-presencial-autenticacion
description: "Usar al empezar una integración de Payway Terminal integrada por API (cobro presencial desde un sistema de caja), para requisitos técnicos, URLs de homologación y producción, token OAuth, cuit_cuil, subnet_acquirer_id, echo y health check. No usar para cobrar o consultar pagos (payway-presencial-cobros), devolver dinero, cerrar lote, ni para Pagos online de Payway (skills payway-online-*)."
---

# Payway Terminal integrada: autenticación y conexión

Skill no oficial. Solo se probó en parte, contra el ambiente simulado de homologación: lo que figura en
`payway-presencial-certificacion`.

## Cuándo usarla
Preparar el sistema de caja antes de la primera operación, obtener y renovar el token, armar las URLs y
diagnosticar conectividad.

## Flujo
1. Pedir a Payway las credenciales (key pública y key secreta), el `terminal_id` y el CUIT habilitado (focal técnico).
2. Pedir el token en `GET /oauth/accesstoken` con HTTP Basic (`key pública:key secreta`).
3. Enviar `Authorization: Bearer <access_token>` en Payments, Reversals, Refunds y Settlements.
4. Agregar `cuit_cuil` como query param en las operaciones de esas cuatro APIs (echo y health no lo llevan).
5. Renovar el token antes de los 3600 segundos (`expires_in`).
6. Probar con `GET /echo/{value}` (o `GET /echo/{message}`) y `GET /health/liveness`.

## Trampas
- **Homologación probada el 2026-12-12:** token en `https://api-homo.payway.com.ar/v1/oauth/accesstoken`; echo y
  health de Payments responden bajo `paystore_terminals_mock`, y sin `_mock` dan `401 APIM-401`.
- **Las fuentes no coinciden.** Las páginas dicen `api-homo.payway.com.ar` y `api.payway.com.ar`;
  las especificaciones OpenAPI dicen `api-test.payway.com.ar` ("Sandbox") y `api-sandbox.payway.com.ar`
  ("Produccion").
- **Path `paystore_terminals_mock` contra `paystore_terminals`**: ver la referencia de entornos.
- `subnet_acquirer_id` cambia con el entorno (homologación `9`, producción `2`; algunas especificaciones
  agregan sandbox `1`).
- Las credenciales de un entorno no sirven en el otro.
- **La respuesta del token trae `apiKey` (con K mayúscula; la documentación escribe `apikey`) con
  `key pública:key secreta` en claro.** No registrar ese cuerpo.

## Recomendación nuestra, no de Payway
- Llamar a la API solo desde el backend; secretos en variables de entorno o gestor de secretos.
- Cachear el token y renovarlo con margen (por ejemplo 5 minutos antes); ante un 401, renovar una vez y repetir
  solo si la operación es de lectura o consta que no se creó nada.
- No registrar el header `Authorization` ni el cuerpo de la respuesta del token.
- Confirmar el host con Payway y dejarlo configurable.
- No guardar ni registrar `apiKey` de la respuesta del token.

## Referencias
- [Requisitos, entornos e identificadores](references/requisitos-y-entornos.md)
- [Token, echo y health](references/token-y-diagnostico.md)

## Fuentes oficiales
- https://docs.payway.com.ar/docs/terminal-integrada-api/requisitos-tecnicos
- https://docs.payway.com.ar/docs/terminal-integrada-api/obtener-token
