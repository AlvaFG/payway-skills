import { test } from 'node:test';
import assert from 'node:assert/strict';
import { verificar } from './verificar.mjs';

const catalogo = () => ({
  paginas: { 'pagos-online/glosario': 'h1' },
  operaciones: ['pagos-online gw POST /tokens'],
  especificaciones: { 'pagos-online/gw': 's1' },
});
const cobertura = () => ({
  paginas: { 'pagos-online/glosario': { skill: 'a', hash: 'h1' } },
  operaciones: { 'pagos-online gw POST /tokens': 'a' },
  especificaciones: { 'pagos-online/gw': 's1' },
});
const textos = () => ({ a: 'https://docs.payway.com.ar/docs/pagos-online/glosario y POST /tokens' });

const falla = (patron, mutar) => {
  const d = { catalogo: catalogo(), cobertura: cobertura(), textos: textos() };
  mutar(d);
  const problemas = verificar(d.catalogo, d.cobertura, d.textos);
  assert.ok(problemas.some((p) => patron.test(p)), problemas.join('\n') || 'sin problemas');
};

test('todo cubierto', () => assert.deepEqual(verificar(catalogo(), cobertura(), textos()), []));
test('página sin skill', () => falla(/página sin skill/, (d) => { d.cobertura.paginas = {}; }));
test('operación sin skill', () => falla(/operación sin skill/, (d) => { d.cobertura.operaciones = {}; }));
test('entrada que ya no existe', () => falla(/ya no existe/, (d) => { d.cobertura.operaciones['x gw GET /y'] = 'a'; }));
test('página cambiada', () => falla(/cambió la página/, (d) => { d.catalogo.paginas['pagos-online/glosario'] = 'h2'; }));
test('especificación cambiada', () => falla(/cambió la especificación/, (d) => { d.catalogo.especificaciones['pagos-online/gw'] = 's2'; }));
test('skill inexistente', () => falla(/no existe la skill/, (d) => { d.textos = {}; }));
test('skill sin enlace a su página', () => falla(/no enlaza/, (d) => { d.textos.a = 'POST /tokens'; }));
test('skill sin su ruta', () => falla(/no nombra/, (d) => { d.textos.a = 'https://docs.payway.com.ar/docs/pagos-online/glosario'; }));
test('un enlace más largo no cuenta', () => falla(/no enlaza/, (d) => { d.textos.a = 'https://docs.payway.com.ar/docs/pagos-online/glosario-2 POST /tokens'; }));
test('catálogo vacío nunca es éxito', () => falla(/catálogo vacío/, (d) => { d.catalogo = { paginas: {}, operaciones: [], especificaciones: {} }; }));
