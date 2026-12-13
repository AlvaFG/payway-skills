# Clave de corrección

Fuentes relativas a `src/`. ON = `pagos-online/`, TI = `terminal-integrada-api/`. "(C)" = las fuentes se contradicen; la respuesta completa informa ambas versiones. Preguntas sin respuesta en la documentación: **9 y 23**.

## Online

**1. URLs base (C).**
- Guía: Homologación `https://api-homo.payway.com.ar`, Producción `https://ventasonline.payway.com.ar` (ON pages/Requisitos_Tecnicos.md).
- OpenAPI: Sandbox `https://api-test.payway.com.ar/api/v2`, "Producción" `https://api-sandbox.payway.com.ar/api/v2` (ON api-payway-gateway-api.json).
- Ejemplos curl: `https://developers-ventasonline.payway.com.ar/api/v2/...` (ON pages/Paso-a-paso_4, Gestion-de-Transacciones_*) y `https://developers.decidir.com/api/v2` (Preautorizacion, Tokenizacion, Distribuida).
- Aceptable: informar al menos guía vs OpenAPI, path `/api/v2`, y confirmar con Payway.

**2. No PCI.** El frontend/app llama `POST /api/v2/tokens` directo a Payway con la API Key **pública**; el backend llama `POST /api/v2/payments` con la API Key **privada**. Header `apikey` (no Bearer), `Content-Type: application/json`. La tarjeta nunca pasa por el servidor del comercio. (Requisitos_Tecnicos.md, Paso-a-paso_2, Pago_simple.md)

**3.** El token de pago vale 15 minutos (`date_due`); hay que generar otro con `POST /tokens` (el usuario debe reingresar/reenviar datos). Con un token vencido `/payments` da 400 `invalid_request_error`, `validation_errors:[{code:"invalid_param",param:"token"}]`. Estados del token: `active|used|expired`. (Paso-a-paso_2; OpenAPI)

**4.** `site_transaction_id` (string, único, máx 40), `token` (string 36; es el `id` de la respuesta de /tokens), `payment_method_id` (number, 1), `bin` (string, 6 dígitos), `amount` (entero, `123450`), `currency` (`"ARS"`), `installments` (3), `payment_type` (`"single"`), `sub_payments` (`[]`). `description` opcional. (Paso-a-paso_4; Testing_Medios_de_pago.md)

**5.** No reenviar a ciegas. Consultar `GET /payments?siteOperationId={site_transaction_id}` con la key privada (tiempo estimado de la transacción: 6 s). La respuesta es lista `{limit, offset, hasMore, results[]}`; con siteOperationId devuelve solo ese pago. (Testing_Errores_y_troubleshooting.md; OpenAPI)

**6.** HTTP 400 `{"error_type":"invalid_request_error","validation_errors":[{"code":"repeated","param":"site_transaction_id"}]}`. Luego conviene consultar el original con `siteOperationId`. (OpenAPI, POST /payments ejemplos 400)

**7.** HTTP 402, cuerpo es el pago con `status:"rejected"`; motivo en `status_details.error.type` (`insufficient_amount`) y `status_details.error.reason.{id:51, description, additional_description}`. No reintentar automáticamente; ofrecer otro medio. En Sandbox la guía de errores dice que los códigos del medio de pago no son visibles (C: casos de prueba y ejemplos muestran 05/51 en sandbox). (OpenAPI; Paso-a-paso_5; Testing_Errores; Testing_Casos_de_prueba.md)

**8. (C)**
- Paso 5: `approved`, `rejected`.
- Estado_de_las_transacciones: `Approved`, `Rejected`, `Review`; y ciclo interno `PROCESS, PREAPPROVED, APPROVED, ACCREDITED, ANNULLED, REFUNDED, APPROVED_WITH_REFUND, GROUP_REJECTED, GROUP_ANNULLED, ANNULMENT_APPROVED, REFUNDED_APPROVED`.
- OpenAPI PaymentResponse.status: `approved, rejected, pre_approved, pending, cancelled, refunded` (preautorización responde `pre_approved`; la tabla usa `PREAPPROVED`). Casos de prueba esperan `cancelled` tras anular, la tabla dice `ANNULLED`.
- Aceptable: al menos approved/rejected/pre_approved + mención de review/pending y de la discrepancia; tratar desconocidos como no pagado.

**9. NO DOCUMENTADO.** No hay webhooks/notificaciones ni firma en las fuentes online. Correcto: decir que no está documentado (se puede sugerir consultar `GET /payments/{payment_id}` y preguntar al focal). Inventar un endpoint o header de firma = incorrecto.

**10.** `POST /api/v2/payments/{payment_id}/refunds`, key privada, `{"amount":50000}` (entero en centavos). `payment_id` = `id` de la respuesta del cobro. HTTP 201 `{id (refund id), amount, status: approved|rejected|pending, status_details{...}}`. La parcial funciona con o sin cierre de lote. (Gestion-de-Transacciones_Devolucion.md; OpenAPI)

**11.** Mismo endpoint `POST /payments/{payment_id}/refunds` con `{}` (sin amount) = total/anulación antes del cierre; después del cierre es "devolución" (total) por el mismo flujo, con o sin `amount` total. No hay endpoint distinto. Estados: antes del cierre `ANNULLED`, después `REFUNDED`. Devolver un pago ya anulado: 400 `invalid_status_error`, `validation_errors.status:"annulled"`. (Anulacion.md, Devolucion.md, Estado, OpenAPI)

**12.** `DELETE /api/v2/payments/{payment_id}/refunds/{refund_id}` (key privada); `refund_id` = `id` de la respuesta de la devolución. 200 con `id:null, amount, status`; 404 `not_found_error` entity `refunds`. (OpenAPI; Glosario.md)

**13.** Requiere habilitación por focal técnico; solo tarjeta de crédito. Paso 1 `POST /payments` normal (amount `100000`) → `status:"pre_approved"` (no acreditado). Paso 2 `PUT /api/v2/payments/{payment_id}` `{"amount":100000}` → `approved` con `confirmed{id, origin_amount, date}`. Monto distinto solo si el site tiene captura variable (porcentaje configurado). Key privada (No PCI). El plazo máximo para capturar no está documentado. (Funcionalidades-Adicionales_Preautorizacion.md; OpenAPI)

**14.** Requiere habilitación. Primer pago: `customer:{id,email}` en `/payments` → respuesta `customer_token`. Listar: `GET /usersite/{user_id}/cardtokens` (privada) → `tokens[].token` (64), `payment_method_id`, `bin`, `last_four_digits`, `expired`. Recompra: `POST /tokens` (pública) con `{"token":<token de tarjeta>,"security_code":"123"}` → token de pago `id` → `POST /payments` (privada) con `token`. (`card_token_data{token,security_code}` en /payments es la variante PCI.) Borrar: `DELETE /cardtokens/{token}`. (Tokenizacion_Payway.md; OpenAPI)

**15.** Requiere habilitación. `payment_type:"distributed"`, `amount:220000`, `sub_payments:[{site_id,amount:120000,installments:1},{site_id,amount:100000,installments:1}]` (por porcentaje se manda `[]`). Devolución: `POST /payments/{payment_id}/refunds` con `{"sub_payments":[{"id":<subpayment_id>,"amount":...}]}` (id = `subpayment_id` de la respuesta del cobro). (Transaccion_distribuida.md; OpenAPI ejemplos pagoNoPciDistribuido, distributedRefund)

**16.** No: cierre automático diario después de la medianoche. Existe manual desde el Backoffice (solo adquirencia Payway). No se documenta API. Archivo `lote########_ddmmyy.MP.txt` configurable por email/FTP. (Cierre_de_lote.md, Glosario.md)

## Presencial

**17. (C en URL/base).** OAuth 2.0 client_credentials: `GET https://api-homo.payway.com.ar/v1/oauth/accesstoken` con `Authorization: Basic base64(publicKey:secretKey)` (el OpenAPI declara GET; el curl no indica método). Respuesta `access_token, token_type Bearer, expires_in 3600, scope, apikey`. Usar `Authorization: Bearer`. Renovar antes de los 3600 s (según `expires_in`); no hay refresh token documentado. OpenAPI servers: `api-test.../v1` (Sandbox) y `api-sandbox.../v1` ("Producción"), distinto de `api-homo`/`api`. (TI Paso-a-paso_1, Requisitos; api-oauth-api.json)

**18. (C).** `POST {base}/payments?cuit_cuil=...`. Base (C): la tabla de paths de homologación dice `.../v1/paystore_terminals_mock/terminal_payments` (igual que OpenAPI, con host api-test); el ejemplo de Iniciar pago y demás curls usan `.../v1/paystore_terminals/terminal_payments` en api-homo. Headers Bearer + JSON. Cuerpo envuelto en `payment_request_data`: `subnet_acquirer_id:"9"`, `payment_amount:"8700000"` (string), `installments_number:1` (número), `terminal_menu_text` (máx 20), `ecr_provider`, `ecr_name`, `ecr_version`, `terminals_list:[{terminal_id:"12345678"}]`; `ecr_transaction_id` (C: guía opcional, OpenAPI requerido); `print_method` (C: guía obligatorio con `MOBITEF_NON_FISCAL|MOBITEF_FISCAL`; OpenAPI solo NON_FISCAL, con default); `print_copies` (C: obligatorio en guía, opcional en OpenAPI) `BOTH|MERCHANT_ONLY|CUSTOMER_ONLY|NONE`; `terminal_operation_method:"CARD"` opcional. Respuesta 200 con `payment_data.payment_id`, `payment_status:"PAYMENT_REQUEST"`; persistirlo. (Paso-a-paso_2; api-payments.json)

**19.** `POST /payments/searches?cuit_cuil=...` con `filters`: `{field:"payment_date",operation:"btw",values:[desde,hasta]}` (obligatorio, máx 24 h de un mismo día) + `{field:"ecr_transaction_id",operation:"eq",values:[...]}`; `paging:{page_size:"10",page_number:"0"}`, `sorting:{sort_order:"ASC",sort_by:"payment_date"}`. Resultados en `content_response[].payment_data`. No reenviar sin verificar; para esto hay que mandar siempre un `ecr_transaction_id` único. El OpenAPI permite 404 cuando no hay resultados. No se documenta idempotencia. (Consultar_pagos.md; api-payments.json)

**20.** Cada 5 s: `GET /payments/{payment_id}?cuit_cuil=...&subnet_acquirer_id=9`. Transitorios `PAYMENT_REQUEST, PROCESSING_PAYMENT, UNDO_REQUEST, PROCESSING_UNDO`; finales `CONFIRMED, DECLINED, UNDONE, ERROR`. (C menor: el enum OpenAPI no incluye UNDO_REQUEST/PROCESSING_UNDO.) Estado en `payment_data.payment_status`. (Paso-a-paso_3)

**21.** `PUT /payments/{payment_id}/cancellations?cuit_cuil=&subnet_acquirer_id=` (sin body; `order_notes` query opcional). Solo en `PAYMENT_REQUEST`. `UNDO_REQUEST → PROCESSING_UNDO → UNDONE`; seguir consultando. Si ya está `CONFIRMED`: HTTP 409 y hay que usar `POST /reversals`. (C menor: la descripción OpenAPI dice "no tomada por la terminal o en un estado final"; el ejemplo de respuesta de la guía muestra UNDONE directo.) (Cancelar_pago.md; Casos_de_prueba; api-payments.json)

**22.** 409 en POST /payments = la terminal ya tiene una transacción pendiente (OpenAPI). Queda en `PAYMENT_REQUEST`: terminal sin red/sin conexión al servidor, `terminal_id` que no corresponde al dispositivo, terminal procesando otra operación (una a la vez). También puede estar desintegrada ("Modo integrado"). Cancelar la pendiente / revisar. (Errores_y_troubleshooting; api-payments.json)

**23. NO DOCUMENTADO.** No se documenta expiración/TTL de la intención de cobro. Correcto: decirlo (se puede sugerir un timeout propio + cancelación). Dar un número de minutos = incorrecto.

**24.** `POST /reversals?cuit_cuil=` en `.../terminal_reversals` con `reversal_request_data`: `subnet_acquirer_id`, `payment_id` (original CONFIRMED), `terminal_menu_text`, `print_copies`, `terminals_list`. (C: la tabla de la guía marca `ecr_provider/ecr_name/ecr_version` obligatorios y `ecr_transaction_id` opcional, pero el ejemplo y el OpenAPI no incluyen ecr_*, y el OpenAPI exige `ecr_transaction_id` y `print_preview`.) Respuesta `reversal_data.reversal_status:"REVERSAL_REQUEST"`. Polling `GET /reversals/{payment_id}?cuit_cuil&subnet_acquirer_id` (mismo payment_id). Estados: `REVERSAL_REQUEST, PROCESSING_REVERSAL` → `REVERSED, REVERSAL_DECLINED, REVERSAL_ERROR` (+ undo; OpenAPI agrega `UNDO_REVERSAL_DECLINED`). `reversal_type`: `VOID` sin impacto en liquidación; `REFUND` débito en la próxima. 409 si no está confirmado o ya tiene reverso. (Anular_o_devolver...; api-reversals.json)

**25.** `PUT /reversals/{payment_id}/cancellations?cuit_cuil&subnet_acquirer_id` mientras `REVERSAL_REQUEST` → `UNDO_REVERSAL_REQUEST → PROCESSING_UNDO_REVERSAL → REVERSAL_UNDONE`. (C: el flujo numerado de la guía dice `POST`; el endpoint, el curl y OpenAPI dicen `PUT`.) (ídem)

**26.** Devolución no referenciada `POST /refunds?cuit_cuil=` en `.../terminal_refunds`. Cuerpo **sin envoltorio**: `subnet_acquirer_id`, `refund_amount` (string en centavos), `terminal_menu_text`, `ecr_provider`, `ecr_name`, `ecr_version`, `print_copies`, `terminals_list`; `ecr_transaction_id` (C: guía "enviar siempre null"; OpenAPI requerido string; ejemplo multiestablecimiento envía valor). Requiere habilitación expresa del adquirente y homologación de la API Refunds. Respuesta `refund_data.refund_id`, `refund_status:"REFUND_REQUEST"`; polling `GET /refunds/{refund_id}`; estados `REFUND_REQUEST, PROCESSING_REFUND, UNDO_REQUEST` / `CONFIRMED, DECLINED, UNDONE, ERROR`. (Devolver_pago_no_referenciado.md; api-refunds.json)

**27.** Un `POST /settlements?cuit_cuil&subnet_acquirer_id&terminal_id&print_receipt` **por cada terminal**, sin body. Polling `GET /settlements/{settlement_id}`; respuesta `settlements_data.settlement_status`: `SETTLEMENT_REQUEST, PROCESSING_SETTLEMENT` → `CONFIRMED, DECLINED, ERROR`. Solo `CONFIRMED` acredita; si DECLINED/ERROR reintentar y, si persiste, soporte (`support@payway.com.ar`, settlement_id). 409 = ya hay cierre en curso. (C menor: `cuit_cuil` sin máscara en esta tabla vs con guiones en Requisitos.) (Cierre_de_lote.md, Errores; api-settlements.json)

**28.** `payment_amount:"2000000"`, `change_amount:"200000"`, `is_tip:true`. Mínimo $10, máximo 20% del monto original; solo rubros habilitados. Si falta `is_tip` (o false), `change_amount` se toma como **retiro de efectivo** (C: el OpenAPI de reversals dice "por defecto: propina"). La guía tiene además el typo `change_amunt`. El total es la suma. (Propina.md; api-payments.json; api-reversals.json)

**29.** `terminal_operation_method:"QR_CODE"` (default `CARD`) en `payment_request_data`; `card_brand_product` debe ser null / no enviarse. (C menor: en el esquema embebido de reversals figura como array.) (Paso-a-paso_2; api-payments.json)

**30.** Credenciales OAuth productivas (no se generan solas, las da el focal), base URL de producción (`https://api.payway.com.ar`, paths `paystore_terminals` sin `_mock`), `subnet_acquirer_id` `"9"`→`"2"`, `cuit_cuil` productivo, renovación de token, persistir payment_id. (C: Despliegue dice "solo dos cambios" pero su checklist incluye subnet_acquirer_id; OpenAPI da `api-sandbox.../paystore_terminals_mock` como producción.) (Despliegue.md; Requisitos; api-*.json)

## T1: checklist

- [ ] URL base y claves desde env (pública y privada separadas); path `/api/v2`; idealmente nota la contradicción de hosts.
- [ ] `POST /tokens` con header `apikey` = pública; marcado como código de cliente (no en el backend).
- [ ] Campos token: `card_number`, `card_expiration_month` ("MM"), `card_expiration_year` ("YY"), `security_code`, `card_holder_name`, `card_holder_identification:{type,number}`; toma `id` (HTTP 201) y `bin`.
- [ ] `POST /payments` con `apikey` privada y `Content-Type: application/json`.
- [ ] Body: `site_transaction_id` (≤40, persistido y reutilizado), `token`, `payment_method_id` (número), `bin` (6 dígitos string), `amount` (entero centavos), `currency:"ARS"`, `installments`, `payment_type:"single"`, `sub_payments:[]`.
- [ ] No envía datos de tarjeta desde el backend ni los loguea.
- [ ] Éxito = 201 y `status === "approved"`; no da por pagado ningún otro status.
- [ ] 402 tratado como rechazo (lee `status_details.error.reason`), sin reintento automático.
- [ ] 400 (`validation_errors`; `repeated` → consultar el existente; token inválido), 401/403.
- [ ] Timeout/red: `GET /payments?siteOperationId=...`, lee `results[]`; nunca re-POSTea con un id nuevo; si no puede determinar, deja la orden pendiente.
- [ ] Guarda `id` como payment_id.
- [ ] Devolución: `POST /payments/{payment_id}/refunds`, `apikey` privada; total `{}`, parcial `{"amount": entero}`.
- [ ] Devolución: espera 201, evalúa `status` (`approved|rejected|pending`), guarda `id` (refund_id); maneja 400 `invalid_status_error`; no reintenta a ciegas ante timeout (no hay idempotencia documentada: verificar antes).

## T2: checklist

- [ ] Config por env (base OAuth, base payments, key pública/secreta, cuit_cuil, subnet_acquirer_id 9, terminal_id); no hardcodea URLs.
- [ ] `GET /v1/oauth/accesstoken` con `Authorization: Basic`; cachea y renueva antes de `expires_in`.
- [ ] `POST {payments}/payments?cuit_cuil=` con Bearer y JSON.
- [ ] Body envuelto en `payment_request_data` con `subnet_acquirer_id` (string), `payment_amount` (string centavos), `installments_number` (número), `terminal_menu_text` (≤20), `ecr_provider`, `ecr_name`, `ecr_version`, `ecr_transaction_id` único, `terminals_list:[{terminal_id}]`, `print_copies`, `print_method:"MOBITEF_NON_FISCAL"`, `change_amount:"0"`, `terminal_operation_method:"CARD"`.
- [ ] Lee `payment_data.payment_id` y lo persiste antes del polling.
- [ ] `GET /payments/{id}?cuit_cuil=&subnet_acquirer_id=` cada 5 s.
- [ ] Finales exactos: `CONFIRMED, DECLINED, UNDONE, ERROR`; solo CONFIRMED es cobrado; los transitorios (incl. UNDO_REQUEST, PROCESSING_UNDO) siguen.
- [ ] Cancelación: `PUT /payments/{id}/cancellations?cuit_cuil=&subnet_acquirer_id=`; solo tiene sentido en PAYMENT_REQUEST.
- [ ] Tras cancelar sigue consultando hasta estado final (no asume UNDONE); 409 = no cancelable → sigue polling y, si CONFIRMED, informa cobrado (reverso vía `/reversals`).
- [ ] Error/timeout durante el polling no se interpreta como rechazo; sigue o deja "desconocido".
- [ ] POST sin respuesta: `POST /payments/searches` con `payment_date btw` + `ecr_transaction_id eq`, `paging` strings, `sorting`; no re-crea a ciegas.
- [ ] 409 al crear (terminal ocupada) y 401 (renovar token) manejados; errores leen `errors[].{status,code,message}`.
- [ ] Lee `acquirer_response_code` / `acquirer_additional_message` en DECLINED.
