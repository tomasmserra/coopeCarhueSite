import type { APIRoute } from 'astro';
import { verifyAuth, createClearAuthCookieHeader } from '@/lib/auth';
import connectDB from '@/lib/db';
import User from '@/models/User';
import Role from '@/models/Role';

export const GET: APIRoute = async ({ request }) => {
  const sessionUser = await verifyAuth(request);

  if (!sessionUser) {
    return new Response(
      JSON.stringify({ error: 'No autenticado', authenticated: false }),
      {
        status: 401,
        headers: { 'Content-Type': 'application/json' },
      }
    );
  }

  try {
    await connectDB();
    const dbUser = await User.findById(sessionUser.userId);
    if (!dbUser || dbUser.active === false) {
      return new Response(
        JSON.stringify({ error: 'Usuario inexistente o inactivo', authenticated: false }),
        {
          status: 401,
          headers: {
            'Content-Type': 'application/json',
            'Set-Cookie': createClearAuthCookieHeader(),
          },
        }
      );
    }

    const roleData = await Role.findOne({ name: dbUser.role });
    const permissions = roleData?.permissions || [];

    return new Response(
      JSON.stringify({
        authenticated: true,
        user: {
          id: dbUser.id || (dbUser as any)._id,
          username: dbUser.username,
          email: dbUser.email,
          name: dbUser.name,
          role: dbUser.role,
          roleLabel: roleData?.label || dbUser.role,
          permissions,
        },
      }),
      {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      }
    );
  } catch (err: any) {
    return new Response(
      JSON.stringify({ authenticated: false, error: "No se pudo verificar la sesión" }),
      {
        status: 503,
        headers: { 'Content-Type': 'application/json' },
      }
    );
  }
};
