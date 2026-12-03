import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseBcp } from '../src/lib/cereales/bahia-fuente';

const now = new Date('2026-11-16T15:00:00Z');
function fixture() {
  return ['Trigo','Cebada','Maíz','Girasol','Soja','Sorgo'].map(name => `<div id="table-${name}"><p>Pizarra <span>(13/11/2026)</span></p><table id="pizarra"><tr><th>Moneda</th><th>BHI</th><th>ROS</th><th>DAR</th><th>QQ</th></tr><tr><td>ARS</td><td>s/c</td><td>545000</td><td>s/c</td><td>s/c</td></tr><tr><td>USD</td><td>${name === 'Girasol' ? '470' : 's/c'}</td><td>s/c</td><td>s/c</td><td>195</td></tr></table><table id="fob-fas"><tr><td>999</td></tr></table></div>`).join('');
}
test('lee solo BHI, conserva fecha, moneda y valores sin cotización', () => {
  const result = parseBcp(fixture(), now);
  assert.equal(result.date, '2026-11-13');
  assert.equal(result.prices.length, 12);
  assert.equal(result.prices.filter(x => x.price !== null).length, 1);
  assert.deepEqual(result.prices.find(x => x.price !== null), { crop: 'Girasol', currency: 'USD', price: 470 });
});
test('rechaza cambios de columnas, fechas inconsistentes y datos inválidos', () => {
  assert.throws(() => parseBcp(fixture().replace('<th>BHI</th>', '<th>ROS</th>'), now));
  assert.throws(() => parseBcp(fixture().replace('13/11/2026', '12/11/2026'), now));
  assert.throws(() => parseBcp(fixture().replace('<td>470</td>', '<td>1.234.567</td>'), now));
  assert.throws(() => parseBcp(fixture().replaceAll('13/11/2026', '32/11/2026'), now));
});
