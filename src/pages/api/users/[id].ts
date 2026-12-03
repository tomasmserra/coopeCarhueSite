import type { APIRoute } from 'astro';
import connectDB from '@/lib/db';
import User from '@/models/User';
import Role from '@/models/Role';
import { verifyAuth, isAdminOrSuperAdmin, isSuperAdmin, hashPassword } from '@/lib/auth';

export const PUT: APIRoute = async ({ request, params }) => {
  const sessionUser = await verifyAuth(request);
  if (!sessionUser) {
    return new Response(JSON.stringify({ error: 'No autorizado' }), {
      status: 401,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  if (!isAdminOrSuperAdmin(sessionUser)) {
    return new Response(
      JSON.stringify({ error: 'Acceso denegado: se requieren permisos administrativos' }),
      { status: 403, headers: { 'Content-Type': 'application/json' } }
    );
  }

  const { id } = params;
  if (!id) {
    return new Response(JSON.stringify({ error: 'ID de usuario no provisto' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  try {
    await connectDB();
    const targetUser = await User.findById(id);
    if (!targetUser) {
      return new Response(JSON.stringify({ error: 'Usuario no encontrado' }), {
        status: 404,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    const body = await request.json();
    const { name, email, role, active, password } = body;
    const isTargetSuperAdmin = targetUser.role === 'superadmin';
    const isCallerSuperAdmin = isSuperAdmin(sessionUser);

    // 1. Un admin estándar no puede editar a un superadmin a menos que sea él mismo
    if (isTargetSuperAdmin && !isCallerSuperAdmin) {
      return new Response(
        JSON.stringify({ error: 'Solo un Super Administrador puede modificar los datos de otro Super Administrador' }),
        { status: 403, headers: { 'Content-Type': 'application/json' } }
      );
    }

    // 2. Un admin estándar no puede promover a nadie a superadmin
    if (role === 'superadmin' && !isCallerSuperAdmin) {
      return new Response(
        JSON.stringify({ error: 'Solo un Super Administrador puede otorgar el rol Super Administrador' }),
        { status: 403, headers: { 'Content-Type': 'application/json' } }
      );
    }

    // 3. No permitir auto-desactivación
    const isSelf = sessionUser.userId === id;
    if (isSelf && active === false) {
      return new Response(
        JSON.stringify({ error: 'No puedes desactivar tu propia cuenta mientras estés en sesión activa' }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      );
    }

    // 4. Si el superadmin intenta degradar su propio rol, verificar que haya otro superadmin
    if (isSelf && isTargetSuperAdmin && role && role !== 'superadmin') {
      const superadminCount = await User.countDocuments({ role: 'superadmin', active: true });
      if (superadminCount <= 1) {
        return new Response(
          JSON.stringify({ error: 'No puedes revocar tu rol de Super Administrador porque eres el único en el sistema' }),
          { status: 400, headers: { 'Content-Type': 'application/json' } }
        );
      }
    }

    const updatePayload: Record<string, any> = {};

    if (name && typeof name === 'string' && name.trim().length > 0) {
      updatePayload.name = name.trim();
    }

    if (email && typeof email === 'string' && email.includes('@')) {
      const cleanEmail = email.trim().toLowerCase();
      // Verificar si el email ya lo usa otro usuario
      const emailUser = await User.findOne({ email: cleanEmail });
      if (emailUser && (emailUser.id || (emailUser as any)._id) !== id) {
        return new Response(
          JSON.stringify({ error: 'El correo electrónico ya está registrado por otro usuario' }),
          { status: 409, headers: { 'Content-Type': 'application/json' } }
        );
      }
      updatePayload.email = cleanEmail;
    }

    if (role && typeof role === 'string') {
      const targetRoleName = role.trim();
      const roleExists = await Role.findOne({ name: targetRoleName });
      if (!roleExists) {
        return new Response(
          JSON.stringify({ error: `El rol "${targetRoleName}" no existe en el sistema` }),
          { status: 400, headers: { 'Content-Type': 'application/json' } }
        );
      }
      updatePayload.role = targetRoleName;
    }

    if (active !== undefined) {
      updatePayload.active = Boolean(active);
    }

    if (password && typeof password === 'string' && password.trim().length > 0) {
      if (password.length < 6) {
        return new Response(
          JSON.stringify({ error: 'La nueva contraseña debe tener al menos 6 caracteres' }),
          { status: 400, headers: { 'Content-Type': 'application/json' } }
        );
      }
      updatePayload.passwordHash = await hashPassword(password);
    }

    const updated = await User.findByIdAndUpdate(id, updatePayload);

    return new Response(
      JSON.stringify({
        id: updated?.id || (updated as any)?._id,
        username: updated?.username,
        email: updated?.email,
        name: updated?.name,
        role: updated?.role,
        active: updated?.active ?? true,
        lastLoginAt: updated?.lastLoginAt,
        updatedAt: updated?.updatedAt,
      }),
      { status: 200, headers: { 'Content-Type': 'application/json' } }
    );
  } catch (err: any) {
    return new Response(JSON.stringify({ error: err.message }), {
      status: 400,
      headers: { 'Content-Type': 'application/json' },
    });
  }
};

export const DELETE: APIRoute = async ({ request, params }) => {
  const sessionUser = await verifyAuth(request);
  if (!sessionUser) {
    return new Response(JSON.stringify({ error: 'No autorizado' }), {
      status: 401,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  if (!isAdminOrSuperAdmin(sessionUser)) {
    return new Response(
      JSON.stringify({ error: 'Acceso denegado: se requieren permisos administrativos' }),
      { status: 403, headers: { 'Content-Type': 'application/json' } }
    );
  }

  const { id } = params;
  if (!id) {
    return new Response(JSON.stringify({ error: 'ID de usuario no provisto' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  try {
    await connectDB();
    const targetUser = await User.findById(id);
    if (!targetUser) {
      return new Response(JSON.stringify({ error: 'Usuario no encontrado' }), {
        status: 404,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    // 1. Prohibir auto-eliminación
    if (sessionUser.userId === id) {
      return new Response(
        JSON.stringify({ error: 'No puedes eliminar tu propia cuenta de usuario' }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      );
    }

    const isTargetSuperAdmin = targetUser.role === 'superadmin';
    const isCallerSuperAdmin = isSuperAdmin(sessionUser);

    // 2. Solo superadmin puede eliminar a otro superadmin
    if (isTargetSuperAdmin && !isCallerSuperAdmin) {
      return new Response(
        JSON.stringify({ error: 'Solo un Super Administrador puede eliminar a otro Super Administrador' }),
        { status: 403, headers: { 'Content-Type': 'application/json' } }
      );
    }

    // 3. Proteger al último superadmin
    if (isTargetSuperAdmin) {
      const superadminCount = await User.countDocuments({ role: 'superadmin' });
      if (superadminCount <= 1) {
        return new Response(
          JSON.stringify({ error: 'No es posible eliminar al único Super Administrador del sistema' }),
          { status: 400, headers: { 'Content-Type': 'application/json' } }
        );
      }
    }

    await User.findByIdAndDelete(id);

    return new Response(
      JSON.stringify({ success: true, message: `Usuario ${targetUser.username} eliminado exitosamente` }),
      { status: 200, headers: { 'Content-Type': 'application/json' } }
    );
  } catch (err: any) {
    return new Response(JSON.stringify({ error: err.message }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
};
