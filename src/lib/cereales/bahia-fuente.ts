import { parse } from 'parse5';

export const BCP_URL = 'https://www.bcp.org.ar/';
export const BCP_SOURCE = 'BCP Bahía Blanca - Pizarra';
export type BcpPrice = { crop: string; currency: 'ARS' | 'USD'; price: number | null };
export type BcpSnapshot = { date: string; prices: BcpPrice[] };

type Node = { nodeName?: string; value?: string; attrs?: { name: string; value: string }[]; childNodes?: Node[] };
const attr = (node: Node, name: string) => node.attrs?.find(a => a.name === name)?.value;
const walk = (node: Node): Node[] => [node, ...(node.childNodes || []).flatMap(walk)];
const text = (node: Node) => walk(node).map(n => n.nodeName === '#text' ? n.value || '' : '').join('').replace(/\s+/g, ' ').trim();

/** Lee exclusivamente las tablas Pizarra y la columna BHI. */
export function parseBcp(html: string, today = new Date()): BcpSnapshot {
  const tree = parse(html) as unknown as Node;
  const nodes = walk(tree);
  const names: Record<string, string> = { 'Trigo': 'Trigo Pan', 'Cebada': 'Cebada', 'Maíz': 'Maíz', 'Girasol': 'Girasol', 'Soja': 'Soja', 'Sorgo': 'Sorgo' };
  let date = '';
  const prices: BcpPrice[] = [];
  for (const [key, crop] of Object.entries(names)) {
    const panels = nodes.filter(n => attr(n, 'id') === `table-${key}`);
    if (panels.length !== 1) throw new Error(`No se encontró una única tabla para ${crop}.`);
    const panel = panels[0];
    const children = walk(panel);
    const heading = children.filter(n => n.nodeName === 'p' && /Pizarra/.test(text(n)));
    const match = heading.length === 1 ? text(heading[0]).match(/\((\d{2})\/(\d{2})\/(\d{4})\)/) : null;
    if (!match) throw new Error(`No se pudo verificar la fecha de ${crop}.`);
    const iso = `${match[3]}-${match[2]}-${match[1]}`;
    const parsed = new Date(`${iso}T12:00:00-03:00`);
    if (!Number.isFinite(parsed.getTime()) || parsed.toISOString().slice(0, 10) !== iso || parsed.getTime() > today.getTime() + 86400000) throw new Error('Fecha de pizarra inválida.');
    if (date && date !== iso) throw new Error('Las tablas tienen fechas diferentes.');
    date = iso;
    const tables = children.filter(n => n.nodeName === 'table' && attr(n, 'id') === 'pizarra');
    if (tables.length !== 1) throw new Error(`La estructura de ${crop} cambió.`);
    const rows = walk(tables[0]).filter(n => n.nodeName === 'tr').map(r => (r.childNodes || []).filter(c => c.nodeName === 'th' || c.nodeName === 'td').map(text));
    if (rows.length !== 3 || rows[0].join('|') !== 'Moneda|BHI|ROS|DAR|QQ') throw new Error('Cambió la estructura de la pizarra.');
    for (const currency of ['ARS', 'USD'] as const) {
      const matches = rows.filter(r => r[0] === currency);
      if (matches.length !== 1 || matches[0].length !== 5) throw new Error('Fila de moneda inválida.');
      const raw = matches[0][1].trim();
      let price: number | null = null;
      if (!/^s\s*\/\s*c$/i.test(raw)) {
        if (!/^\d+(?:[.,]\d{1,2})?$/.test(raw)) throw new Error(`Valor desconocido para ${crop}: ${raw}`);
        price = Number(raw.replace(',', '.'));
        if (!Number.isFinite(price) || price <= 0 || price > 100000000) throw new Error('Precio inválido.');
      }
      prices.push({ crop, currency, price });
    }
  }
  return { date, prices };
}

export async function fetchBcp(): Promise<BcpSnapshot> {
  const res = await fetch(BCP_URL, { signal: AbortSignal.timeout(12000), redirect: 'error', headers: { Accept: 'text/html', 'User-Agent': 'CooperativaCarhue-ConsultaPizarra/1.0' } });
  if (!res.ok) throw new Error(`La Bolsa respondió HTTP ${res.status}.`);
  if (!(res.headers.get('content-type') || '').toLowerCase().includes('text/html')) throw new Error('La respuesta no es HTML.');
  const buf = await res.arrayBuffer();
  if (buf.byteLength > 2_000_000) throw new Error('La respuesta es demasiado grande.');
  return parseBcp(new TextDecoder('utf-8', { fatal: true }).decode(buf));
}
