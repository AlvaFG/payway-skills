# Casos y tarjetas de prueba

## Tarjetas

Fuente: https://docs.payway.com.ar/docs/pagos-online/tarjetas-de-prueba. CVV `123`, vencimiento 08/30.

| Medio | ID | Número | Resultado |
|---|---|---|---|
| Visa crédito | 1 | 4507990000004905 | `approved` |
| Visa crédito | 1 | 4546400044997331 | `rejected` (05, denegada) |
| Visa crédito | 1 | 4258210000474094 | `rejected` (51, fondos insuficientes) |
| Visa débito | 31 | 4517721004856075 | `approved` |
| Visa débito | 31 | 4517720194823929 | `rejected` (51) |
| Mastercard crédito | 104 | 5299910010000015 | `approved` |
| Mastercard crédito | 104 | 5455330200000016 | `rejected` (05) |
| Mastercard crédito | 104 | 5204230010000012 | `rejected` (51) |
| Cabal crédito | 63 | 5896570000000008 | `approved` |

La página de ejecutar pago usa además en sus ejemplos 4507990000977779 (aprobado), 4116128000020752 (fondos insuficientes) y 4507920000000017 (denegada).

## Combinaciones

| Caso | Escenario | Importe | Cuotas | ID medio | Esperado |
|---|---|---|---|---|---|
| 1 | Aprobado | 10000 | 1 | 1 | `approved` |
| 2 | Aprobado | 30000 | 3 | 1 | `approved` |
| 3 | Anulación del caso 2 | | | | `cancelled` |
| 4 | Rechazo 05 | 20000 | 1 | 1 | `rejected` (05) |
| 5 | Rechazo 51 | 20000 | 1 | 1 | `rejected` (51) |
| 6 | Aprobado | 10000 | 1 | 31 | `approved` |
| 7 | Aprobado | 10000 | 1 | 31 | `approved` |
| 8 | Anulación | | | 31 | `cancelled` |
| 9 | "Rechazo 05" | 20000 | | 31 | `rejected` (51) |

La fuente tiene errores aparentes: los casos 6 y 7 son iguales; el 9 se titula "05" y espera 51; el 8 dice "anulación (caso 2)", que es de crédito.

## Qué validar

Todas las validaciones también se pueden ver en el Backoffice.

| Operatoria | Aprobado | Rechazo | Anulación |
|---|---|---|---|
| Pago online | `approved`; monto acreditado (buscar por `site_transaction_id`) | `rejected`; orden no confirmada | Pago anulado, estado actualizado |
| Distribuido | `approved`; monto dividido en ambas cuentas | Sin acreditación en ninguna | Impacta ambas cuentas |
| Preautorización | Autorizado; sin acreditar antes de capturar | Captura no habilitada | Autorización cancelada, sin captura |
| Tarjeta guardada | Pago con token, sin datos de tarjeta | | El token sigue vigente |
| Agregador | Comercio identificado en el descriptor; liquidación posterior correcta (reporte o cierre de lote) | | |
