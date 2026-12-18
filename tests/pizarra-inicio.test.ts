import {test} from 'node:test';
import assert from 'node:assert/strict';
import {parseRosario} from '../src/lib/cereales/rosario-fuente';
import {fechaPizarra, cotizacionesUnicas} from '../src/lib/cereales/pizarra';
import {ordenInicial, validarOrden} from '../src/lib/orden-secciones';

test('Rosario no duplica las tarjetas móvil y escritorio ni mezcla precios contradictorios', () => {
  const title = '<h3>Precios Pizarra del día 16/12/2026</h3>';
  const board = '<div class="board"><h3>Maíz</h3><div class="price">290.000,00</div><div class="cell">US$ 180,24</div></div>';
  const parsed = parseRosario(title + board + board);
  assert.equal(parsed.date,'2026-12-16');
  assert.deepEqual(parsed.prices.map(p => p.price),[290000,180.24]);
  assert.throws(() => parseRosario(title + board + board.replace('180,24','181,24')), /contradictorios/);
});

test('la fecha corresponde a la rueda argentina y se mantienen distintas plazas y monedas', () => {
  const row = { crop:'Maíz',destination:'Bahía Blanca',currency:'USD',condition:'Disponible',variation:0,pizarraPrice:180,
    date:new Date('2026-12-17T01:00Z'),lastSyncAt:new Date('2026-12-18T14:00Z') } as const;
  assert.equal(fechaPizarra(row.date),'16/12/2026');
  assert.equal(fechaPizarra('2026-12-16'),'16/12/2026');
  assert.equal(cotizacionesUnicas([row,row,{...row,destination:'Rosario'},{...row,currency:'ARS'}]).length,3);
});

test('el inicio con orden guardado elimina solo el bloque redundante de Bahía', () => {
  const home = ordenInicial('inicio').reverse();
  assert.deepEqual(validarOrden('inicio',[...home,{id:'bahia',tipo:'original'}]),home);
  assert.ok(ordenInicial('cereales').some(row => row.id === 'bahia'));
});
