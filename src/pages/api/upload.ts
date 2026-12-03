import type { APIRoute } from 'astro';
import { verifyAuth } from '@/lib/auth';
import { saveUploadedFile } from '@/lib/storage';

export const POST: APIRoute = async ({ request }) => {
  const user = await verifyAuth(request);
  if (!user) {
    return new Response(
      JSON.stringify({ error: 'No autorizado. Debe iniciar sesión.' }),
      { status: 401, headers: { 'Content-Type': 'application/json' } }
    );
  }

  try {
    const formData = await request.formData();
    const file = formData.get('file') as File | null;

    if (!file || typeof file === 'string') {
      return new Response(
        JSON.stringify({ error: 'No se envió ningún archivo válido' }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      );
    }

    const saved = await saveUploadedFile(file, file.name);

    return new Response(
      JSON.stringify({
        success: true,
        file: saved,
      }),
      { status: 201, headers: { 'Content-Type': 'application/json' } }
    );
  } catch (err: any) {
    console.error('File upload error:', err);
    return new Response(
      JSON.stringify({ error: 'Error procesando la subida del archivo' }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    );
  }
};
