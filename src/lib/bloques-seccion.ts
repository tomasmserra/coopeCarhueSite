import { validarIntegrantes } from './integrantes';
import { esEstiloPortada, opcionesPortada, contrasteBotones, validarBotones, posiciones, esPosicion } from './portada';
import { ordenInicial, validarOrden } from './orden-secciones';
import { variablesDe } from './mensajes-formulario';
import defaults from '@/data/secciones-bloques.json';
import { query } from '@/lib/db';

type Item = Record<string, string>;
type Grupos = Record<string, Item[]>;
export const bloquesIniciales: Record<string, Grupos> = Object.fromEntries(
  Object.entries(defaults).map(([slug, groups]) => [slug, { ...groups, orden: ordenInicial(slug) }])
);

export function validarBloques(slug: string, value: unknown): Grupos {
  const template = bloquesIniciales[slug];
  if (!template || !value || typeof value !== 'object' || Array.isArray(value)) throw new Error('Contenido inválido');
  const source = value as Record<string, unknown>;
  if (Object.keys(source).some(key => !Object.hasOwn(template, key))) throw new Error('Grupo desconocido');
  const result: Grupos = {};
  for (const [group, sample] of Object.entries(template)) {
    const items = group === 'botonesPanel' && source[group] === undefined ? sample : source[group];
    if (group === 'orden') {
      result.orden = validarOrden(slug, items);
      continue;
    }
    if (!Array.isArray(items) || items.length > 500 || (['botonesPanel', 'fondo', 'textos', 'imagenes', 'enlaces', 'metadatos', 'mensajes'].includes(group) && items.length !== sample.length)) throw new Error('Lista inválida');
    if (group === 'diapositivas' && !items.length) throw new Error('Falta una diapositiva');
    const allowed = Object.keys(sample[0] || {});
    result[group] = items.map(item => {
      if (!item || typeof item !== 'object' || Array.isArray(item)) throw new Error('Bloque inválido');
      const row = Object.fromEntries(allowed.map(key => {
        if (esEstiloPortada(key)) {
          const style = item[key] === undefined ? sample[0][key] : item[key];
          if (group === 'botonesPanel' && (style === 'Panel' || (key !== 'tamBotones' && style === 'Original'))) return [key, style];
          if (group === 'fondo' && style === 'Original' && sample[0][key] === 'Original') return [key, style];
          if (typeof style !== 'string' || !Object.hasOwn(opcionesPortada(key), style)) throw new Error('Estilo inválido');
          return [key, style];
        }
        // Las imágenes guardadas antes de incorporar el control mantienen su opacidad original.
        if (key === 'opacidad') {
          const opacity = item[key] === undefined ? sample[0].opacidad : item[key];
          if (typeof opacity !== 'string' || !/^(?:100|[1-9]?\d)$/.test(opacity)) throw new Error('Opacidad inválida');
          return [key, opacity];
        }
        if (esPosicion(key)) {
          const pos = item[key] === undefined ? sample[0][key] : item[key];
          if (!posiciones.includes(pos)) throw new Error('Posición inválida');
          return [key, pos];
        }
        if (key === 'codigo') {
          const codigo = item.codigo ?? '';
          if (typeof codigo !== 'string' || !sample.some(row => row.codigo === codigo)) throw new Error('Sección inválida');
          return [key, codigo];
        }
        if (group === 'directorio' && key === 'integrantes') {
          return [key, validarIntegrantes(item.integrantes ?? '[]')];
        }
        const v = item[key];
        if (typeof v !== 'string' || v.length > (key === 'botones' || group === 'mensajes' || key === 'desc' || key === 'texto' ? 5000 : 300)) throw new Error('Campo inválido');
        if ((group === 'consejo' || group === 'consejerosSuplentes') && !v.trim()) {
          throw new Error('Completá el nombre y el cargo de cada integrante.');
        }
        if (group === 'mensajes' || group === 'metadatos') {
          if (!v.trim()) throw new Error('Completá todos los campos');
          const disponibles = variablesDe(sample[0][key]);
          if (variablesDe(v).some(token => !disponibles.includes(token))) throw new Error('Variable inválida');
        }
        if (key === 'botones') return [key, validarBotones(v)];
        if (group === 'fondo' && v === '') return [key, v];
        if (key === 'icon' && !/^[a-z0-9-]+$/.test(v)) throw new Error('Ícono inválido');
        if (key === 'src' && (!/^\/(?:assets|api\/uploads)\/[A-Za-z0-9_./-]+\.(?:jpe?g|png|gif|webp)$/i.test(v) || v.includes('..'))) throw new Error('Imagen inválida');
        if (key === 'destino' && (!/^(?:\/(?!\/)|#|https?:\/\/|mailto:|tel:)/i.test(v) || /[\s\u0000-\u001f]/.test(v))) throw new Error('Enlace inválido');
        if (key === 'email' && v) {
          const emails = group === 'directorio' ? v.split('/') : [v];
          if (emails.some(email => !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()))) throw new Error('Correo inválido');
        }
        return [key, v.trim()];
      }));
      if ((group === 'diapositivas' || group === 'fondo' || group === 'botonesPanel') && !contrasteBotones(row.fondoBotones, row.colorBotones)) {
        throw new Error('Contraste insuficiente en los botones');
      }
      return row;
    });
  }
  return result;
}
// El ejemplo original repetía los cuatro servicios ya presentes en los folletos.
// Conservamos la plantilla para altas y mostramos solo la lista personalizada.
export function contenidoVisible(slug: string, grupos: Grupos): Grupos {
  if (slug !== 'administracion') return grupos;
  const example = bloquesIniciales.administracion.serviciosSocio;
  const list = grupos.serviciosSocio;
  return list.length === example.length && list.every((item, i) =>
    item.title === example[i].title && item.desc === example[i].desc)
    ? { ...grupos, serviciosSocio: [] } : grupos;
}

export async function obtenerBloquesSeccion(slug: string, strict = false): Promise<Grupos> {
  if (!bloquesIniciales[slug]) return {};
  try {
    const { rows } = await query<{ contenido: Grupos }>('SELECT contenido FROM seccion_bloques WHERE slug = $1', [slug]);
    if (!rows[0]) return contenidoVisible(slug, bloquesIniciales[slug]);
    const saved = rows[0].contenido;
    const merged: Grupos = {};
    for (const [name, initial] of Object.entries(bloquesIniciales[slug])) {
      const existing = saved?.[name];
      merged[name] = !Array.isArray(existing) ? initial
        : ['botonesPanel', 'fondo', 'textos', 'imagenes', 'enlaces', 'metadatos', 'mensajes'].includes(name)
          ? initial.map((item, index) => existing[index] ?? item)
          : existing;
    }
    // Las confirmaciones anteriores de Seguros estaban en los textos 29 a 32.
    if (slug === 'seguros' && !saved.mensajes) {
      const mensajes = { ...merged.mensajes[0] };
      ['confirmacion', 'referencia', 'seguimiento', 'otraConsulta'].forEach((key, i) => {
        const texto = saved.textos?.[29 + i]?.texto;
        if (texto?.trim()) mensajes[key] = texto;
      });
      merged.mensajes = [mensajes];
    }
    return contenidoVisible(slug, validarBloques(slug, merged));
  } catch (e) {
    console.error('No se pudieron cargar los bloques de sección:', e);
    if (strict) throw e;
    return contenidoVisible(slug, bloquesIniciales[slug]);
  }
}
