import type { APIRoute } from 'astro';
import { verifyAuth } from '@/lib/auth';
import { bloquesIniciales, obtenerBloquesSeccion, validarBloques } from '@/lib/bloques-seccion';
import { directorioPublico } from '@/lib/equipos';
import { query } from '@/lib/db';

export const GET: APIRoute = async ({ request, params }) => {
  if (!await verifyAuth(request)) return Response.json({ error: 'No autorizado' }, { status: 401 });
  const slug = params.slug || '';
  if (!bloquesIniciales[slug]) return Response.json({ error: 'Sección no disponible' }, { status: 404 });
  try {
    const bloques = await obtenerBloquesSeccion(slug, true);
    if (slug === 'contacto') return Response.json({ ...bloques, directorio: await directorioPublico(bloques.directorio) });
    return Response.json(bloques);
  }
  catch { return Response.json({ error: 'No se pudieron cargar los bloques' }, { status: 503 }); }
};
export const PUT: APIRoute = async ({ request, params }) => {
  if (!await verifyAuth(request)) return Response.json({ error: 'No autorizado' }, { status: 401 });
  try {
    const slug = params.slug || '';
    const data = validarBloques(slug, await request.json());
    await query('INSERT INTO seccion_bloques (slug, contenido) VALUES ($1, $2::jsonb) ON CONFLICT (slug) DO UPDATE SET contenido = EXCLUDED.contenido, "updatedAt" = now()', [slug, JSON.stringify(data)]);
    return Response.json({ ok: true });
  } catch { return Response.json({ error: 'No se pudieron guardar los bloques. Revisá los campos.' }, { status: 400 }); }
};
