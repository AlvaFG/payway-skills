# Requisitos técnicos y captura de datos

Fuentes: https://docs.payway.com.ar/docs/pagos-online/requisitos-tecnicos y https://docs.payway.com.ar/docs/pagos-online/capturar-datos

## Requisitos previos

- Back-end propio que haga las operaciones por requests HTTPS server-to-server. Las requests HTTP se rechazan.
- Gestionar las API Keys de cada entorno sin exponerlas en el frontend ni en repositorios públicos.
- El backend debe interpretar los estados de Payway, persistir el `payment_id` y sincronizar la orden interna.
- Las credenciales de Sandbox no funcionan en producción, ni al revés.

## API Keys

| Modelo | Key | Endpoint |
|---|---|---|
| PCI | API Key PCI | `/payments` |
| NO PCI | Public API Key | `/tokens` |
| NO PCI | Private API Key | `/payments` |

La especificación OpenAPI solo declara dos esquemas, `ApiKeyPublic` (tokenización) y `ApiKeyPrivate` (pagos y consultas); no menciona una "API Key PCI".

## Headers obligatorios

| Header | Valor |
|---|---|
| `Content-Type` | `application/json` |
| `apikey` | La API Key que corresponda (pública, privada o PCI) |

Algunos ejemplos agregan `Accept: application/json` o `Cache-Control: no-cache`.

## Captura según el modelo

- **PCI**: el comprador carga medio de pago y tarjeta en el checkout del comercio; el frontend los envía al backend del comercio. Toda interacción con Payway ocurre desde el backend.
- **NO PCI**: el componente de captura envía los datos desde el dispositivo del comprador a Payway con `POST /tokens`. El backend recibe solo el token.

Las páginas mencionan un SDK para web; su uso no está documentado en las fuentes de esta skill.

## Recomendación nuestra, no de Payway

- No registrar en logs ni guardar número de tarjeta ni CVV, tampoco en mensajes de error o herramientas de monitoreo.
- En PCI, no persistir el CVV en ningún caso y excluir `card_data` del registro de requests.
