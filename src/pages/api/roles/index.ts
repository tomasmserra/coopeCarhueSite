import { permisosSecciones } from '@/lib/secciones-permisos';
import type { APIRoute } from 'astro';
import connectDB from '@/lib/db';
import Role from '@/models/Role';
import { verifyAuth, isAdminOrSuperAdmin } from '@/lib/auth';

const VALID_MODULE_PERMISSIONS = [
  'cereales',
  'remates',
  'insumos',
  'noticias',
  'secciones',
  'usuarios',
  'roles',
  ...permisosSecciones,
];

export const GET: APIRoute = async ({ request }) => {
  const user = await verifyAuth(request);
  if (!user) {
    return new Response(JSON.stringify({ error: 'No autorizado' }), {
      status: 401,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  try {
    await connectDB();
    const roles = await Role.find().sort({ isSystem: -1, label: 1 });
    return new Response(JSON.stringify(roles), {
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

  if (!isAdminOrSuperAdmin(user)) {
    return new Response(
      JSON.stringify({ error: 'Acceso denegado: se requieren permisos administrativos para crear roles' }),
      {
        status: 403,
        headers: { 'Content-Type': 'application/json' },
      }
    );
  }

  try {
    await connectDB();
    const body = await request.json();
    const { name, label, description, permissions } = body;

    if (!name || typeof name !== 'string' || name.trim().length < 3) {
      return new Response(
        JSON.stringify({ error: 'El identificador técnico del rol debe tener al menos 3 caracteres' }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      );
    }

    if (!label || typeof label !== 'string' || label.trim().length === 0) {
      return new Response(
        JSON.stringify({ error: 'El nombre visible del rol es requerido' }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      );
    }

    // Normalizar slug (solo letras minúsculas, números y guiones bajos)
    const cleanName = name
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9_]/g, '_')
      .replace(/_+/g, '_');

    // Verificar si ya existe
    const existing = await Role.findOne({ name: cleanName });
    if (existing) {
      return new Response(
        JSON.stringify({ error: `Ya existe un rol con el identificador "${cleanName}"` }),
        { status: 409, headers: { 'Content-Type': 'application/json' } }
      );
    }

    // Filtrar permisos válidos
    const validPermissions = Array.isArray(permissions)
      ? permissions.filter((p: string) => VALID_MODULE_PERMISSIONS.includes(p))
      : [];

    const newRole = await Role.create({
      name: cleanName,
      label: label.trim(),
      description: description ? description.trim() : '',
      permissions: validPermissions,
      isSystem: false,
    });

    return new Response(JSON.stringify(newRole), {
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
