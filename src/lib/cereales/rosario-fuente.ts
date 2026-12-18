import { parse } from 'parse5';
import type { BcpPrice, BcpSnapshot } from './bahia-fuente';

export const ROSARIO_URL = 'https://www.cac.bcr.com.ar/';
export const ROSARIO_SOURCE = 'CAC Rosario - Pizarra';

type Node = { nodeName?: string; value?: string; attrs?: { name: string; value: string }[]; childNodes?: Node[] };
const attr = (node: Node, name: string) => node.attrs?.find(a => a.name === name)?.value;
const walk = (node: Node): Node[] => [node, ...(node.childNodes || []).flatMap(walk)];
const text = (node: Node) => walk(node).map(n => n.nodeName === '#text' ? n.value || '' : '').join('').replace(/\s+/g, ' ').trim();

const CROP_MAP: Record<string, string> = {
  Trigo: 'Trigo Pan',
  Maíz: 'Maíz',
  Girasol: 'Girasol',
  Soja: 'Soja',
  Sorgo: 'Sorgo',
};

function parseArNumber(raw: string): number | null {
  if (!raw || /S\s*\/\s*C/i.test(raw)) return null;
  const match = raw.match(/(\d{1,3}(?:\.\d{3})*,\d{1,2}|\d+,\d{1,2}|\d+)/);
  if (!match) return null;
  const normalized = match[1].replace(/\./g, '').replace(',', '.');
  const num = Number(normalized);
  return Number.isFinite(num) && num > 0 && num <= 100_000_000 ? num : null;
}

export function parseRosario(html: string): BcpSnapshot {
  const tree = parse(html) as unknown as Node;
  const nodes = walk(tree);

  const heading = nodes.find(n => n.nodeName === 'h3' && /Precios Pizarra del d[ií]a/i.test(text(n)));
  const dateMatch = heading ? text(heading).match(/(\d{1,2})\/(\d{1,2})\/(\d{4})/) : null;
  if (!dateMatch) throw new Error('No se pudo verificar la fecha de pizarra de CAC Rosario.');
  const date = `${dateMatch[3]}-${dateMatch[2].padStart(2, '0')}-${dateMatch[1].padStart(2, '0')}`;

  const boards = nodes.filter(n => n.nodeName === 'div' && /\bboard\b/.test(attr(n, 'class') || ''));
  if (boards.length === 0) throw new Error('No se encontraron pizarras en CAC Rosario.');

  const prices: BcpPrice[] = [];
  for (const board of boards) {
    const boardNodes = walk(board);
    const titleEl = boardNodes.find(n => n.nodeName === 'h3');
    const rawCrop = titleEl ? text(titleEl) : '';
    const crop = CROP_MAP[rawCrop];
    if (!crop) continue;

    const priceEl = boardNodes.find(n => n.nodeName === 'div' && /\bprice\b/.test(attr(n, 'class') || ''));
    const arsText = priceEl ? text(priceEl) : '';
    const isSc = /S\s*\/\s*C/i.test(arsText);
    const arsPrice = isSc ? null : parseArNumber(arsText);

    const usdCell = boardNodes.find(n => n.nodeName === 'div' && /\bcell\b/.test(attr(n, 'class') || '') && /US\$/i.test(text(n)));
    const usdText = usdCell ? text(usdCell) : '';
    const usdPrice = isSc || /\(E\)/i.test(usdText) ? null : parseArNumber(usdText);

    prices.push({ crop, currency: 'ARS', price: arsPrice });
    prices.push({ crop, currency: 'USD', price: usdPrice });
  }

  // La fuente repite las tarjetas en las versiones móvil y de escritorio.
  const unique = new Map<string, BcpPrice>();
  for (const item of prices) {
    const key = item.crop + '/' + item.currency;
    const previous = unique.get(key);
    if (previous?.price != null && item.price != null && previous.price !== item.price) {
      throw new Error('CAC Rosario publicó valores contradictorios para ' + key);
    }
    if (previous?.price == null) unique.set(key, item);
  }
  if (!unique.size) throw new Error('No se encontraron cultivos reconocidos en CAC Rosario.');
  return { date, prices: [...unique.values()] };
}

export async function fetchRosario(): Promise<BcpSnapshot> {
  const res = await fetch(ROSARIO_URL, {
    signal: AbortSignal.timeout(12000),
    redirect: 'follow',
    headers: { Accept: 'text/html', 'User-Agent': 'CooperativaCarhue-ConsultaPizarra/1.0' },
  });
  if (!res.ok) throw new Error(`CAC Rosario respondió HTTP ${res.status}.`);
  if (!(res.headers.get('content-type') || '').toLowerCase().includes('text/html')) {
    throw new Error('La respuesta de CAC Rosario no es HTML.');
  }
  const buf = await res.arrayBuffer();
  if (buf.byteLength > 2_000_000) throw new Error('La respuesta de CAC Rosario es demasiado grande.');
  return parseRosario(new TextDecoder('utf-8', { fatal: true }).decode(buf));
}
