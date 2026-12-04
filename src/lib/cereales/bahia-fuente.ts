import { parse } from 'parse5';

export const BCP_URL = 'https://bcp.org.ar/cotizaciones/precios-camara.asp';
export const BCP_DIA_URL = 'https://bcp.org.ar/cotizaciones/precios_dia.asp';
export const BCP_SOURCE = 'BCP Bahía Blanca - Pizarra';
export type BcpPrice = { crop: string; currency: 'ARS' | 'USD'; price: number | null };
export type BcpSnapshot = { date: string; prices: BcpPrice[] };

type Node = { nodeName?: string; value?: string; attrs?: { name: string; value: string }[]; childNodes?: Node[] };
const attr = (node: Node, name: string) => node.attrs?.find(a => a.name === name)?.value;
const walk = (node: Node): Node[] => [node, ...(node.childNodes || []).flatMap(walk)];
const text = (node: Node) => walk(node).map(n => n.nodeName === '#text' ? n.value || '' : '').join('').replace(/\s+/g, ' ').trim();

const CROP_MAP: Record<string, string> = {
  Trigo: 'Trigo Pan',
  Cebada: 'Cebada',
  Maíz: 'Maíz',
  Girasol: 'Girasol',
  Soja: 'Soja',
  Sorgo: 'Sorgo',
};

const TARGET_CROPS = ['Trigo Pan', 'Cebada', 'Maíz', 'Girasol', 'Soja', 'Sorgo'] as const;

/** Parsea #tablaDia de precios_dia.asp para una moneda y puerto. */
export function parsePreciosDia(html: string): Map<string, number | null> | null {
  const tree = parse(html) as unknown as Node;
  const nodes = walk(tree);
  const resultsDiv = nodes.find(n => attr(n, 'id') === 'resultados-dia');
  if (!resultsDiv) throw new Error('Cambió la estructura de precios_dia.asp (falta #resultados-dia).');

  const table = walk(resultsDiv).find(n => n.nodeName === 'table' && attr(n, 'id') === 'tablaDia');
  if (!table) {
    // Cuando no hay rueda ese día, BCP muestra "Precio sin cotizar" sin #tablaDia
    return null;
  }

  const map = new Map<string, number | null>();
  const rows = walk(table).filter(n => n.nodeName === 'tr');
  for (const row of rows) {
    const cells = (row.childNodes || []).filter(c => c.nodeName === 'td').map(text);
    if (cells.length < 4) continue;
    const rawCrop = cells[2];
    const crop = CROP_MAP[rawCrop];
    if (!crop) continue;
    const rawPrice = cells[3].replace(/,/g, '').trim();
    const num = Number(rawPrice);
    if (!Number.isFinite(num) || num < 0 || num > 100000000) {
      throw new Error(`Precio inválido para ${crop}: ${cells[3]}`);
    }
    map.set(crop, num > 0 ? num : null);
  }
  return map;
}

async function fetchUnidad(day: number, month: number, year: number, unidad: 0 | 1, puerto: 1 | 3 | 4 = 1): Promise<Map<string, number | null> | null> {
  const url = `${BCP_DIA_URL}?Tipo=Dia&DiaPrecio=${day}&MesPrecio=${month}&AnoPrecio=${year}&Puerto=${puerto}&Cereal=9999&Unidad=${unidad}`;
  const res = await fetch(url, {
    signal: AbortSignal.timeout(12000),
    redirect: 'error',
    headers: { Accept: 'text/html', 'User-Agent': 'CooperativaCarhue-ConsultaPizarra/1.0' },
  });
  if (!res.ok) throw new Error(`La Bolsa respondió HTTP ${res.status}.`);
  if (!(res.headers.get('content-type') || '').toLowerCase().includes('text/html')) throw new Error('La respuesta no es HTML.');
  const buf = await res.arrayBuffer();
  if (buf.byteLength > 2_000_000) throw new Error('La respuesta es demasiado grande.');
  return parsePreciosDia(new TextDecoder('utf-8', { fatal: true }).decode(buf));
}

function getArgentinaDateParts(date: Date): { day: number; month: number; year: number; iso: string } {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'America/Argentina/Buenos_Aires',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(date);
  const year = Number(parts.find(p => p.type === 'year')?.value);
  const month = Number(parts.find(p => p.type === 'month')?.value);
  const day = Number(parts.find(p => p.type === 'day')?.value);
  const iso = `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
  return { day, month, year, iso };
}

/** Consulta precios_dia.asp (fuente de precios-camara.asp) para el puerto indicado buscando el último día hábil con datos. */
export async function fetchBcpByPort(puerto: 1 | 3 | 4 = 1, today = new Date()): Promise<BcpSnapshot> {
  for (let offset = 0; offset < 7; offset++) {
    const candidate = new Date(today.getTime() - offset * 86400000);
    const { day, month, year, iso } = getArgentinaDateParts(candidate);
    const [usdMap, arsMap] = await Promise.all([
      fetchUnidad(day, month, year, 0, puerto),
      fetchUnidad(day, month, year, 1, puerto),
    ]);
    if (!usdMap && !arsMap) continue;

    const prices: BcpPrice[] = [];
    for (const crop of TARGET_CROPS) {
      prices.push({ crop, currency: 'ARS', price: arsMap?.get(crop) ?? null });
      prices.push({ crop, currency: 'USD', price: usdMap?.get(crop) ?? null });
    }
    return { date: iso, prices };
  }
  throw new Error('No se encontraron cotizaciones publicadas en los últimos 7 días en la Bolsa de Bahía Blanca.');
}

/** Consulta Bahía Blanca (Puerto=1). */
export async function fetchBcp(today = new Date()): Promise<BcpSnapshot> {
  return fetchBcpByPort(1, today);
}
