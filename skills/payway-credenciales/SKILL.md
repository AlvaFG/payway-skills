---
name: payway-credenciales
description: Payway (Argentina) - paso previo a probar o certificar cualquier integración; cargar las claves de prueba en un archivo .env sin pegarlas en el chat y comprobar que están sin mostrarlas. Usar antes de ejecutar llamadas contra Payway, cuando falten credenciales o cuando alguien vaya a pegar una clave en la conversación. No usar para saber qué header u OAuth lleva cada API (payway-online-tokenizacion, payway-presencial-autenticacion).
---

# Payway: cargar las claves de forma segura

Skill no oficial. **Las claves nunca se escriben en el chat, en el código ni en Git.** Las carga la persona en un
archivo; el agente las usa sin leerlas.

## 1. El agente prepara el archivo (vacío)

En la carpeta del proyecto, sin pisar uno que ya exista:

```bash
grep -qxF '.env' .gitignore 2>/dev/null || echo '.env' >> .gitignore
[ -e .env ] || (umask 077; printf '%s\n' 'PAYWAY_BASEPATH=' 'PAYWAY_PUBLIC_KEY=' 'PAYWAY_PRIVATE_KEY=' \
  'PAYWAY_CLIENT_ID=' 'PAYWAY_CLIENT_SECRET=' > .env)
git check-ignore .env   # tiene que responder ".env"
```

Si el proyecto ya tiene su forma de manejar secretos (gestor de secretos, variables del hosting), usar esa.

## 2. La persona pega las claves

En el portal de Payway, cada proyecto muestra sus datos:

| Variable | Proyecto del portal | Dato |
|---|---|---|
| `PAYWAY_BASEPATH` | ambos | BASEPATH (homologación: `https://api-homo.payway.com.ar`) |
| `PAYWAY_PUBLIC_KEY` | Pago simple | API Key pública |
| `PAYWAY_PRIVATE_KEY` | Pago simple | API Key privada |
| `PAYWAY_CLIENT_ID` | Integración vía API | Client ID |
| `PAYWAY_CLIENT_SECRET` | Integración vía API | Client secret |

Explicarle así: abrir `nano .env` en una terminal, ir después de cada `=`, pegar con clic derecho o
`Ctrl+Shift+V`, sin espacios ni comillas; guardar con `Ctrl+O`, `Enter`, `Ctrl+X`; contestar "listo".

Solo claves de **prueba**, nunca de producción.

## 3. El agente comprueba sin mostrar

```bash
awk -F= '/^PAYWAY_/{print $1": "(length($2)?"cargada":"vacia")}' .env
```

Ejecutar con `node --env-file=.env <programa>` (o el equivalente del lenguaje). Nunca `cat .env`, `echo` de una
variable ni imprimir headers.

## Cuidado con las respuestas

**La respuesta de `GET /v1/oauth/accesstoken` trae el Client ID y el Client secret en claro, en `apiKey`** (además
del token). No imprimir ni registrar ese cuerpo completo: mostrar solo el código HTTP y `expires_in`.

Si una clave se imprimió o se pegó en el chat, avisar a la persona y sugerir regenerarla en el portal.
