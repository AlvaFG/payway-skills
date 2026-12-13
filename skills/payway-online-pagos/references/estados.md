# Estados de las transacciones

Fuentes: https://docs.payway.com.ar/docs/pagos-online/estado-de-transacciones , https://docs.payway.com.ar/docs/pagos-online/procesar-respuesta y la especificación.

## Las fuentes usan tres vocabularios (sin confirmar cuál devuelve la API en cada caso)

| Fuente | Valores |
|---|---|
| Especificación, campo `status` | `approved`, `rejected`, `pre_approved`, `pending`, `cancelled`, `refunded` |
| "Visualizados por el usuario" | Approved, Rejected, Review (Rejected y Review son finales) |
| Tabla de ciclo de vida | Los de la tabla siguiente, en mayúsculas |

La página de procesar respuesta solo contempla `approved` (marcar pagada y seguir) y `rejected` (marcar rechazada, no reintentar solo, permitir otro medio).

## Ciclo de vida

| Estado | Significado |
|---|---|
| `PROCESS` | En validación y distribución |
| `PREAPPROVED` | Preaprobada, pendiente de confirmación |
| `APPROVED` | Aprobada |
| `ACCREDITED` | Acreditada tras el cierre de lote |
| `ANNULLED` | Anulada o cancelada |
| `REFUNDED` | Devuelta totalmente |
| `APPROVED_WITH_REFUND` | Con devolución parcial |
| `GROUP_REJECTED` | Distribuida rechazada por validación inválida |
| `GROUP_ANNULLED` | Distribuida anulada por falla en transacciones hijas |
| `ANNULMENT_APPROVED` | Anulación procesada y confirmada |
| `REFUNDED_APPROVED` | Devolución procesada y confirmada |

## Transiciones (tal como las publica la página)

| Operatoria | De | A | Evento |
|---|---|---|---|
| Dos pasos | `PREAPPROVED` | `APPROVED` | Confirmación |
| Dos pasos | `PREAPPROVED` | `ANNULLED` | Anulación o devolución total antes de confirmar |
| Distribuida | `PROCESS` | `APPROVED` | Tarjeta válida |
| Distribuida | `PROCESS` | `GROUP_REJECTED` | Tarjeta inválida |
| Distribuida | `PROCESS` | `GROUP_ANNULLED` | Falla en hijas |
| Todas | `APPROVED` | `ACCREDITED` | Cierre de lote |
| Todas | `APPROVED` | `ANNULLED` | Anulación o devolución total antes del cierre |
| Todas | `ANNULLED` | `ANNULMENT_APPROVED` | Confirmación en el cierre de lote |
| Todas | `ACCREDITED` | `REFUNDED` | Devolución total |
| Todas | `REFUNDED` | `APPROVED_WITH_REFUND` | Devolución parcial |
| Todas | `REFUNDED` | `REFUNDED_APPROVED` | Confirmación en un nuevo cierre |
| Todas | `APPROVED_WITH_REFUND` | `ACCREDITED` | Nuevo cierre de lote |

La fila `REFUNDED` a `APPROVED_WITH_REFUND` (devolución parcial partiendo de una devuelta totalmente) es llamativa; se transcribe como está, sin confirmar.

## Recomendación nuestra, no de Payway

Tratar como pagado solo un estado aprobado explícito. Cualquier valor no reconocido (incluidos `pending` o Review) debe quedar pendiente de verificación, ni pagado ni rechazado.
