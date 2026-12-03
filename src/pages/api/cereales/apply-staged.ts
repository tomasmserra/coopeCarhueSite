import type { APIRoute } from 'astro';
export const POST: APIRoute = async () => new Response(JSON.stringify({ error: 'La publicación automática está deshabilitada hasta validar una fuente de cotizaciones.' }), { status: 503, headers: { 'Content-Type': 'application/json' } });
