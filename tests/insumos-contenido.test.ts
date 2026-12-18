import { test } from 'node:test';
import assert from 'node:assert/strict';
import { contenidoInicial, validarContenido } from '../src/lib/insumos-contenido';

test('conserva el contenido inicial y permite vaciar ambas listas', () => {
  assert.deepEqual(validarContenido(contenidoInicial), contenidoInicial);
  assert.deepEqual(validarContenido({ contactos: [], tarjetas: [] }), { contactos: [], tarjetas: [] });
});

test('rechaza imágenes externas, rutas inseguras y datos de contacto inválidos', () => {
  for (const imagen of ['https://otro.example/imagen.png', '/api/uploads/../archivo.png', 'javascript:alert(1)']) {
    assert.throws(() => validarContenido({ ...contenidoInicial, tarjetas: [{ ...contenidoInicial.tarjetas[0], imagen }] }));
  }
  assert.throws(() => validarContenido({ ...contenidoInicial, contactos: [{ nombre: 'Prueba', telefono: 'abc', email: 'x' }] }));
});
