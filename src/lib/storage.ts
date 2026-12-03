import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

// Uploads directory path at the project root with resilient fallback
function resolveUploadsDir(): string {
  if (process.env.UPLOADS_DIR) {
    return path.resolve(process.env.UPLOADS_DIR);
  }
  const defaultPath = path.resolve(process.cwd(), 'uploads');
  if (fs.existsSync(defaultPath)) return defaultPath;
  const parentPath = path.resolve(process.cwd(), '../../uploads');
  if (fs.existsSync(parentPath)) return parentPath;
  return defaultPath;
}

export const UPLOADS_DIR = resolveUploadsDir();

// Ensure directory exists
if (!fs.existsSync(UPLOADS_DIR)) {
  fs.mkdirSync(UPLOADS_DIR, { recursive: true });
}

/**
 * Sanitize filename to prevent directory traversal and illegal characters
 */
export function sanitizeFilename(filename: string): string {
  const ext = path.extname(filename).toLowerCase();
  const basename = path.basename(filename, ext);
  const cleanBasename = basename.replace(/[^a-zA-Z0-9_-]/g, '_').substring(0, 50);
  const randomSuffix = crypto.randomBytes(4).toString('hex');
  return `${cleanBasename}_${Date.now()}_${randomSuffix}${ext}`;
}

/**
 * Save an uploaded File/Blob to the local /uploads directory
 */
export async function saveUploadedFile(
  file: File | Blob,
  originalFilename: string = 'archivo'
): Promise<{ filename: string; url: string; size: number; mimeType: string }> {
  const extension = path.extname(originalFilename).toLowerCase();
  const allowed: Record<string, string[]> = { '.jpg': ['image/jpeg'], '.jpeg': ['image/jpeg'], '.png': ['image/png'], '.webp': ['image/webp'], '.gif': ['image/gif'], '.pdf': ['application/pdf'] };
  if (!allowed[extension]?.includes(file.type) || file.size < 1 || file.size > 5 * 1024 * 1024) throw new Error('Archivo no permitido o mayor a 5 MB');
  const safeName = sanitizeFilename(originalFilename);
  const destPath = path.join(UPLOADS_DIR, safeName);

  const arrayBuffer = await file.arrayBuffer();
  const buffer = Buffer.from(arrayBuffer);

  const signatures: Record<string, boolean> = {
    '.jpg': buffer.subarray(0, 3).equals(Buffer.from([0xff, 0xd8, 0xff])),
    '.jpeg': buffer.subarray(0, 3).equals(Buffer.from([0xff, 0xd8, 0xff])),
    '.png': buffer.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10])),
    '.gif': ['GIF87a', 'GIF89a'].includes(buffer.subarray(0, 6).toString('ascii')),
    '.webp': buffer.subarray(0, 4).toString('ascii') === 'RIFF' && buffer.subarray(8, 12).toString('ascii') === 'WEBP',
    '.pdf': buffer.subarray(0, 5).toString('ascii') === '%PDF-',
  };
  if (!signatures[extension]) throw new Error('El contenido no corresponde al tipo de archivo indicado');
  await fs.promises.writeFile(destPath, buffer, { flag: 'wx' });

  return {
    filename: safeName,
    url: `/api/uploads/${safeName}`,
    size: buffer.length,
    mimeType: file.type || 'application/octet-stream',
  };
}

/**
 * Resolve and validate an uploaded file path, preventing directory traversal
 */
export function getSafeUploadPath(requestedFilename: string): string | null {
  // Disallow null bytes and any path traversal
  if (requestedFilename.includes('\0') || requestedFilename.includes('..')) {
    return null;
  }

  let decoded = requestedFilename;
  try {
    decoded = decodeURIComponent(requestedFilename);
  } catch {}

  const cleanFilename = path.basename(decoded);
  const resolved = path.resolve(UPLOADS_DIR, cleanFilename);

  if (!resolved.startsWith(UPLOADS_DIR)) {
    return null;
  }

  if (fs.existsSync(resolved) && fs.statSync(resolved).isFile()) {
    return resolved;
  }

  return null;
}

/**
 * Delete an uploaded file
 */
export async function deleteUploadedFile(filename: string): Promise<boolean> {
  const safePath = getSafeUploadPath(filename);
  if (!safePath) return false;

  try {
    await fs.promises.unlink(safePath);
    return true;
  } catch (err) {
    console.error('Error deleting file:', err);
    return false;
  }
}
