# payway-skills

Skills para agentes de código compatibles con `SKILL.md` sobre la integración de **Payway**
(Argentina): **Pagos online** y **Terminal integrada por API**. Una skill por tema, para que no se pierda detalle.

> **No es un proyecto oficial de Payway** ni está respaldado por Payway. Está escrito a partir de su documentación
> pública y **solo fue probado contra el ambiente de homologación** (las dos certificaciones, el 2026-12-12; nunca contra producción). Ante cualquier duda manda la documentación oficial,
> https://docs.payway.com.ar, y lo que te confirme Payway.

## Instalar

Con [`skills`](https://github.com/vercel-labs/skills) (necesita Node), para cualquier agente compatible:

```bash
# Elegir qué skills, para qué agentes y dónde (pregunta todo)
npx skills add AlvaFG/payway-skills

# Instalar todas las skills
npx skills add AlvaFG/payway-skills --skill '*'

# Instalar una sola
npx skills add AlvaFG/payway-skills --skill payway-overview

# Instalar para todos tus proyectos, no solo el actual
npx skills add AlvaFG/payway-skills -g
```

En Claude Code también se puede instalar como plugin:

```
# Agregar el repo como marketplace
/plugin marketplace add AlvaFG/payway-skills

# Instalar el plugin
/plugin install payway-skills@payway-skills
```

## Skills

Empezar por `payway-overview`, que indica cuál usar.

- Online: `tokenizacion`, `pagos`, `operaciones`, `tarjetas-guardadas`, `preautorizacion`, `pago-distribuido`,
  `agregador`, `pruebas-produccion` (prefijo `payway-online-`).
- Presencial: `autenticacion`, `cobros`, `adicionales`, `devoluciones`, `cierre-de-lote`, `pruebas-produccion`
  (prefijo `payway-presencial-`).

## Cobertura

`cobertura.json` asigna cada página y cada operación de la API oficial a una skill.

```
# Node 20+, sin dependencias
node scripts/verificar.mjs

node --test scripts/*.test.mjs
```

Falla si falta cubrir algo o si Payway cambió una página o una especificación. No comprueba que el texto sea
correcto: después de revisar un cambio a mano, `--actualizar` guarda las huellas nuevas.

## Convenciones

- "sin confirmar": la documentación oficial se contradice o no lo dice.
- "Recomendación nuestra, no de Payway": consejo propio.

## Licencia

MIT para el texto y el código de este repo. La documentación y las marcas de Payway son de sus dueños.
