import type { APIRoute } from 'astro';
import connectDB from '@/lib/db';
import Seccion from '@/models/Seccion';
import { getSeccionData } from '@/lib/data';
import { verifyAuth } from '@/lib/auth';

export const GET: APIRoute = async ({ params }) => {
  try {
    const slug = params.slug;
    if (!slug) {
      return new Response(JSON.stringify({ error: 'Slug no especificado' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    const seccion = await getSeccionData(slug);
    return new Response(JSON.stringify(seccion), {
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
    const slug = params.slug;
    if (!slug) {
      return new Response(JSON.stringify({ error: 'Slug no especificado' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    const body = await request.json();

    // Buscar si ya existe la sección en PostgreSQL
    const existing = await Seccion.findOne({ slug });

    let result;
    if (existing) {
      const id = existing.id || existing._id;
      if (!id) throw new Error("La sección no tiene identificador");
      result = await Seccion.findByIdAndUpdate(id, {
        ...body,
        slug,
        updatedAt: new Date(),
      });
    } else {
      result = await Seccion.create({
        ...body,
        slug,
        active: body.active !== undefined ? body.active : true,
      });
    }

    return new Response(JSON.stringify(result), {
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
