# Cierre de lote

Fuente: https://docs.payway.com.ar/docs/pagos-online/cierre-de-lote

Refleja capturas, anulaciones y devoluciones, y sirve para conciliar con las liquidaciones.

## Tipos

| | Automático | Manual |
|---|---|---|
| Quién | Payway, diario tras la medianoche | El comercio, Backoffice de Pagos Online, "Cerrar lote" (por site o por medio de pago) |
| Salida | Un archivo por medio de pago y site habilitado | La consulta de lote permite descargarlo; filtros: `site_id`, medio de pago, rango de fechas |
| Requisitos | Emails de recepción, o URL, usuario y clave FTP/SFTP | Usuario de Backoffice (alta vía focal técnico) |
| Restricciones | Ninguna | Solo medios de adquirencia Payway |

## Archivo

Nombre: `lote########_ddmmyy.MP.txt`: ID de site (8 dígitos), fecha de cierre, ID de medio de pago (1 a 3 dígitos). Texto de ancho fijo: registros `D` (detalle, uno por transacción) y `T` (trailer con totales, uno por moneda).

### Registro D (205 posiciones)

| Campo | Posición | Detalle |
|---|---|---|
| TIPOREGISTRO | 1 | `D` |
| IDTRANSACCIONSITE | 2-16 | Alfanumérico (15), relleno con `0` a la izquierda |
| IDMEDIOPAGO | 17-19 | Numérico (3), relleno con `0` |
| FORMATTEDNROTARJETA | 20-39 | BIN + últimos 4 + ceros |
| TIPOOPERACION | 40 | `C` compra, `D` devolución, `A` anulación |
| FECHA | 41-48 | DDMMYYYY |
| MONTO | 49-60 | 10 enteros + 2 decimales, sin punto |
| CODAUT | 61-66 | Numérico (6), relleno con `0` |
| NROTICKET | 67-72 | Cupón, numérico (6) |
| IDSITE | 73-87 | Numérico (15): 8 dígitos precedidos de 7 ceros |
| IDLOTE | 88-90 | Numérico (3) |
| CUOTAS | 91-93 | Numérico (3) |
| FECHACIERRE | 94-101 | DDMMYYYY |
| NROESTABLECIMIENTO | 102-131 | Numérico (30) |
| IDTRANSACCIONSITE (extendido) | 132-171 | Alfanumérico (40), relleno con `0` |
| MONEDA | 172-174 | ISO, p. ej. `ARS` |
| TID | 175-190 | Llave de conciliación entre compras, liquidaciones y contracargos |
| FILLER | 191-205 | `0` |

### Registro T (la página dice 120 posiciones)

| Campo | Posición | Detalle |
|---|---|---|
| TIPOREGISTRO | 1 | `T` |
| CANTIDADREGISTROS | 2-11 | Numérico (10) |
| IDMEDIOPAGO | 12-15 | La página dice numérico (3) |
| IDLOTE | 16-19 | La página dice numérico (3) |
| CANTCOMPRAS | 18-21 | Numérico (4) |
| MONTOCOMPRAS | 22-33 | 12, últimos 2 decimales |
| CANTDEVUELTAS | 34-37 | Numérico (4) |
| MONTODEVUELTAS | 38-49 | Numérico (12) |
| CANTANULADAS | 50-53 | Numérico (4) |
| MONTOANULADAS | 54-65 | Numérico (12) |
| MONEDA | 66-68 | ISO |
| FILLER | 69-105 | `0` |

## Inconsistencias de la fuente (sin confirmar)

- TID ocupa 16 posiciones (175-190) pero se describe como de 15; el FILLER ocupa 15 (191-205) y se describe como de 16.
- Trailer: IDLOTE (16-19) se superpone con CANTCOMPRAS (18-21); IDMEDIOPAGO e IDLOTE ocupan 4 posiciones pero dicen 3; el FILLER 69-105 son 37 y se describe como de 52; las posiciones terminan en 105, no en 120.
- AMEX: la página dice que CODAUT usa las posiciones 56-57 y deja vacías 58-61, pero en la tabla CODAUT está en 61-66 y 56-57 caen dentro de MONTO.

## Reglas

- Una anulación (`A`) es un único registro, sin la compra original, con el mismo IDTRANSACCIONSITE.
- Marcas de adquirentes distintos de Payway: el lote lo gestiona la administradora y IDLOTE es `000`.
- Multimoneda: requiere habilitación; totales separados por moneda.

## Correspondencias

IDTRANSACCIONSITE = `site_transaction_id`; IDSITE = `site_id`; IDMEDIOPAGO = `payment_method_id`. La página recomienda usar el campo extendido (132-171) para conciliar, porque el de 2-16 solo admite 15 caracteres.

## Recomendación nuestra, no de Payway

- No programar un parser solo con estas tablas; validarlo contra un archivo real.
