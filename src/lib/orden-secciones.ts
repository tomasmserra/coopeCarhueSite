import ordenes from '../data/orden-secciones.json';

export type Pieza = Record<string, string>;
export const originales: Record<string, string[]> = ordenes;
export const tipos: Record<string, string> = {
  titulo: 'Título', texto: 'Texto', foto: 'Imagen', boton: 'Botón', tarjeta: 'Tarjeta con imagen', aviso: 'Aviso destacado'
};
export const campos: Record<string, string[]> = {
  titulo: ['title'], texto: ['texto'], foto: ['src', 'alt'], boton: ['title','destino'],
  tarjeta: ['src','alt','title','texto'], aviso: ['title','texto']
};
export const estilos = {
  titulo: 'text-3xl font-extrabold text-brand-deep dark:text-brand-white',
  texto: 'whitespace-pre-line leading-relaxed text-brand-ink dark:text-brand-dark-text',
  foto: 'block w-full h-auto rounded-xl',
  boton: 'inline-block rounded-lg bg-brand-primary text-white font-bold px-6 py-3',
  tarjeta: 'grid gap-5 rounded-xl border border-brand-border p-6 bg-brand-white dark:bg-brand-dark-surface',
  aviso: 'grid gap-3 rounded-xl bg-brand-wash dark:bg-brand-dark-surface p-8 border-l-4 border-brand-primary'
};
export const ordenInicial = (slug: string): Pieza[] => originales[slug].map(id => ({ id, tipo: 'original' }));

export function validarOrden(slug: string, value: unknown): Pieza[] {
  const required = new Set(originales[slug]);
  const seen = new Set<string>();
  if (!Array.isArray(value) || value.length > required.size + 100) throw Error('Orden inválido');
  // Las portadas guardadas antes de unificar la pizarra incluyen la segunda tabla.
  const rows = slug === 'inicio' ? value.filter(row => !(row?.tipo === 'original' && row.id === 'bahia')) : value;
  const result = rows.map(row => {
    const {id, tipo} = row || {};
    if (typeof id !== 'string' || seen.has(id) || typeof tipo !== 'string') throw Error('Identificador inválido');
    seen.add(id);
    const item: Pieza = {id, tipo};
    if (tipo === 'original') {
      if (!required.delete(id)) throw Error('Bloque desconocido');
      if (row.quitado !== undefined) {
        if (row.quitado !== 'si') throw Error('Estado inválido');
        item.quitado = 'si';
      }
      return item;
    }
    if (!/^nuevo-[a-z0-9-]{1,64}$/.test(id) || !Object.hasOwn(campos,tipo)) throw Error('Componente inválido');
    for (const key of campos[tipo]) {
      const raw = row[key];
      if (typeof raw !== 'string' || !raw.trim() || raw.length > (key === 'texto' ? 5000 : 300)) throw Error('Campo inválido');
      const v = raw.trim();
      if (key === 'src' && (!/^\/(assets|api\/uploads)\/[a-z0-9_./-]+\.(jpe?g|png|gif|webp)$/i.test(v) || v.includes('..'))) throw Error('Imagen inválida');
      if (key === 'destino' && (!/^(?:\/(?!\/)|#|https?:\/\/|mailto:|tel:)/i.test(v) || /[\\\s\x00-\x1f]/.test(v))) throw Error('Enlace inválido');
      item[key] = v;
    }
    return item;
  });
  if (required.size) throw Error('Faltan bloques originales');
  return result;
}

export function mover<T>(items: T[], from: number, to: number) {
  if (from < 0 || from >= items.length || to < 0 || to >= items.length || from === to) return items;
  const copy = [...items];
  copy.splice(to, 0, ...copy.splice(from, 1));
  return copy;
}
