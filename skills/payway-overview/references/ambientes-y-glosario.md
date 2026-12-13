# Ambientes y glosario

## Hosts que aparecen en la fuente

Probado el 2026-12-12: homologación responde en `https://api-homo.payway.com.ar` (online y terminal). Producción sin confirmar.

| Fuente | Prueba | Producción |
|---|---|---|
| Páginas de Pagos online (requisitos) | `https://api-homo.payway.com.ar` | `https://ventasonline.payway.com.ar` |
| Ejemplos de las páginas de Pagos online | `https://developers-ventasonline.payway.com.ar`, `https://developers.decidir.com` | |
| Páginas de Terminal integrada | `https://api-homo.payway.com.ar` | `https://api.payway.com.ar` |
| Especificaciones OpenAPI (ambos productos) | `https://api-test.payway.com.ar` (rotulado "Sandbox") | `https://api-sandbox.payway.com.ar` (rotulado "Produccion") |

El host rotulado "Produccion" en las especificaciones se llama `api-sandbox`. Las rutas base también difieren por
producto: ver `payway-online-tokenizacion` y `payway-presencial-autenticacion`.

## Glosario online
Fuente: https://docs.payway.com.ar/docs/pagos-online/glosario

| Término | Significado |
|---|---|
| `site_id` | Identificador de la cuenta del comercio; un comercio puede tener varios |
| `site_transaction_id` | Identificador de la transacción que define el comercio |
| `payment_id` | Identificador que genera Payway al ejecutar un pago |
| `refund_id` | Identificador de una devolución |
| `payment_method_id` | Identificador del medio de pago |
| Token de pago | Temporal, dura unos 15 minutos; sale de `/tokens` (flujo No PCI) |
| Token de tarjeta | Reutilizable mientras esté vigente; asociado a un cliente por `customer_token` |
| PAN / CVV | Número de la tarjeta / código de seguridad |
| Cierre de lote | Consolida las transacciones del día; en online es automático y diario |

## Glosario presencial
Fuente: https://docs.payway.com.ar/docs/terminal-integrada-api/glosario

| Término | Significado |
|---|---|
| Intención de cobro | Operación pendiente que crea `POST /payments` y que la terminal toma; todavía no es un cobro |
| Terminal integrada | Android `N910 Pro Newland` con la app ECR-MobiTEF, en la red del comercio |
| Servidor ECR-MobiTEF | Intermediario de Payway entre el sistema de caja y las terminales |
| Cierre de lote | Envía al adquirente las transacciones de una terminal; uno por día y por terminal |
| Homologación | Certificación obligatoria antes de producción |

## Formatos presenciales

- Montos: en centavos, como `string`, sin separadores (`$15,00` es `"1500"`).
- `currency_code`: opcional; `"032"` pesos (por defecto) o `"840"` dólares; otro valor da 400.
- Fechas de búsqueda: ISO 8601 UTC.

Resumen: https://docs.payway.com.ar/docs/terminal-integrada-api/overview
