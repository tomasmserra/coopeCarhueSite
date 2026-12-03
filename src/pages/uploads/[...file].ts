import type { APIRoute } from 'astro';
import fs from 'node:fs';
import path from 'node:path';
import { getSafeUploadPath } from '@/lib/storage';

const MIME_MAP: Record<string, string> = {
  '.pdf': 'application/pdf',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.avif': 'image/avif',
  '.svg': 'image/svg+xml',
  '.gif': 'image/gif',
  '.txt': 'text/plain; charset=utf-8',
  '.csv': 'text/csv; charset=utf-8',
  '.doc': 'application/msword',
  '.docx': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  '.xls': 'application/vnd.ms-excel',
  '.xlsx': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
};

export const GET: APIRoute = async ({ params }) => {
  const filePathParam = params.file;
  if (!filePathParam) {
    return new Response('Not Found', { status: 404 });
  }

  const safePath = getSafeUploadPath(filePathParam);
  if (!safePath) {
    return new Response('Archivo no encontrado o acceso inválido', { status: 404 });
  }

  try {
    const ext = path.extname(safePath).toLowerCase();
    const contentType = MIME_MAP[ext] || 'application/octet-stream';
    const fileBuffer = await fs.promises.readFile(safePath);

    return new Response(fileBuffer, {
      status: 200,
      headers: {
        'Content-Type': contentType,
        'Cache-Control': 'public, max-age=86400, stale-while-revalidate=604800',
        'Content-Disposition': `${['.png', '.jpg', '.jpeg', '.gif', '.webp'].includes(ext) ? 'inline' : 'attachment'}; filename="${path.basename(safePath)}"`,
        'X-Content-Type-Options': 'nosniff',
        'Content-Security-Policy': "default-src 'none'; sandbox",
      },
    });
  } catch (err) {
    console.error('Error serving upload:', err);
    return new Response('Error al leer el archivo', { status: 500 });
  }
};
