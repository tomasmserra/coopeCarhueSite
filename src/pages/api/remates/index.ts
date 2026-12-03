import type { APIRoute } from 'astro';
import connectDB from '@/lib/db';
import Remate from '@/models/Remate';
import { verifyAuth } from '@/lib/auth';

export const GET: APIRoute = async ({ url }) => {
  try {
    await connectDB();
    const status = url.searchParams.get('status');
    const filter: Record<string, any> = { active: true };

    if (status && status !== 'all') {
      filter.status = status;
    }

    const remates = await Remate.find(filter).sort({ date: status === 'finalizado' ? -1 : 1 });
    return new Response(JSON.stringify(remates), {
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
    const remate = await Remate.create(data);

    return new Response(JSON.stringify(remate), {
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
