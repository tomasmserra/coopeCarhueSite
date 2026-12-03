import type { APIRoute } from 'astro';
import connectDB from '@/lib/db';
import User from '@/models/User';
import Role from '@/models/Role';
import { verifyAuth, isAdminOrSuperAdmin, isSuperAdmin, hashPassword } from '@/lib/auth';

export const GET: APIRoute = async ({ request }) => {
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

  try {
    await connectDB();
    const users = await User.find().sort({ createdAt: -1 });

    // Devolver usuarios sin el hash de contraseña
    const safeUsers = users.map((u: any) => ({
      id: u.id || u._id,
      username: u.username,
      email: u.email,
      name: u.name,
      role: u.role,
      active: u.active ?? true,
      lastLoginAt: u.lastLoginAt,
      createdAt: u.createdAt,
      updatedAt: u.updatedAt,
    }));

    return new Response(JSON.stringify(safeUsers), {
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
  const sessionUser = await verifyAuth(request);
  if (!sessionUser) {
    return new Response(JSON.stringify({ error: 'No autorizado' }), {
      status: 401,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  if (!isAdminOrSuperAdmin(sessionUser)) {
    return new Response(
      JSON.stringify({ error: 'Acceso denegado: se requieren permisos administrativos para crear usuarios' }),
      { status: 403, headers: { 'Content-Type': 'application/json' } }
    );
  }

  try {
    await connectDB();
    const body = await request.json();
    const { username, email, password, name, role, active } = body;

    // 1. Validaciones básicas
    if (!username || typeof username !== 'string' || username.trim().length < 3) {
      return new Response(
        JSON.stringify({ error: 'El nombre de usuario debe tener al menos 3 caracteres' }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      );
    }

    if (!email || typeof email !== 'string' || !email.includes('@')) {
      return new Response(
        JSON.stringify({ error: 'Debe ingresar una dirección de correo electrónico válida' }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      );
    }

    if (!password || typeof password !== 'string' || password.length < 6) {
      return new Response(
        JSON.stringify({ error: 'La contraseña debe tener al menos 6 caracteres' }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      );
    }

    if (!name || typeof name !== 'string' || name.trim().length === 0) {
      return new Response(
        JSON.stringify({ error: 'El nombre completo del usuario es requerido' }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      );
    }

    const cleanUsername = username
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9._-]/g, '');
    const cleanEmail = email.trim().toLowerCase();
    const targetRole = (role || 'editor').trim();

    // 2. Control jerárquico de roles: solo superadmin puede crear otro superadmin
    if (targetRole === 'superadmin' && !isSuperAdmin(sessionUser)) {
      return new Response(
        JSON.stringify({ error: 'Solo un Super Administrador puede crear usuarios con rol Super Administrador' }),
        { status: 403, headers: { 'Content-Type': 'application/json' } }
      );
    }

    // 3. Verificar que el rol exista
    const roleExists = await Role.findOne({ name: targetRole });
    if (!roleExists) {
      return new Response(
        JSON.stringify({ error: `El rol seleccionado "${targetRole}" no existe en el sistema` }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      );
    }

    // 4. Verificar unicidad de username y email
    const existingUser = await User.findOne({
      $or: [{ username: cleanUsername }, { email: cleanEmail }],
    });

    if (existingUser) {
      const field = existingUser.username === cleanUsername ? 'nombre de usuario' : 'correo electrónico';
      return new Response(
        JSON.stringify({ error: `Ya existe un usuario registrado con ese ${field}` }),
        { status: 409, headers: { 'Content-Type': 'application/json' } }
      );
    }

    // 5. Crear usuario
    const passwordHash = await hashPassword(password);
    const newUser = await User.create({
      username: cleanUsername,
      email: cleanEmail,
      passwordHash,
      name: name.trim(),
      role: targetRole,
      active: active !== false,
    });

    return new Response(
      JSON.stringify({
        id: newUser.id || (newUser as any)._id,
        username: newUser.username,
        email: newUser.email,
        name: newUser.name,
        role: newUser.role,
        active: newUser.active ?? true,
        createdAt: newUser.createdAt,
      }),
      {
        status: 201,
        headers: { 'Content-Type': 'application/json' },
      }
    );
  } catch (err: any) {
    return new Response(JSON.stringify({ error: err.message }), {
      status: 400,
      headers: { 'Content-Type': 'application/json' },
    });
  }
};
