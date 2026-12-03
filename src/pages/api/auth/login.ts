import type { APIRoute } from 'astro';
import connectDB, { query } from '@/lib/db';
import User from '@/models/User';
import { comparePassword, generateToken, createAuthCookieHeader } from '@/lib/auth';

export const POST: APIRoute = async ({ request }) => {
  try {
    await connectDB();
    const body = await request.json();
    const { username, password } = body;

    if (!username || !password) {
      return new Response(
        JSON.stringify({ error: 'Usuario y contraseña requeridos' }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      );
    }

    const cleanUsername = String(username).trim().toLowerCase();
    if (cleanUsername.length > 150 || String(password).length > 256) return new Response(JSON.stringify({ error: 'Credenciales inválidas' }), { status: 401, headers: { 'Content-Type': 'application/json' } });
    const limit = await query<{ attempts: number }>(`INSERT INTO login_attempts (username, attempts, window_start) VALUES ($1, 1, now()) ON CONFLICT (username) DO UPDATE SET attempts = CASE WHEN login_attempts.window_start < now() - interval '15 minutes' THEN 1 ELSE login_attempts.attempts + 1 END, window_start = CASE WHEN login_attempts.window_start < now() - interval '15 minutes' THEN now() ELSE login_attempts.window_start END RETURNING attempts`, [cleanUsername]);
    if (limit.rows[0].attempts > 10) return new Response(JSON.stringify({ error: 'Demasiados intentos. Volvé a intentar en 15 minutos.' }), { status: 429, headers: { 'Content-Type': 'application/json', 'Retry-After': '900' } });
    const user = await User.findOne({
      $or: [{ username: cleanUsername }, { email: cleanUsername }],
    });

    if (!user) {
      return new Response(
        JSON.stringify({ error: 'Credenciales inválidas' }),
        { status: 401, headers: { 'Content-Type': 'application/json' } }
      );
    }

    const isMatch = await comparePassword(String(password), user.passwordHash);
    if (!isMatch) {
      return new Response(
        JSON.stringify({ error: 'Credenciales inválidas' }),
        { status: 401, headers: { 'Content-Type': 'application/json' } }
      );
    }

    if (user.active === false) {
      return new Response(
        JSON.stringify({ error: 'Esta cuenta se encuentra desactivada. Por favor, contacte a la administración.' }),
        { status: 403, headers: { 'Content-Type': 'application/json' } }
      );
    }

    // Actualizar fecha de último login
    const userId = user.id || (user as any)._id;
    await User.findByIdAndUpdate(userId, {
      lastLoginAt: new Date(),
    });

    await query('DELETE FROM login_attempts WHERE username = $1', [cleanUsername]);
    const token = generateToken({
      userId: String(userId),
      username: user.username,
      email: user.email,
      role: user.role,
      name: user.name,
    });

    const cookieHeader = createAuthCookieHeader(token);

    return new Response(
      JSON.stringify({
        success: true,
        user: {
          username: user.username,
          email: user.email,
          name: user.name,
          role: user.role,
        },
      }),
      {
        status: 200,
        headers: {
          'Content-Type': 'application/json',
          'Set-Cookie': cookieHeader,
        },
      }
    );
  } catch (err: any) {
    console.error('Login error:', err);
    return new Response(
      JSON.stringify({ error: 'Error interno del servidor al autenticar' }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    );
  }
};
