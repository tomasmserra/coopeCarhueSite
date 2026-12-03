import type { APIRoute } from 'astro';

export const ALL: APIRoute = async ({ request, cookies, redirect }) => {
  const url = new URL(request.url);
  const themeParam = url.searchParams.get('theme') || 'auto';
  const referer = request.headers.get('referer') || '/';
  const targetRedirect = url.searchParams.get('redirect') || referer;

  const validThemes = ['light', 'dark', 'auto'];
  const theme = validThemes.includes(themeParam) ? themeParam : 'auto';

  if (theme === 'auto') {
    cookies.delete('coop_theme', { path: '/' });
  } else {
    cookies.set('coop_theme', theme, {
      path: '/',
      maxAge: 60 * 60 * 24 * 365, // 1 año de persistencia
      sameSite: 'lax',
    });
  }

  // Redirección 302 hacia la página desde la cual se invocó el cambio
  return redirect(targetRedirect, 302);
};
