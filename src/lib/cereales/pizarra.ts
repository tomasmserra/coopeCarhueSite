import type { ICereal } from '../../models/Cereal';

const formato = new Intl.DateTimeFormat('es-AR', {
  timeZone: 'America/Argentina/Buenos_Aires', day: '2-digit', month: '2-digit', year: 'numeric',
});

export function fechaPizarra(value?: Date | string) {
  if (!value) return '';
  if (typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value)) return value.split('-').reverse().join('/');
  const date = new Date(value);
  return Number.isFinite(date.getTime()) ? formato.format(date) : '';
}

export function cotizacionesUnicas(items: ICereal[]) {
  const seen = new Set<string>();
  return items.filter(item => {
    const key = JSON.stringify([item.crop, item.destination, item.currency, item.pizarraPrice,
      item.condition, item.futureMonth, item.source, fechaPizarra(item.date), item.variation]);
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}
