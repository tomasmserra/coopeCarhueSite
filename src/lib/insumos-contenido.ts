import { query } from './db';

export type ContactoInsumos = { nombre: string; telefono: string; email: string };
export type TarjetaInsumos = { titulo: string; descripcion: string; imagen: string; alt: string };
export type ContenidoInsumos = { contactos: ContactoInsumos[]; tarjetas: TarjetaInsumos[] };

export const contenidoInicial: ContenidoInsumos = {
  contactos: [
    { nombre: 'Ing. Lucas Martínez', telefono: '2923-15649019', email: 'agrolucasmartinez@gmail.com' },
    { nombre: 'Ing. Florencia López', telefono: '2923-461786', email: 'agronomia.coopcarhue@gmail.com' },
    { nombre: 'Ing. Sebastián Rovein', telefono: '2923-462385', email: 'sebaroveincoop@gmail.com' },
  ],
  tarjetas: [
    { titulo: 'Depósito Central de Insumos', descripcion: 'Almacenamiento categorizado para entrega inmediata de semillas y fertilizantes a granel o embolsados.', imagen: '/assets/secciones/insumos/deposito-insumos.jpg', alt: 'Depósito central de insumos agrícolas y fertilizantes en Carhué' },
    { titulo: 'Fitosanitarios Fiscalizados', descripcion: 'Herbicidas, fungicidas e insecticidas de laboratorios líderes con trazabilidad oficial de SENASA.', imagen: '/assets/secciones/insumos/fitosanitarios-stock.jpg', alt: 'Almacén de fitosanitarios y agroquímicos fiscalizados en depósito cooperativo' },
    { titulo: 'Siembras Conjuntas', descripcion: 'Planes asociativos entre socios y la Cooperativa para mitigar riesgos productivos y optimizar insumos.', imagen: '/assets/secciones/insumos/siembras-conjuntas.jpg', alt: 'Convenio de siembras conjuntas y asesoramiento agronómico en lote' },
    { titulo: 'Monitoreo Agronómico', descripcion: 'Recorridas periódicas en lote para diagnóstico de plagas, malezas y recomendaciones de aplicación.', imagen: '/assets/secciones/insumos/tractor-asesoramiento.png', alt: 'Ingenieros agrónomos de la Cooperativa brindando asistencia técnica y monitoreo a campo' },
  ],
};

export function validarContenido(value: unknown): ContenidoInsumos {
  if (!value || typeof value !== 'object') throw new Error('Contenido inválido');
  const v = value as Record<string, unknown>;
  if (!Array.isArray(v.contactos) || !Array.isArray(v.tarjetas) || v.contactos.length > 30 || v.tarjetas.length > 30) throw new Error('Listas inválidas o demasiado extensas');
  const campo = (o: any, k: string, max: number, requerido = true): string => {
    if (!o || typeof o[k] !== 'string') throw new Error(`Campo ${k} inválido`);
    const s = o[k].trim();
    if ((requerido && !s) || s.length > max) throw new Error(`Revisá el campo ${k}`);
    return s;
  };
  return {
    contactos: v.contactos.map((c: any) => {
      const nombre = campo(c, 'nombre', 150), telefono = campo(c, 'telefono', 40), email = campo(c, 'email', 150);
      if (!/^[+\d()\s.-]+$/.test(telefono) || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new Error('Revisá el teléfono o correo del contacto');
      return { nombre, telefono, email };
    }),
    tarjetas: v.tarjetas.map((t: any) => {
      const titulo = campo(t, 'titulo', 150), descripcion = campo(t, 'descripcion', 1000), imagen = campo(t, 'imagen', 500), alt = campo(t, 'alt', 200);
      if (!/^\/(?:assets\/secciones\/insumos|api\/uploads)\/[A-Za-z0-9_./-]+\.(?:jpe?g|png|gif|webp)$/i.test(imagen) || imagen.includes('..')) throw new Error('La imagen debe ser un archivo válido del sitio');
      return { titulo, descripcion, imagen, alt };
    }),
  };
}

export async function obtenerContenido(): Promise<ContenidoInsumos> {
  const result = await query<{ contenido: ContenidoInsumos }>('SELECT contenido FROM insumos_contenido WHERE id = 1');
  return result.rows[0] ? validarContenido(result.rows[0].contenido) : contenidoInicial;
}
