import { query } from '@/lib/db';

const required: Record<string, string[]> = {
  contacto: ['nombre', 'telefono', 'mensaje'],
  insumos: ['nombre', 'telefono'],
  hacienda: ['productor', 'telefono', 'cabezas'],
  seguros: ['nombre', 'telefono', 'ramo'],
};
const fields: Record<string, string[]> = {
  contacto: ['nombre', 'telefono', 'email', 'area', 'mensaje'],
  insumos: ['nombre', 'telefono', 'insumo_interes', 'hectareas'],
  hacienda: ['productor', 'telefono', 'remate', 'categoria', 'cabezas'],
  seguros: ['nombre', 'telefono', 'email', 'ramo', 'detalle'],
};

export async function guardarConsulta(tipo: string, form: FormData): Promise<string> {
  if (!fields[tipo]) throw new Error('Tipo de consulta inválido');
  const datos: Record<string, string> = {};
  for (const key of fields[tipo]) {
    const raw = form.get(key);
    if (raw !== null && typeof raw !== 'string') throw new Error('Datos inválidos');
    const value = (raw || '').trim();
    if (value.length > (key === 'mensaje' || key === 'detalle' ? 4000 : 200)) throw new Error('Un campo supera la longitud permitida');
    datos[key] = value;
  }
  if (required[tipo].some((key) => !datos[key])) throw new Error('Completá los campos obligatorios.');
  if (datos.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(datos.email)) throw new Error('Ingresá un correo válido.');
  if (tipo === 'hacienda' && (!/^\d+$/.test(datos.cabezas) || Number(datos.cabezas) < 1 || Number(datos.cabezas) > 100000)) throw new Error('Ingresá una cantidad de cabezas válida.');
  const result = await query<{ id: string }>('INSERT INTO consultas (tipo, datos) VALUES ($1, $2::jsonb) RETURNING id', [tipo, JSON.stringify(datos)]);
  return result.rows[0].id;
}
