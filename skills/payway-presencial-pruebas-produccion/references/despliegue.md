# Paso a producción

Fuente: https://docs.payway.com.ar/docs/terminal-integrada-api/despliegue (llama "Sandbox" a lo que otras
páginas llaman "Homologación").

Las credenciales productivas son distintas, no se generan solas y las entrega el focal técnico de Payway cuando
las pruebas están validadas. El flujo, los requests, las respuestas y los estados no cambian.

## Checklist
- [ ] `subnet_acquirer_id` de `"9"` a `"2"`.
- [ ] URLs base de producción en todos los servicios (confirmar host y path con Payway; las fuentes no coinciden).
- [ ] Credenciales OAuth productivas (`client_id` / `client_secret`).
- [ ] Renovación automática del token antes de 3600 segundos.
- [ ] `cuit_cuil` productivo en todos los requests.
- [ ] `payment_id` persistido en cada operación.
