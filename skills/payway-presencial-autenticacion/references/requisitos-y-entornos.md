# Requisitos, entornos e identificadores

Fuente: https://docs.payway.com.ar/docs/terminal-integrada-api/requisitos-tecnicos y las especificaciones OpenAPI
(OAuth API, Payments, Reversals, Refunds, Settlements).

## Requisitos
| | |
|---|---|
| Protocolo | HTTPS, TLS 1.2 o superior (HTTP se rechaza) |
| Formato | JSON, `Content-Type: application/json` |
| Autenticación | Bearer token, OAuth 2.0 `client_credentials` |
| Comercio | `cuit_cuil` como query param en las APIs de operación |
| Comunicación | Requests HTTPS directos del sistema de gestión a Payway |

Operar requiere además alta comercial y al menos una terminal registrada en Payway.

## Hosts: fuentes en desacuerdo

Probado el 2026-12-12: homologación es `https://api-homo.payway.com.ar`, y echo y health de Payments responden en
`/v1/paystore_terminals_mock/terminal_payments`; sin `_mock` dan `401`. También funcionan cobros, anulaciones, devoluciones
referenciadas y cierre de lote bajo `_mock`. Producción sin confirmar.

| Fuente | Entorno de pruebas | Producción |
|---|---|---|
| Páginas de documentación | `https://api-homo.payway.com.ar` ("Homologación") | `https://api.payway.com.ar` |
| Especificaciones OpenAPI | `https://api-test.payway.com.ar` ("Sandbox") | `https://api-sandbox.payway.com.ar` ("Produccion") |

La página de requisitos agrega que las URLs de producción las entrega Payway al completar la homologación.
Las páginas de reversals, refunds y settlements muestran además una "Base" `https://api-homo.com.ar/...`
(sin `payway`), mientras sus ejemplos usan `api-homo.payway.com.ar`.

## Paths
Todos cuelgan de `/v1`.

| API | Path según la tabla de requisitos, homologación | Producción |
|---|---|---|
| OAuth | `/v1/oauth/accesstoken` | `/v1/oauth/accesstoken` |
| Payments | `/v1/paystore_terminals_mock/terminal_payments` | `/v1/paystore_terminals/terminal_payments` |
| Reversals | `/v1/paystore_terminals_mock/terminal_reversals` | `/v1/paystore_terminals/terminal_reversals` |
| Refunds | `/v1/paystore_terminals_mock/terminal_refunds` | `/v1/paystore_terminals/terminal_refunds` |
| Settlements | `/v1/paystore_terminals_mock/terminal_settlements` | `/v1/paystore_terminals/terminal_settlements` |

Sin confirmar:
- Los ejemplos curl de las páginas usan `api-homo.payway.com.ar/v1/paystore_terminals/...` (sin `_mock`) en
  homologación.
- Las especificaciones usan `paystore_terminals_mock` incluso en el servidor que llaman "Produccion".

## Identificadores
| Campo | Detalle | Ejemplo |
|---|---|---|
| `cuit_cuil` | CUIT/CUIL del comercio en Payway; query param. Máx. 14 en las especificaciones | `30-12345678-9` |
| `subnet_acquirer_id` | ID del facilitador. Homologación `9`, producción `2`. Máx. 10 | `"9"` |
| `terminal_id` | Número lógico de la terminal, lo entrega Payway. Máx. 8 | `12345678` |
| `payment_id` | UUID que genera Payway en `POST /payments`. Persistirlo | `20f3f671-d8ec-4e86-97c4-e967f03e782e` |
| `ecr_transaction_id` | ID propio del sistema de gestión, para buscar por referencia propia. Máx. 255 | `767612345` |

Contradicciones (sin confirmar):
- `cuit_cuil`: requisitos y la especificación de reversals lo piden **con guiones**; la página de cierre de
  lote dice solo dígitos, aunque su propio ejemplo usa guiones. Las respuestas lo devuelven sin guiones.
- `subnet_acquirer_id`: la especificación de reversals dice "Sandbox: 1, Homologación: 9, Producción: 2"; las
  demás no mencionan el `1` en la descripción, aunque varios ejemplos lo usan.

## Buenas prácticas que pide Payway
- No exponer las credenciales OAuth en el front-end ni en repositorios; usar variables de entorno.
- No escribir las URLs base ni los paths fijos en el código.
- Persistir el `payment_id` de cada operación.
