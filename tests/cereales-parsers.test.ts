import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { parseRosario } from '../src/lib/cereales/rosario-fuente';
import { OFFICIAL_SOURCES } from '../src/lib/cereales/types';

describe('CAC Rosario parser (parseRosario)', () => {
  it('parses valid Rosario board HTML with ARS and USD prices', () => {
    const html = `
      <div>
        <h3>Precios Pizarra del día 04/12/2026</h3>
        <div class="board">
          <h3>Trigo</h3>
          <div class="price">$ 240.000,00</div>
          <div class="cell">US$ 235,50</div>
        </div>
        <div class="board">
          <h3>Soja</h3>
          <div class="price">$ 320.500,00</div>
          <div class="cell">US$ 310 (E)</div>
        </div>
        <div class="board">
          <h3>Sorgo</h3>
          <div class="price">S/C</div>
          <div class="cell">US$ 180</div>
        </div>
      </div>
    `;

    const snapshot = parseRosario(html);
    assert.equal(snapshot.date, '2026-12-04');

    const trigoArs = snapshot.prices.find((p) => p.crop === 'Trigo Pan' && p.currency === 'ARS');
    const trigoUsd = snapshot.prices.find((p) => p.crop === 'Trigo Pan' && p.currency === 'USD');
    assert.equal(trigoArs?.price, 240000);
    assert.equal(trigoUsd?.price, 235.5);

    const sojaArs = snapshot.prices.find((p) => p.crop === 'Soja' && p.currency === 'ARS');
    const sojaUsd = snapshot.prices.find((p) => p.crop === 'Soja' && p.currency === 'USD');
    assert.equal(sojaArs?.price, 320500);
    assert.equal(sojaUsd?.price, null);

    const sorgoArs = snapshot.prices.find((p) => p.crop === 'Sorgo' && p.currency === 'ARS');
    const sorgoUsd = snapshot.prices.find((p) => p.crop === 'Sorgo' && p.currency === 'USD');
    assert.equal(sorgoArs?.price, null);
    assert.equal(sorgoUsd?.price, null);
  });

  it('throws when date heading is missing', () => {
    const html = `<div class="board"><h3>Trigo</h3></div>`;
    assert.throws(() => parseRosario(html), /fecha de pizarra/);
  });

  it('throws when no board cards are found', () => {
    const html = `<h3>Precios Pizarra del día 04/12/2026</h3><div>Sin datos</div>`;
    assert.throws(() => parseRosario(html), /No se encontraron pizarras/);
  });
});

describe('Official grain sources configuration', () => {
  it('defines all three active official sources', () => {
    const ids = OFFICIAL_SOURCES.map((s) => s.id);
    assert.deepEqual(ids, ['CAC Bahía Blanca', 'BCR Rosario', 'Quequén / Dársena']);
    assert.ok(OFFICIAL_SOURCES.every((s) => s.isActive && s.website.startsWith('https://')));
  });
});
