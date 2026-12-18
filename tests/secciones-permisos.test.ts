import { test } from 'node:test';
import assert from 'node:assert/strict';
import { puedeEditarSeccion, SECCIONES_EDITABLES } from '../src/lib/secciones-permisos';

test('el permiso individual solo autoriza la sección asignada', () => {
  assert.equal(puedeEditarSeccion(['seccion:insumos'], 'insumos'), true);
  assert.equal(puedeEditarSeccion(['seccion:insumos'], 'ferreteria'), false);
  assert.equal(puedeEditarSeccion(['insumos'], 'insumos'), false);
  assert.equal(puedeEditarSeccion(['secciones'], 'seccion-inexistente'), false);
});

test('el permiso anterior de secciones conserva acceso a las secciones reconocidas', () => {
  for (const s of SECCIONES_EDITABLES) assert.equal(puedeEditarSeccion(['secciones'], s.slug), true);
});
