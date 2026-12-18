import type { APIRoute } from 'astro';
import { verifyAuth } from '@/lib/auth';
import { query } from '@/lib/db';
import { obtenerContenido, validarContenido } from '@/lib/insumos-contenido';

export const GET: APIRoute = async ({ request }) => {
  if (!await verifyAuth(request)) return Response.json({ error: 'No autorizado' }, { status: 401 });
  try { return Response.json(await obtenerContenido()); }
  catch { return Response.json({ error: 'No se pudo cargar el contenido' }, { status: 500 }); }
};
export const PUT: APIRoute = async ({ request }) => {
  if (!await verifyAuth(request)) return Response.json({ error: 'No autorizado' }, { status: 401 });
  try {
    const data = validarContenido(await request.json());
    await query('INSERT INTO insumos_contenido (id, contenido) VALUES (1, $1::jsonb) ON CONFLICT (id) DO UPDATE SET contenido = EXCLUDED.contenido, "updatedAt" = now()', [JSON.stringify(data)]);
    return Response.json({ ok: true });
  } catch (error) {
    console.error('Error al guardar contenido de insumos:', error);
    return Response.json({ error: 'No se pudo guardar. Revisá los campos e intentá nuevamente.' }, { status: 400 });
  }
};
