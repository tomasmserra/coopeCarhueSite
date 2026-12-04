import type { APIRoute } from 'astro';
import { verifyAuth } from '@/lib/auth';
import { executePizarraSync } from '@/lib/cereales/sync-service';

export const POST: APIRoute = async ({ request }) => {
  const user = await verifyAuth(request);
  if (!user) {
    return new Response(JSON.stringify({ error: 'No autorizado' }), {
      status: 401,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  const result = await executePizarraSync('manual');
  return new Response(JSON.stringify(result), {
    status: result.success ? 200 : 502,
    headers: { 'Content-Type': 'application/json' },
  });
};
