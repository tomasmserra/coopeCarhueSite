import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();

function collectFiles(dir: string, ext: string): string[] {
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  const files: string[] = [];
  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      files.push(...collectFiles(full, ext));
    } else if (entry.name.endsWith(ext)) {
      files.push(full);
    }
  }
  return files;
}

describe('AGENTS.md compliance & site integrity', () => {
  it('enforces Zero-JS hydration directives on public Astro routes', () => {
    const pagesDir = path.join(ROOT, 'src', 'pages');
    const publicPages = collectFiles(pagesDir, '.astro').filter(
      (f) => !f.includes(`${path.sep}backoffice${path.sep}`),
    );
    assert.ok(publicPages.length > 0, 'Expected public .astro pages to exist');

    const forbiddenDirectives = /\bclient:(load|visible|only|idle)\b/;
    for (const file of publicPages) {
      const content = fs.readFileSync(file, 'utf-8');
      assert.equal(
        forbiddenDirectives.test(content),
        false,
        `Found forbidden client:* hydration directive in public page: ${path.relative(ROOT, file)}`,
      );
    }
  });

  it('enforces Zero-Emoji policy across src/pages and src/components', () => {
    const dirs = [path.join(ROOT, 'src', 'pages'), path.join(ROOT, 'src', 'components')];
    const emojiRegex = /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u;

    for (const dir of dirs) {
      const files = [...collectFiles(dir, '.astro'), ...collectFiles(dir, '.tsx')];
      for (const file of files) {
        const content = fs.readFileSync(file, 'utf-8');
        assert.equal(
          emojiRegex.test(content),
          false,
          `Found prohibited Unicode emoji in: ${path.relative(ROOT, file)}`,
        );
      }
    }
  });

  it('removes deprecated planta-silos page and CalculadoraCanje component', () => {
    assert.equal(fs.existsSync(path.join(ROOT, 'src', 'pages', 'planta-silos.astro')), false);
    assert.equal(
      fs.existsSync(path.join(ROOT, 'src', 'components', 'public', 'CalculadoraCanje.astro')),
      false,
    );

    const navbar = fs.readFileSync(path.join(ROOT, 'src', 'components', 'public', 'Navbar.astro'), 'utf-8');
    const footer = fs.readFileSync(path.join(ROOT, 'src', 'components', 'public', 'Footer.astro'), 'utf-8');
    assert.equal(navbar.includes('/planta-silos'), false);
    assert.equal(footer.includes('/planta-silos'), false);
  });

  it('verifies institutional docs and news assets exist on disk', () => {
    const requiredAssets = [
      'public/assets/docs/balance-76.pdf',
      'public/assets/docs/consejos-historicos.pdf',
      'public/assets/noticias/aca-mi-campo.jpg',
      'public/assets/noticias/camion-autodescargable.jpg',
      'public/assets/noticias/fitosanitarios-guia.jpg',
      'public/assets/noticias/premio-aca-silobolsa.jpg',
      'public/assets/noticias/reparto-alimentos-balanceados.jpg',
    ];
    for (const rel of requiredAssets) {
      assert.equal(fs.existsSync(path.join(ROOT, rel)), true, `Missing asset: ${rel}`);
    }
  });

  it('verifies 1946 founding date in BaseLayout and Hero', () => {
    const layout = fs.readFileSync(path.join(ROOT, 'src', 'layouts', 'BaseLayout.astro'), 'utf-8');
    const hero = fs.readFileSync(path.join(ROOT, 'src', 'components', 'public', 'Hero.astro'), 'utf-8');
    assert.ok(layout.includes("foundingDate: '1946-11-14'"));
    const defaults = JSON.parse(fs.readFileSync(path.join(ROOT, 'src/data/secciones-bloques.json'), 'utf-8'));
    assert.ok(hero.includes('textos[0].texto'));
    assert.match(defaults.inicio.textos[0].texto, /1946/);
  });
});
