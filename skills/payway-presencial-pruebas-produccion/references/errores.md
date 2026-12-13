# Errores y soporte

Fuentes: https://docs.payway.com.ar/docs/terminal-integrada-api/Errores y especificaciones OpenAPI.

## Estructura
```json
{ "errors": [ { "status": "400", "code": "MT001", "title": "ERROR INFORMATION", "message": "..." } ] }
```

| Campo | Detalle |
|---|---|
| `status` | HTTP como string, máx. 3 |
| `code` | Código interno, máx. 10 |
| `title` | Título o localización, máx. 255; requerido |
| `message` | Descripción, máx. 255 |

Variaciones entre especificaciones (sin confirmar): Payments, Reversals y Settlements definen `x-title` en lugar
de `title`; varios ejemplos de Payments y Settlements muestran el arreglo sin la envoltura `errors`; dentro de
respuestas 200 los ejemplos traen `errors` como objeto.

## HTTP
| HTTP | Significado |
|---|---|
| 400 | Parámetros mal formados o faltantes, filtros inválidos |
| 401 | Token ausente, inválido o vencido |
| 404 | No existe para ese comercio, o búsqueda sin resultados |
| 409 | Estado incompatible, o terminal con una operación o cierre pendiente |
| 500 | Error interno |
| 503 | Servicio no disponible |

## Códigos que aparecen en los ejemplos de las especificaciones
No hay un catálogo publicado; estos son ejemplos y algunos textos no coinciden con su código.

| `code` | HTTP | API | Texto del ejemplo |
|---|---|---|---|
| `MT001` | 400 | Payments, Reversals, Settlements | Invalid authentication token |
| `MT401` | 401 | Payments, Reversals, Settlements | UNAUTHORIZED |
| `MT404` | 404 | Payments, Reversals, Settlements | Invalid authentication token / Reversal not found |
| `MT409` | 409 | Settlements | Incompatible status |
| `MT500` | 500 | Settlements | Internal service error |
| `PAY-MT-503` | 503 | Settlements | Service unavailable |
| `PAY-MT-001` | 400 | Refunds | Format validation error |
| `PAY-MT-401` | 401 | Refunds | Invalid authentication token |
| `PAY-MA-213` | 404 | Refunds | Reversal not found |
| `PAY-MA-205` | 409 | Refunds | Problem getting API error message, different format than expected |
| `PAY-MA-204` | 500 | Refunds | Internal server error |
| `PAY-MA-215` | 503 | Refunds | Service unavailable |

En respuestas de operación también aparece `code` `"03"` con título `PC-1061: Pago no realizado`, sin explicación.

## Diagnóstico
- **No se procesa (queda en `PAYMENT_REQUEST`):** terminal sin red; `terminal_id` que no es el del equipo
  encendido; terminal ocupada (una operación a la vez); problemas de conexión con Payway.
- **`DECLINED`:** datos del adquirente en `acquirer_response_code` y `acquirer_additional_message`.
- **Cierre `DECLINED`/`ERROR`:** reintentar; si sigue, `support@payway.com.ar` con el `settlement_id`.
- **Devolución no referenciada `DECLINED`:** habilitación con el adquirente y `acquirer_response_code`.
- **401 intermitente:** renovar antes del vencimiento usando `expires_in`.
- **404 en una consulta:** los recursos pertenecen al comercio (`cuit_cuil`), no al integrador.

Conectividad: `GET /health/liveness` y `GET /echo/{mensaje}` (ver `payway-presencial-autenticacion`).

## Desintegrar la terminal
Para que cobre sola si falla la comunicación con el sistema de gestión. Deja de recibir intenciones de la caja.
1. Abrir el menú de APPs (arriba a la derecha) en la terminal.
2. Menú lateral, "Funciones".
3. "Modo integrado" e ingresar la contraseña de supervisor.
4. Para volver a integrarla, repetir los pasos; si no, se reintegra sola a las 24 horas.

## Soporte
- Contactar solo si el error persiste con datos de prueba válidos, el comportamiento no coincide con la
  documentación o no se puede determinar el estado de un pago.
- Soporte posterior al despliegue: Webcenter, https://webcenter.prismamp.com/ (usuario a través del focal técnico).
  La misma página indica `support@payway.com.ar` para cierres de lote.
- Incluir: `cuit_cuil`, `terminal_id`, entorno, `payment_id` o `ecr_transaction_id`, HTTP y `code`, request y
  response.

## Recomendación nuestra, no de Payway

- Parsear los errores aceptando `title` o `x-title`, con o sin la envoltura `errors`, como lista u objeto.
