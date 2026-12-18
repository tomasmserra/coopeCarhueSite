import { obtenerBloquesSeccion } from './bloques-seccion';
import { obtenerContenido } from './insumos-contenido';

type Tarjeta = Record<string, string>;

// Agronomía conserva su editor y sus permisos propios en Insumos.
export async function directorioPublico(directorio: Tarjeta[]) {
  const insumos = await obtenerContenido().catch(() => null);
  return directorio.map(item => item.codigo === 'agronomia' && insumos
    ? { ...item, integrantes: JSON.stringify(insumos.contactos) } : item);
}

export async function equiposDe(codigos: string[]): Promise<Tarjeta[]> {
  const { directorio } = await obtenerBloquesSeccion('contacto');
  return codigos.flatMap(codigo => directorio.filter(item => item.codigo === codigo));
}
