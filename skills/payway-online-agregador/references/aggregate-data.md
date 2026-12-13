# `aggregate_data`

Se envía dentro de `POST /payments`. Todos son string. La página los marca todos como requeridos; la especificación marca como requeridos todos menos `seller_id` y `gateway_id`.

Tipos de la página: `n` numérico, `a` alfabético, `an` alfanumérico, `ans` alfanumérico y especiales.

| Campo | Descripción (comercio final salvo indicación) | Formato | Ejemplo |
|---|---|---|---|
| `indicator` | Tipo de identificación | n1 | `2` |
| `aggregator_name` | Nombre del agregador | ans25 | `Ejemplo1` |
| `identification_number` | Identificación | n11 | `20987654320` |
| `bill_to_pay` | Factura asociada al pago | ans12 | `ABC123457` |
| `bill_to_refund` | Factura asociada a la devolución | ans12 | `ABC123457` |
| `merchant_name` | Nombre del vendedor | ans20 | `ABC` |
| `street` | Calle | ans30 | `Lavarden` |
| `number` | Número de puerta | ans6 | `1234` |
| `postal_code` | Código postal | an8 | `C1107CPE` |
| `category` | Categoría (MCC) | an5 | `05044` |
| `channel` | Canal de venta | an3 | `005` |
| `geographic_code` | Código geográfico | an5 | `C1437` |
| `city` | Ciudad | ans13 | `Buenos Aires` |
| `merchant_id` | ID del comercio | an15 | `123556` |
| `province` | Provincia (ISO 3166-2 según la especificación) | an3 | `B` |
| `country` | País (ISO 3166-1 alfa-3) | a3 | `ARG` |
| `merchant_email` | Email | an50 (la especificación dice máx. 254) | `merchant@mail.com` |
| `merchant_phone` | Teléfono | an16 | `1566993322` |
| `product` | Producto vendido | ans20 | `Remera XL` |
| `merchant_url` | URL del comercio | an50 | `https://merchantwebsite.com` |
| `seller_id` | Seller ID de Amex | an20 | `Amex125` |
| `origin_country` | País de origen (ISO 3166-1 numérico) | n3 | `032` |
| `gateway_id` | ID de gateway asignado por la marca | an11 | `Gateway123` |

La respuesta devuelve `aggregate_data` (un ejemplo agrega `enabled: true`).

Según la página, Visa, MasterCard y Amex puro usan estos datos por normativa local y seguridad; enviarlos bien evita rechazos, mejora el extracto y facilita anulaciones y devoluciones.

Contradicciones de los ejemplos: el NO PCI de la página omite `bill_to_refund` pese a ser requerido.
