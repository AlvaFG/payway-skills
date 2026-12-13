# Token, echo y health

Fuente: https://docs.payway.com.ar/docs/terminal-integrada-api/obtener-token y especificaciones OpenAPI.

## `GET /oauth/accesstoken`
Autenticación HTTP Basic con `key pública` como usuario y `key secreta` como contraseña (la especificación las
llama Client ID y Client Secret). Sin body ni parámetros documentados.

```bash
curl 'https://api-homo.payway.com.ar/v1/oauth/accesstoken' --header 'Authorization: Basic <base64>'
```

Ni la página ni la especificación muestran el parámetro `grant_type`, aunque se describe como `client_credentials`.

### Respuesta 200
| Campo | Tipo | Detalle |
|---|---|---|
| `access_token` | string | Va en `Authorization: Bearer <access_token>` |
| `token_type` | string | `Bearer` |
| `expires_in` | integer | `3600` segundos. En homologación llega como string `"3600"` (probado 2026-12-12) |
| `scope` | string | Lo define Payway en el alta; en los ejemplos viene vacío |
| `apiKey` | string | `key pública:key secreta`. La documentación lo escribe `apikey`; homologación devuelve `apiKey` |

### Errores (especificación)
| HTTP | Motivo |
|---|---|
| 400 | Solicitud incorrecta, faltan parámetros |
| 401 | Credenciales inválidas |

## Echo: `GET /echo/{value}` y `GET /echo/{message}`
Requiere Bearer token. Devuelve el texto enviado; sirve para probar conectividad y token.

| API | Ruta | HTTP documentados |
|---|---|---|
| Payments | `GET /echo/{value}` | 200, 401, 500 |
| Refunds | `GET /echo/{value}` | 200, 401, 500 |
| Reversals | `GET /echo/{message}` | 200, 400, 401, 404, 409, 500, 503 |
| Settlements | `GET /echo/{message}` | 200, 400, 401, 404, 409, 500, 503 |

Cada ruta va detrás del path base de su API.

| Campo de respuesta | Tipo | Detalle |
|---|---|---|
| `message` | string | El texto enviado |
| `date` | string | Fecha de ejecución (los ejemplos alternan epoch en ms e ISO 8601) |
| `duration` | number | Milisegundos (el ejemplo lo muestra como string) |

## Health: `GET /health/liveness`
Existe en las cuatro APIs (Payments, Refunds, Reversals, Settlements). Respuesta `{"status":"up"}`.
HTTP documentados: 200 y 500.

**Contradicción, sin confirmar:** la página de errores dice que no requiere autenticación; las cuatro
especificaciones lo declaran con Bearer token.

## Errores de autenticación en las APIs de operación
| HTTP | `code` de ejemplo | Motivo |
|---|---|---|
| 401 | `MT401` (Payments, Reversals, Settlements), `PAY-MT-401` (Refunds) | Token ausente, inválido o vencido |

## Recomendación nuestra, no de Payway

- Enviar el token también en health: sirve en cualquiera de los dos casos.
