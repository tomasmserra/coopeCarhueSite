import type { APIRoute } from 'astro';
import connectDB from '@/lib/db';
import Seccion from '@/models/Seccion';
import { getAllSeccionesData } from '@/lib/data';
import { verifyAuth } from '@/lib/auth';

export const GET: APIRoute = async () => {
  try {
    const secciones = await getAllSeccionesData();
    return new Response(JSON.stringify(secciones), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  } catch (err: any) {
    return new Response(JSON.stringify({ error: err.message }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
};

export const POST: APIRoute = async ({ request }) => {
  const user = await verifyAuth(request);
  if (!user) {
    return new Response(JSON.stringify({ error: 'No autorizado' }), {
      status: 401,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  try {
    await connectDB();
    const data = await request.json();
    const seccion = await Seccion.create(data);

    return new Response(JSON.stringify(seccion), {
      status: 201,
      headers: { 'Content-Type': 'application/json' },
    });
  } catch (err: any) {
    return new Response(JSON.stringify({ error: err.message }), {
      status: 400,
      headers: { 'Content-Type': 'application/json' },
    });
  }
};
