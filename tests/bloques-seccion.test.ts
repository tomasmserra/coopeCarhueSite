import { test } from 'node:test';
import assert from 'node:assert/strict';
import { bloquesIniciales, validarBloques } from '../src/lib/bloques-seccion';
import { SECCIONES_EDITABLES } from '../src/lib/secciones-permisos';

test('cada sección tiene contenido inicial válido y textos editables', () => {
  for (const { slug } of SECCIONES_EDITABLES) {
    assert.ok(bloquesIniciales[slug]?.metadatos[0].titulo, slug);
    if (!['contacto', 'inicio', 'noticias', 'institucional'].includes(slug)) assert.ok(bloquesIniciales[slug].textos.length, slug);
    assert.deepEqual(validarBloques(slug, bloquesIniciales[slug]), bloquesIniciales[slug]);
  }
});

test('rechaza imágenes inseguras y cambios en la estructura de textos', () => {
  const original = bloquesIniciales.autoservicio;
  const badImage = structuredClone(original);
  badImage.imagenes[0].src = 'javascript:alert(1)';
  assert.throws(() => validarBloques('autoservicio', badImage));
  const badLink = structuredClone(original);
  badLink.enlaces[0].destino = 'javascript:alert(1)';
  assert.throws(() => validarBloques('autoservicio', badLink));
  const badText = structuredClone(original);
  badText.textos.pop();
  assert.throws(() => validarBloques('autoservicio', badText));
  assert.throws(() => validarBloques('ferreteria', { ...bloquesIniciales.ferreteria, imagenes: [] }));
});

import { mensajeConfirmacion } from '../src/lib/mensajes-formulario';

test('la confirmación omite datos opcionales ausentes y no reinterpreta lo que ingresó el visitante', () => {
  const mensajes = bloquesIniciales.contacto.mensajes[0];
  const datos = { nombre: '{area}', area: 'Caja', telefono: '123', email: 'test@example.org' };
  assert.match(mensajeConfirmacion(mensajes, datos), /Gracias \{area\}.*123 a la brevedad/);
  assert.match(mensajeConfirmacion(mensajes, datos, datos.email), /123 o al correo test@example.org/);
});

test('el editor rechaza imágenes externas, variables de otro formulario y títulos vacíos', () => {
  const data = structuredClone(bloquesIniciales.contacto);
  data.mensajes[0].confirmacion = 'Hola {productor}';
  assert.throws(() => validarBloques('contacto', data));
  data.mensajes[0].confirmacion = 'Hola {nombre}';
  data.metadatos[0].titulo = ' ';
  assert.throws(() => validarBloques('contacto', data));
  data.metadatos[0].titulo = 'Contacto';
  data.metadatos[0].src = 'https://example.org/foto.png';
  assert.throws(() => validarBloques('contacto', data));
});
