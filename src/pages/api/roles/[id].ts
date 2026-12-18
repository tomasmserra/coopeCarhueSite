import { permisosSecciones } from '@/lib/secciones-permisos';
import type { APIRoute } from 'astro';
import connectDB from '@/lib/db';
import Role from '@/models/Role';
import User from '@/models/User';
import { verifyAuth, isAdminOrSuperAdmin, isSuperAdmin } from '@/lib/auth';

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

export const PUT: APIRoute = async ({ request, params }) => {
  const user = await verifyAuth(request);
  if (!user) {
    return new Response(JSON.stringify({ error: 'No autorizado' }), {
      status: 401,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  if (!isAdminOrSuperAdmin(user)) {
    return new Response(
      JSON.stringify({ error: 'Acceso denegado: se requieren permisos administrativos para modificar roles' }),
      {
        status: 403,
        headers: { 'Content-Type': 'application/json' },
      }
    );
  }

  const { id } = params;
  if (!id) {
    return new Response(JSON.stringify({ error: 'ID de rol no provisto' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  try {
    await connectDB();
    const existing = await Role.findById(id);
    if (!existing) {
      return new Response(JSON.stringify({ error: 'Rol no encontrado' }), {
        status: 404,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    const body = await request.json();
    const { label, description, permissions } = body;

    const updatePayload: Record<string, any> = {};

    if (label && typeof label === 'string' && label.trim().length > 0) {
      updatePayload.label = label.trim();
    }

    if (description !== undefined) {
      updatePayload.description = String(description).trim();
    }

    // Si es superadmin o admin de sistema, protegemos que no se quiten sus permisos vitales
    if (existing.isSystem && existing.name === 'superadmin') {
      // El superadmin siempre mantiene todos los permisos
      updatePayload.permissions = VALID_MODULE_PERMISSIONS;
    } else if (Array.isArray(permissions)) {
      updatePayload.permissions = permissions.filter((p: string) => VALID_MODULE_PERMISSIONS.includes(p));
    }

    const updated = await Role.findByIdAndUpdate(id, updatePayload);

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

export const DELETE: APIRoute = async ({ request, params }) => {
  const user = await verifyAuth(request);
  if (!user) {
    return new Response(JSON.stringify({ error: 'No autorizado' }), {
      status: 401,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  if (!isAdminOrSuperAdmin(user)) {
    return new Response(
      JSON.stringify({ error: 'Acceso denegado: se requieren permisos administrativos para eliminar roles' }),
      {
        status: 403,
        headers: { 'Content-Type': 'application/json' },
      }
    );
  }

  const { id } = params;
  if (!id) {
    return new Response(JSON.stringify({ error: 'ID de rol no provisto' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  try {
    await connectDB();
    const targetRole = await Role.findById(id);
    if (!targetRole) {
      return new Response(JSON.stringify({ error: 'Rol no encontrado' }), {
        status: 404,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    if (targetRole.isSystem) {
      return new Response(
        JSON.stringify({ error: 'No se pueden eliminar los roles protegidos del sistema' }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      );
    }

    // Verificar si hay usuarios asociados a este rol
    const usersWithRole = await User.countDocuments({ role: targetRole.name });
    if (usersWithRole > 0) {
      return new Response(
        JSON.stringify({
          error: `No se puede eliminar el rol "${targetRole.label}" porque tiene ${usersWithRole} usuario(s) asignado(s). Reasigne esos usuarios a otro rol primero.`,
        }),
        { status: 409, headers: { 'Content-Type': 'application/json' } }
      );
    }

    await Role.findByIdAndDelete(id);

    return new Response(
      JSON.stringify({ success: true, message: `Rol "${targetRole.label}" eliminado exitosamente` }),
      { status: 200, headers: { 'Content-Type': 'application/json' } }
    );
  } catch (err: any) {
    return new Response(JSON.stringify({ error: err.message }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
};
