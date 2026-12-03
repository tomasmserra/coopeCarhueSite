import type { APIRoute } from 'astro';
import connectDB from '@/lib/db';
import Insumo from '@/models/Insumo';
import { verifyAuth } from '@/lib/auth';

export const GET: APIRoute = async ({ url }) => {
  try {
    await connectDB();
    const category = url.searchParams.get('category');
    const filter: Record<string, any> = { active: true };

    if (category && category !== 'Todas') {
      filter.category = category;
    }

    const insumos = await Insumo.find(filter).sort({ featured: -1, title: 1 });
    return new Response(JSON.stringify(insumos), {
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
    const insumo = await Insumo.create(data);

    return new Response(JSON.stringify(insumo), {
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
