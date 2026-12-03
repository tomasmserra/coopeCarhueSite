import type { APIRoute } from 'astro';

// No se publica ninguna fuente hasta contar con una integración verificada.
export const POST: APIRoute = async () => new Response(
  JSON.stringify({ success: false, error: 'Sincronización deshabilitada: falta una fuente de cotizaciones verificada. Cargue los valores manualmente.' }),
  { status: 503, headers: { 'Content-Type': 'application/json' } }
);
