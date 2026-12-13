---
name: payway-presencial-pruebas-produccion
description: "Usar en Payway Terminal integrada por API para planear las pruebas de homologación, interpretar errores (HTTP, códigos MT y PAY), diagnosticar una terminal que no toma cobros, desintegrarla, contactar soporte y pasar a producción. No usar para aprender a implementar una operación (usar la skill de cobros, devoluciones, cierre de lote o autenticación) ni para pruebas de Pagos online (payway-online-pruebas-produccion)."
---

# Payway Terminal integrada: pruebas, errores y producción

Skill no oficial. Solo se probó en parte, contra el ambiente simulado de homologación: lo que figura en
`payway-presencial-certificacion`.

## Flujo
1. Probar en homologación (`subnet_acquirer_id` `9`) los [casos de prueba](references/casos-de-prueba.md).
2. Homologar con Payway: todas las APIs lo requieren; refunds además habilitación.
3. Recibir del focal técnico las credenciales productivas.
4. Aplicar el [checklist de despliegue](references/despliegue.md).

## Diagnóstico rápido
| Síntoma | Revisar |
|---|---|
| Queda en `PAYMENT_REQUEST` | Red de la terminal, `terminal_id` correcto, otra operación en curso |
| `DECLINED` | `acquirer_response_code` (`"00"` es aprobado) y `acquirer_additional_message` |
| 401 intermitente | Token vencido (3600 s) |
| 404 al consultar | `payment_id` inexistente o `cuit_cuil` de otro comercio |
| Cierre `DECLINED`/`ERROR` | No se acreditó: reintentar, luego soporte |
| Refund `DECLINED` | Habilitación del comercio para devoluciones no referenciadas |

Detalle y códigos en [errores](references/errores.md).

## Trampas
- No hay datos de prueba publicados: la documentación enlaza una página `datos-de-prueba` que no está entre
  las del producto. Pedirlos al focal técnico.
- Hosts de prueba y producción contradictorios entre fuentes (sin confirmar), ver `payway-presencial-autenticacion`.

## Recomendación nuestra, no de Payway
- Probar también: timeout al crear un pago, token vencido a mitad del polling, terminal apagada y cancelar justo
  cuando la terminal toma el cobro.
- Al registrar request y response para soporte, quitar el token, las credenciales y los datos personales y de
  tarjeta (incluidos los textos de comprobantes).
- La primera operación en producción: un monto chico, seguido de devolución y cierre.

## Fuentes oficiales
- https://docs.payway.com.ar/docs/terminal-integrada-api/casos-de-prueba
- https://docs.payway.com.ar/docs/terminal-integrada-api/Errores
- https://docs.payway.com.ar/docs/terminal-integrada-api/despliegue
