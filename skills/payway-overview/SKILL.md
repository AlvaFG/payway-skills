---
name: payway-overview
description: "Usar al empezar cualquier tarea sobre Payway (Argentina) sin saber todavía qué producto o skill corresponde: elegir entre cobro online y cobro presencial con terminal, ambientes, credenciales, alta comercial y glosario. No usar si ya está claro el tema; en ese caso ir directo a la skill payway-online-* o payway-presencial-*."
---

# Payway: por dónde empezar

Skills no oficiales, escritas a partir de la documentación pública de Payway. Solo se probaron contra homologación (las dos certificaciones), nunca contra producción.

## 1. Elegir el producto

| Situación | Producto | Doc oficial |
|---|---|---|
| La persona paga en tu web o app | Pagos online | https://docs.payway.com.ar/docs/pagos-online/overview |
| La persona paga en el local, en una terminal que tu sistema de caja maneja | Terminal integrada por API | https://docs.payway.com.ar/docs/terminal-integrada-api/overview |

Los dos requieren alta comercial y un contacto técnico de Payway antes de integrar. Son integraciones distintas:
autenticación, URLs, campos y estados no se comparten.

Otros productos del portal (QR, SDK, Interprete, plugins de tiendas) no están cubiertos.

## 2. Elegir la skill

| Tema | Online | Presencial |
|---|---|---|
| Autenticación, requisitos | `payway-online-tokenizacion` | `payway-presencial-autenticacion` |
| Cobrar y consultar | `payway-online-pagos` | `payway-presencial-cobros` |
| Anular y devolver | `payway-online-operaciones` | `payway-presencial-devoluciones` |
| Cierre de lote | `payway-online-operaciones` | `payway-presencial-cierre-de-lote` |
| Tarjetas guardadas | `payway-online-tarjetas-guardadas` | - |
| Preautorización | `payway-online-preautorizacion` | - |
| Pago distribuido / agregador | `payway-online-pago-distribuido`, `payway-online-agregador` | - |
| Propina, retiro de efectivo, multiestablecimiento | - | `payway-presencial-adicionales` |
| Cargar las claves para probar | `payway-credenciales` | `payway-credenciales` |
| Certificar la integración | `payway-online-certificacion` | `payway-presencial-certificacion` |
| Pruebas, errores, producción | `payway-online-pruebas-produccion` | `payway-presencial-pruebas-produccion` |

## 3. Antes de escribir código

- **Ambientes:** la documentación se contradice sobre las URLs de prueba y producción. Ver
  `references/ambientes-y-glosario.md` y confirmar las URLs con Payway.
- Las claves privadas van solo en el servidor.
