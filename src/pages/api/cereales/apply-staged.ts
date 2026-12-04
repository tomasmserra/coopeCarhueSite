import type { APIRoute } from 'astro';
import { verifyAuth } from '@/lib/auth';
import { applyStagedQuotes } from '@/lib/cereales/sync-service';

export const POST: APIRoute = async ({ request }) => {
  const user = await verifyAuth(request);
  if (!user) {
    return new Response(JSON.stringify({ error: 'No autorizado' }), {
      status: 401,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  try {
    const res = await applyStagedQuotes();
    return new Response(JSON.stringify({ success: true, ...res }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  } catch (err: any) {
    return new Response(JSON.stringify({ error: err.message || 'No se pudo aplicar la propuesta.' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json' },
    });
  }
};
