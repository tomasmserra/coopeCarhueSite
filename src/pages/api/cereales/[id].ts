import type { APIRoute } from 'astro';
import connectDB from '@/lib/db';
import Cereal from '@/models/Cereal';
import { verifyAuth } from '@/lib/auth';
import { ALL_MANAGED_SOURCES } from '@/lib/cereales/sync-service';

const isManagedSource = (src?: string) => Boolean(src && (ALL_MANAGED_SOURCES as readonly string[]).includes(src));

export const PUT: APIRoute = async ({ params, request }) => {
  const user = await verifyAuth(request);
  if (!user) {
    return new Response(JSON.stringify({ error: 'No autorizado' }), {
      status: 401,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  try {
    await connectDB();
    const id = params.id;
    if (!id) return new Response("Identificador requerido", { status: 400 });
    const body = await request.json();
    const current = await Cereal.findById(id);
    if (isManagedSource(current?.source) || isManagedSource(body.source)) return new Response(JSON.stringify({ error: 'Los precios de fuentes oficiales se actualizan mediante sincronización.' }), { status: 403 });

    const updated = await Cereal.findByIdAndUpdate(id, { ...body, isAutomated: false }, {
      new: true,
      runValidators: true,
    });

    if (!updated) {
      return new Response(JSON.stringify({ error: 'Grano no encontrado' }), {
        status: 404,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    return new Response(JSON.stringify(updated), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  } catch (err: any) {
    return new Response(JSON.stringify({ error: err.message }), {
      status: 400,
      headers: { 'Content-Type': 'application/json' },
    });
  }
};

export const DELETE: APIRoute = async ({ params, request }) => {
  const user = await verifyAuth(request);
  if (!user) {
    return new Response(JSON.stringify({ error: 'No autorizado' }), {
      status: 401,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  try {
    await connectDB();
    const id = params.id;
    if (!id) return new Response("Identificador requerido", { status: 400 });
    const current = await Cereal.findById(id);
    if (isManagedSource(current?.source)) return new Response(JSON.stringify({ error: 'Los precios de fuentes oficiales se actualizan mediante sincronización.' }), { status: 403 });
    const deleted = await Cereal.findByIdAndDelete(id);

    if (!deleted) {
      return new Response(JSON.stringify({ error: 'Grano no encontrado' }), {
        status: 404,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    return new Response(JSON.stringify({ success: true, message: 'Grano eliminado' }), {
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
