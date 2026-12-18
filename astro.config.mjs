import { defineConfig } from 'astro/config';
import node from '@astrojs/node';
import react from '@astrojs/react';
import tailwind from '@astrojs/tailwind';
import sitemap from '@astrojs/sitemap';

// https://astro.build/config
export default defineConfig({
  site: 'https://www.cooperativacarhue.com.ar',
  output: 'server',
  security: {
    // Origin validation for all write methods is enforced in src/middleware.ts.
    checkOrigin: false,
  },
  adapter: node({
    mode: 'standalone',
  }),
  redirects: {
    // Redirecciones permanentes (301) para preservar SEO de Joomla
    '/index.php/secciones/autoservicio': '/autoservicio',
    '/index.php/secciones/ferreteria': '/ferreteria',
    '/index.php/secciones/corralon': '/corralon',
    '/index.php/secciones/combustibles': '/combustibles',
    '/index.php/secciones/veterinaria': '/veterinaria',
    '/index.php/secciones/repuestos': '/repuestos',
    '/index.php/secciones/avalian': '/avalian',
    '/index.php/secciones/planta-silos': '/cereales#planta-silos',
    '/index.php/secciones/administracion': '/administracion',
    '/index.php/secciones/cereales': '/cereales',
    '/index.php/secciones/hacienda': '/hacienda',
    '/index.php/secciones/insumos': '/insumos',
    '/index.php/secciones/seguros': '/seguros',
    '/index.php/institucional/historia': '/institucional#historia',
    '/index.php/institucional/consejo-administracion': '/institucional#consejo',
    '/index.php/institucional/consejos-historicos': '/institucional#consejo',
    '/index.php/grupo-damas/gd-historia': '/institucional#damas',
    '/index.php/grupo-damas/gd-integrantes': '/institucional#damas',
    '/index.php/grupo-damas/gd-comisiones-hist': '/institucional#damas',
    '/index.php/juventud/j-historia': '/institucional#juventud',
    '/index.php/juventud/j-integrantes': '/institucional#juventud',
    '/index.php/juventud/j-comisiones-hist': '/institucional#juventud',
    '/index.php/juventud/jagraria-blog': '/noticias',
    '/index.php/noticias': '/noticias',
  },
  integrations: [
    react(),
    tailwind({
      applyBaseStyles: true,
    }),
    sitemap({
      filter: (page) =>
        !page.includes('/admin') &&
        !page.includes('/backoffice') &&
        !page.includes('/api') &&
        !page.includes('/uploads'),
      customPages: [
        'https://www.cooperativacarhue.com.ar/',
        'https://www.cooperativacarhue.com.ar/cereales',
        'https://www.cooperativacarhue.com.ar/hacienda',
        'https://www.cooperativacarhue.com.ar/noticias',
        'https://www.cooperativacarhue.com.ar/insumos',
        'https://www.cooperativacarhue.com.ar/seguros',
        'https://www.cooperativacarhue.com.ar/contacto',
      ],
      changefreq: 'weekly',
      priority: 0.8,
    }),
  ],
  vite: {
    resolve: {
      dedupe: ['react', 'react-dom'],
    },
  },
  server: {
    port: 4321,
    host: true,
  },
});
