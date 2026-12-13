#!/usr/bin/env node
// Comprueba que cada página y operación oficial de Payway tenga una skill que la trate.
// Uso: node scripts/verificar.mjs [--actualizar]   (--actualizar reescribe solo las huellas)
import { createHash } from 'node:crypto';
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const API = 'https://backend.portaldevelopers.payway.com.ar/bff2/api';
const DOCS = 'https://docs.payway.com.ar/docs';
const PRODUCTOS = ['pagos-online', 'terminal-integrada-api'];
const METODOS = ['get', 'post', 'put', 'patch', 'delete'];

export function verificar(catalogo, cobertura, textos) {
  if (!Object.keys(catalogo.paginas).length || !catalogo.operaciones.length) {
    return ['catálogo vacío: Payway cambió la forma de su respuesta o no respondió'];
  }
  const problemas = [];
  const skill = (nombre, clave) => {
    if (textos[nombre] !== undefined) return textos[nombre];
    problemas.push(`no existe la skill ${nombre} (${clave})`);
    return null;
  };

  for (const [clave, hash] of Object.entries(catalogo.paginas)) {
    const entrada = cobertura.paginas[clave];
    if (!entrada) { problemas.push(`página sin skill: ${clave}`); continue; }
    if (entrada.hash !== hash) problemas.push(`cambió la página ${clave}: revisar ${entrada.skill}`);
    const texto = skill(entrada.skill, clave);
    const enlace = new RegExp(`${DOCS}/${clave}(?![\\w-])`);
    if (texto !== null && !enlace.test(texto)) problemas.push(`${entrada.skill} no enlaza ${clave}`);
  }
  for (const clave of catalogo.operaciones) {
    const nombre = cobertura.operaciones[clave];
    if (!nombre) { problemas.push(`operación sin skill: ${clave}`); continue; }
    const texto = skill(nombre, clave);
    const ruta = clave.split(' ').at(-1);
    if (texto !== null && !texto.includes(ruta)) problemas.push(`${nombre} no nombra ${ruta}`);
  }
  for (const [clave, hash] of Object.entries(catalogo.especificaciones)) {
    if (cobertura.especificaciones[clave] !== hash) problemas.push(`cambió la especificación ${clave}`);
  }
  for (const grupo of ['paginas', 'operaciones', 'especificaciones']) {
    const actuales = new Set(grupo === 'operaciones' ? catalogo.operaciones : Object.keys(catalogo[grupo]));
    for (const clave of Object.keys(cobertura[grupo])) {
      if (!actuales.has(clave)) problemas.push(`ya no existe en Payway: ${clave}`);
    }
  }
  return problemas;
}

async function pedir(ruta) {
  const respuesta = await fetch(`${API}${ruta}`, { signal: AbortSignal.timeout(30_000) });
  if (!respuesta.ok) throw new Error(`${respuesta.status} en ${ruta}`);
  return respuesta.json();
}

const aplanar = (items = []) =>
  items.flatMap((i) => [...(i.document ? [i.document] : []), ...aplanar(i.items ?? [])]);

async function leerCatalogo() {
  const catalogo = { paginas: {}, operaciones: [], especificaciones: {} };
  const tecnico = await pedir('/catalog/technical');
  for (const producto of PRODUCTOS) {
    const { documents } = await pedir(`/products/${producto}/documents?view=functional`);
    for (const d of aplanar(documents)) catalogo.paginas[`${producto}/${d.slug}`] = d.file_hash;
    const entrada = tecnico.find((p) => p.name === producto);
    for (const d of aplanar(entrada?.documents)) {
      const { raw_spec: spec } = await pedir(`/products/${producto}/${d.slug}`);
      catalogo.especificaciones[`${producto}/${d.slug}`] =
        createHash('sha256').update(JSON.stringify(spec)).digest('hex');
      for (const [ruta, metodos] of Object.entries(spec.paths)) {
        for (const metodo of Object.keys(metodos).filter((m) => METODOS.includes(m))) {
          catalogo.operaciones.push(`${producto} ${d.slug} ${metodo.toUpperCase()} ${ruta}`);
        }
      }
    }
  }
  return catalogo;
}

function leerTextos(raiz) {
  if (!existsSync(raiz)) return {};
  const textos = {};
  for (const nombre of readdirSync(raiz)) {
    const archivos = readdirSync(join(raiz, nombre), { recursive: true }).filter((f) => f.endsWith('.md'));
    textos[nombre] = archivos.map((f) => readFileSync(join(raiz, nombre, f), 'utf8')).join('\n');
  }
  return textos;
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const raiz = fileURLToPath(new URL('..', import.meta.url));
  const archivo = join(raiz, 'cobertura.json');
  const cobertura = JSON.parse(readFileSync(archivo, 'utf8'));
  const catalogo = await leerCatalogo();
  if (process.argv.includes('--actualizar')) {
    for (const [clave, e] of Object.entries(cobertura.paginas)) e.hash = catalogo.paginas[clave] ?? e.hash;
    for (const clave of Object.keys(cobertura.especificaciones)) delete cobertura.especificaciones[clave];
    Object.assign(cobertura.especificaciones, catalogo.especificaciones);
    writeFileSync(archivo, `${JSON.stringify(cobertura, null, 2)}\n`);
  }
  const problemas = verificar(catalogo, cobertura, leerTextos(join(raiz, 'skills')));
  console.log(problemas.length ? `${problemas.join('\n')}\n${problemas.length} problemas` : 'Todo cubierto.');
  process.exitCode = problemas.length ? 1 : 0;
}
