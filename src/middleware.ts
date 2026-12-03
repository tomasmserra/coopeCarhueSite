import { defineMiddleware } from 'astro/middleware';
import { verifyAuth, isAdminOrSuperAdmin } from '@/lib/auth';
import Role from '@/models/Role';

const writeMethods = new Set(['POST', 'PUT', 'PATCH', 'DELETE']);
const modules = new Set(['cereales', 'remates', 'insumos', 'noticias', 'secciones', 'usuarios', 'roles']);

export const onRequest = defineMiddleware(async (context, next) => {
  const { request, url } = context;
  const pathname = url.pathname;
  if (writeMethods.has(request.method)) {
    const origin = request.headers.get('origin');
    const allowed = new Set([url.origin, ...(process.env.PUBLIC_ORIGIN ? [process.env.PUBLIC_ORIGIN] : [])]);
    if (!origin || !allowed.has(origin)) return new Response('Origen no autorizado', { status: 403 });
  }
  const isAdminPage = pathname.startsWith('/admin') && pathname !== '/admin/login';
  const apiMatch = pathname.match(/^\/api\/(cereales|remates|insumos|noticias|secciones|usuarios|roles|upload)(?:\/|$)/);
  const sensitiveGet = pathname === '/api/cereales/config' || pathname.startsWith('/api/usuarios') || pathname.startsWith('/api/users') || pathname.startsWith('/api/roles') || pathname.startsWith('/api/consultas');
  const mustAuth = isAdminPage || (apiMatch && writeMethods.has(request.method)) || sensitiveGet || (pathname.startsWith('/api/users') && writeMethods.has(request.method));
  if (!mustAuth) return next();
  const user = await verifyAuth(request);
  if (!user) return isAdminPage ? context.redirect('/admin/login') : new Response('No autorizado', { status: 401 });
  const segment = isAdminPage ? pathname.split('/')[2] : apiMatch?.[1];
  const adminOnly = segment === 'usuarios' || segment === 'roles' || segment === 'consultas' || pathname.startsWith('/api/users') || pathname.startsWith('/api/consultas') || segment === 'upload';
  if (adminOnly && !isAdminOrSuperAdmin(user)) return new Response('Acceso denegado', { status: 403 });
  if (segment && modules.has(segment) && !isAdminOrSuperAdmin(user)) {
    try {
      const role = await Role.findOne({ name: user.role });
      if (!role || !Array.isArray(role.permissions) || !role.permissions.includes(segment)) return new Response('Acceso denegado', { status: 403 });
    } catch { return new Response('No se pudieron verificar los permisos', { status: 503 }); }
  }
  return next();
});
