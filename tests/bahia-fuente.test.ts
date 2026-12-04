import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parsePreciosDia } from '../src/lib/cereales/bahia-fuente';

function fixture(rowsHtml: string) {
  return `<div id="resultados-dia"><table id="tablaDia"><tbody>${rowsHtml}</tbody></table></div>`;
}

test('parsePreciosDia lee cultivos de Bahía Blanca, convierte 0 a null y normaliza Trigo', () => {
  const html = fixture(`
    <tr><td>13/11/2026</td><td>Bahía Blanca</td><td>Trigo</td><td>245,500.50</td></tr>
    <tr><td>13/11/2026</td><td>Bahía Blanca</td><td>Cebada</td><td>210,000</td></tr>
    <tr><td>13/11/2026</td><td>Bahía Blanca</td><td>Maíz</td><td>0</td></tr>
    <tr><td>13/11/2026</td><td>Bahía Blanca</td><td>Girasol</td><td>470</td></tr>
    <tr><td>13/11/2026</td><td>Bahía Blanca</td><td>Soja</td><td>315,000</td></tr>
    <tr><td>13/11/2026</td><td>Bahía Blanca</td><td>Sorgo</td><td>0</td></tr>
  `);

  const result = parsePreciosDia(html);
  assert.ok(result instanceof Map);
  assert.equal(result.get('Trigo Pan'), 245500.5);
  assert.equal(result.get('Cebada'), 210000);
  assert.equal(result.get('Maíz'), null);
  assert.equal(result.get('Girasol'), 470);
  assert.equal(result.get('Soja'), 315000);
  assert.equal(result.get('Sorgo'), null);
});

test('parsePreciosDia retorna null cuando no hay #tablaDia (sin cotizar)', () => {
  const html = `<div id="resultados-dia"><p>Precio sin cotizar</p></div>`;
  assert.equal(parsePreciosDia(html), null);
});

test('parsePreciosDia rechaza estructura cambiada y precios inválidos', () => {
  assert.throws(() => parsePreciosDia('<html><body>Sin contenedor</body></html>'), /#resultados-dia/);
  assert.throws(
    () => parsePreciosDia(fixture('<tr><td>13/11/2026</td><td>BHI</td><td>Girasol</td><td>-10</td></tr>')),
    /Precio inválido/,
  );
  assert.throws(
    () => parsePreciosDia(fixture('<tr><td>13/11/2026</td><td>BHI</td><td>Girasol</td><td>999999999</td></tr>')),
    /Precio inválido/,
  );
});
