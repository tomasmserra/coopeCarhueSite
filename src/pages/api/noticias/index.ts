import { validarArticulo } from '@/lib/articulo';
import type { APIRoute } from 'astro';
import connectDB from '@/lib/db';
import Noticia from '@/models/Noticia';
import { verifyAuth } from '@/lib/auth';

function slugify(text: string): string {
  return text
    .toString()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim()
    .replace(/\s+/g, '-')
    .replace(/[^\w-]+/g, '')
    .replace(/--+/g, '-');
}

export const GET: APIRoute = async ({ url }) => {
  try {
    await connectDB();
    const category = url.searchParams.get('category');
    const featured = url.searchParams.get('featured');
    const limit = parseInt(url.searchParams.get('limit') || '50', 10);

    const filter: Record<string, any> = { active: true };
    if (category && category !== 'Todas') {
      filter.category = category;
    }
    if (featured === 'true') {
      filter.featured = true;
    }

    const noticias = await Noticia.find(filter)
      .sort({ publishedAt: -1 })
      .limit(limit);

    return new Response(JSON.stringify(noticias), {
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
    validarArticulo(data.content);

    if (!data.slug && data.title) {
      data.slug = slugify(data.title) + '-' + Date.now().toString().slice(-4);
    }

    const noticia = await Noticia.create(data);

    return new Response(JSON.stringify(noticia), {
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
