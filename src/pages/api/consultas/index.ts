import type { APIRoute } from 'astro';
import { verifyAuth, isAdminOrSuperAdmin } from '@/lib/auth';
import { query } from '@/lib/db';

export const GET: APIRoute = async ({ request }) => {
  const user = await verifyAuth(request);
  if (!user) {
    return new Response(JSON.stringify({ error: 'No autorizado' }), {
      status: 401,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  if (!isAdminOrSuperAdmin(user)) {
    return new Response(
      JSON.stringify({ error: 'Acceso denegado: se requieren permisos administrativos' }),
      { status: 403, headers: { 'Content-Type': 'application/json' } }
    );
  }

  try {
    const result = await query<{
      id: string;
      tipo: string;
      datos: Record<string, string>;
      created_at: Date;
    }>('SELECT id, tipo, datos, created_at FROM consultas ORDER BY created_at DESC LIMIT 200');

    return new Response(JSON.stringify(result.rows), {
      status: 200,
      headers: {
        'Content-Type': 'application/json',
        'Cache-Control': 'no-store',
      },
    });
  } catch (err: any) {
    return new Response(JSON.stringify({ error: err?.message || 'Error al cargar consultas' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
};
