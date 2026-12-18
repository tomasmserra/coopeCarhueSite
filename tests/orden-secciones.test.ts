import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import { originales, ordenInicial, mover, validarOrden } from '../src/lib/orden-secciones';
import {bloquesIniciales, validarBloques} from '../src/lib/bloques-seccion';
import {SECCIONES_EDITABLES} from '../src/lib/secciones-permisos';

test('las 16 plantillas conservan todos los componentes registrados en el orden inicial', () => {
  for (const {slug} of SECCIONES_EDITABLES) {
    const route = slug === 'inicio' ? 'index' : slug === 'noticias' ? 'noticias/index' : slug;
    const page = readFileSync('src/pages/' + route + '.astro', 'utf8');
    assert.deepEqual([...page.matchAll(/<Fragment slot="([^"]+)"/g)].map(m => m[1]), originales[slug]);
  }
});

test('inserta, mueve y recupera un componente sin modificar la plantilla', () => {
  const original = ordenInicial('insumos');
  const nuevo = {id:'nuevo-1',tipo:'texto',texto:'Una novedad'};
  const orden = mover([...original,nuevo],original.length,1);
  assert.deepEqual(orden[1],nuevo);
  const saved = validarBloques('insumos',{...bloquesIniciales.insumos,orden});
  assert.deepEqual(saved.orden,orden);
  assert.deepEqual(mover(orden,1,0),[nuevo,...original]);
  assert.deepEqual(mover(orden,1,original.length),[...original,nuevo]);
});

test('rechaza originales faltantes, repetidos, inyección y piezas de otra sección', () => {
  const base = ordenInicial('insumos');
  assert.throws(() => validarOrden('insumos',base.slice(1)));
  for(const item of [base[0],{id:'silos',tipo:'original'},{tipo:'html'}, {tipo:'foto',src:'//example.org/x.png',alt:'foto'}, {tipo:'boton',title:'Ir',destino:'javascript:alert(1)'}]) {
    assert.throws(() => validarOrden('insumos',[...base,{id:'nuevo-x',...item}]));
  }
});

test('quitar Horarios conserva sus tarjetas y permite restaurarlo en el mismo lugar', () => {
  const data = structuredClone(bloquesIniciales.contacto);
  const at = data.orden.findIndex(row => row.id === 'horarios');
  data.orden[at].quitado = 'si';
  data.horarios[0].hours = 'Horario editable';
  const saved = validarBloques('contacto', data);
  assert.equal(saved.orden[at].quitado, 'si');
  assert.equal(saved.horarios[0].hours, 'Horario editable');
  delete saved.orden[at].quitado;
  assert.deepEqual(validarBloques('contacto',saved).orden, ordenInicial('contacto'));
  saved.orden[at].quitado = 'incorrecto';
  assert.throws(() => validarBloques('contacto',saved));
});
