import type { APIRoute } from 'astro';
import connectDB from '@/lib/db';
import Cereal from '@/models/Cereal';
import { verifyAuth } from '@/lib/auth';
import { ALL_MANAGED_SOURCES } from '@/lib/cereales/sync-service';

const isManagedSource = (src?: string) => Boolean(src && (ALL_MANAGED_SOURCES as readonly string[]).includes(src));

export const GET: APIRoute = async () => {
  try {
    await connectDB();
    const cereales = await Cereal.find({ active: true, isAutomated: false }).sort({ crop: 1, condition: 1 });
    return new Response(JSON.stringify(cereales), {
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
    return new Response(
      JSON.stringify({ error: 'No autorizado' }),
      { status: 401, headers: { 'Content-Type': 'application/json' } }
    );
  }

  try {
    await connectDB();
    const data = await request.json();
    if ((Array.isArray(data) ? data : [data]).some(item => isManagedSource(item?.source))) return new Response(JSON.stringify({ error: 'La fuente está reservada a la sincronización oficial.' }), { status: 403 });

    // Check if bulk update array is sent
    if (Array.isArray(data)) {
      const updated = [];
      for (const item of data) {
        if (item._id) {
          const current = await Cereal.findById(item._id);
          if (isManagedSource(current?.source)) return new Response(JSON.stringify({ error: 'Los precios de fuentes oficiales se actualizan mediante sincronización.' }), { status: 403 });
          const res = await Cereal.findByIdAndUpdate(item._id, { ...item, isAutomated: false }, { new: true });
          if (res) updated.push(res);
        } else {
          const res = await Cereal.create({ ...item, isAutomated: false });
          updated.push(res);
        }
      }
      return new Response(JSON.stringify(updated), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    const cereal = await Cereal.create({ ...data, isAutomated: false });
    return new Response(JSON.stringify(cereal), {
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
