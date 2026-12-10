import type { APIRoute } from 'astro';
import { verifyAuth, isAdminOrSuperAdmin } from '@/lib/auth';
import { query } from '@/lib/db';

export const DELETE: APIRoute = async ({ request, params }) => {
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

  const { id } = params;
  if (!id || !/^[0-9a-f-]{36}$/i.test(id)) {
    return new Response(JSON.stringify({ error: 'ID de consulta inválido' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  try {
    const result = await query('DELETE FROM consultas WHERE id = $1 RETURNING id', [id]);
    if (result.rowCount === 0) {
      return new Response(JSON.stringify({ error: 'Consulta no encontrada' }), {
        status: 404,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    return new Response(JSON.stringify({ ok: true, id }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  } catch (err: any) {
    return new Response(JSON.stringify({ error: err?.message || 'Error al eliminar la consulta' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
};
