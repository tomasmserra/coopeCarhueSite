import { defineMiddleware } from 'astro/middleware';
import { verifyAuth, isAdminOrSuperAdmin } from '@/lib/auth';
import Role from '@/models/Role';
import { puedeEditarCatalogo, puedeEditarSeccion, SECCIONES_EDITABLES } from '@/lib/secciones-permisos';

const writeMethods = new Set(['POST', 'PUT', 'PATCH', 'DELETE']);
const modules = new Set(['cereales', 'remates', 'insumos', 'noticias', 'secciones', 'usuarios', 'roles']);

export const onRequest = defineMiddleware(async (context, next) => {
  const { request, url } = context;
  const pathname = url.pathname;
  if ((request.method === 'GET' || request.method === 'HEAD') && (pathname === '/admin' || pathname.startsWith('/admin/'))) {
    return context.redirect(`/backoffice${pathname.slice('/admin'.length)}${url.search}`, 308);
  }
  if (writeMethods.has(request.method)) {
    const origin = request.headers.get('origin');
    const allowed = new Set([
      'https://cooperativacarhue.com.ar',
      'https://www.cooperativacarhue.com.ar',
      ...(process.env.NODE_ENV === 'production' ? [] : [url.origin]),
      ...(process.env.PUBLIC_ORIGIN ? [process.env.PUBLIC_ORIGIN] : []),
    ]);
    if (!origin || !allowed.has(origin)) {
      return pathname.startsWith('/api/')
        ? Response.json({ error: 'Origen no autorizado' }, { status: 403 })
        : new Response('Origen no autorizado', { status: 403 });
    }
  }
  const sectionWrite = pathname.match(/^\/api\/secciones\/([^/]+)(?:\/(?:imagen|bloques))?$/);
  const insumosContenido = pathname === '/api/insumos/contenido' || pathname.startsWith('/api/insumos/contenido/');
  const catalogWrite = writeMethods.has(request.method) && !insumosContenido && /^\/api\/insumos(?:\/|$)/.test(pathname);
  const sectionArea = pathname === '/backoffice/secciones' || pathname === '/backoffice/insumos';
  if (sectionArea || catalogWrite || insumosContenido || (sectionWrite && (writeMethods.has(request.method) || pathname.endsWith("/bloques")))) {
    const user = await verifyAuth(request);
    if (!user) return sectionArea ? context.redirect('/backoffice/login') : new Response('No autorizado', { status: 401 });
    if (isAdminOrSuperAdmin(user)) return next();
    try {
      const role = await Role.findOne({ name: user.role });
      const permissions = Array.isArray(role?.permissions) ? role.permissions : [];
      const allowed = catalogWrite ? puedeEditarCatalogo(permissions) : sectionArea
        ? puedeEditarCatalogo(permissions) || SECCIONES_EDITABLES.some(s => puedeEditarSeccion(permissions, s.slug))
        : puedeEditarSeccion(permissions, insumosContenido ? 'insumos' : sectionWrite![1]);
      return allowed ? next() : new Response('Acceso denegado', { status: 403 });
    } catch { return new Response('No se pudieron verificar los permisos', { status: 503 }); }
  }
  const isAdminPage = pathname.startsWith('/backoffice') && pathname !== '/backoffice/login';
  const apiMatch = pathname.match(/^\/api\/(cereales|remates|insumos|noticias|secciones|usuarios|roles|upload)(?:\/|$)/);
  const sensitiveGet = pathname.startsWith('/api/insumos/contenido') || pathname === '/api/cereales/config' || pathname.startsWith('/api/usuarios') || pathname.startsWith('/api/users') || pathname.startsWith('/api/roles') || pathname.startsWith('/api/consultas');
  const mustAuth = isAdminPage || (apiMatch && writeMethods.has(request.method)) || sensitiveGet || (pathname.startsWith('/api/users') && writeMethods.has(request.method));
  if (!mustAuth) return next();
  const user = await verifyAuth(request);
  if (!user) return isAdminPage ? context.redirect('/backoffice/login') : new Response('No autorizado', { status: 401 });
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
