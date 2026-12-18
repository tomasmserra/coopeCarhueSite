import { validarArticulo } from '@/lib/articulo';
import type { APIRoute } from 'astro';
import connectDB from '@/lib/db';
import Noticia from '@/models/Noticia';
import { verifyAuth } from '@/lib/auth';

export const GET: APIRoute = async ({ params }) => {
  try {
    await connectDB();
    const id = params.id;
    if (!id) return new Response("Identificador requerido", { status: 400 });
    if (!id) {
      return new Response(JSON.stringify({ error: 'ID o slug requerido' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    // Support lookup by UUID/ID or by slug
    let noticia = await Noticia.findById(id);
    if (!noticia) {
      noticia = await Noticia.findOne({ slug: id });
    }

    if (!noticia) {
      return new Response(JSON.stringify({ error: 'Noticia no encontrada' }), {
        status: 404,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    return new Response(JSON.stringify(noticia), {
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
    const id = params.id;
    if (!id) return new Response("Identificador requerido", { status: 400 });
    const body = await request.json();
    if (body.content !== undefined) validarArticulo(body.content);

    const updated = await Noticia.findByIdAndUpdate(id, body, {
      new: true,
      runValidators: true,
    });

    if (!updated) {
      return new Response(JSON.stringify({ error: 'Noticia no encontrada' }), {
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
    const deleted = await Noticia.findByIdAndDelete(id);

    if (!deleted) {
      return new Response(JSON.stringify({ error: 'Noticia no encontrada' }), {
        status: 404,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    return new Response(JSON.stringify({ success: true, message: 'Noticia eliminada' }), {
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
