import type { APIRoute } from 'astro';
import { verifyAuth } from '@/lib/auth';
import { saveUploadedFile } from '@/lib/storage';

export const POST: APIRoute = async ({ request }) => {
  if (!await verifyAuth(request)) return Response.json({ error: 'No autorizado' }, { status: 401 });
  try {
    const file = (await request.formData()).get('file');
    if (!(file instanceof File) || !['image/jpeg', 'image/png', 'image/webp', 'image/gif'].includes(file.type)) return Response.json({ error: 'Elegí una imagen JPG, PNG, WebP o GIF.' }, { status: 400 });
    return Response.json({ file: await saveUploadedFile(file, file.name) }, { status: 201 });
  } catch { return Response.json({ error: 'No se pudo subir la imagen. Verificá el formato y el tamaño (máximo 5 MB).' }, { status: 400 }); }
};
