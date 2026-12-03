/**
 * Generador de Iconos y Recursos PWA para la Cooperativa Agrícola Ganadera de Carhué
 * Cumple con los estándares PWA de W3C, Google Chrome Lighthouse y Apple iOS.
 */
const fs = require('fs');
const path = require('path');
const sharp = require('sharp');

async function generate() {
  const iconsDir = path.join(process.cwd(), 'public', 'icons');
  if (!fs.existsSync(iconsDir)) {
    fs.mkdirSync(iconsDir, { recursive: true });
  }

  const logoBlancoPath = path.join(process.cwd(), 'public', 'assets', 'brand', 'logo-coop-blanco.png');
  const blancoTrimmed = await sharp(logoBlancoPath).trim().toBuffer();
  const brandPrimary = '#083B80';

  // 1. icon-192x192.png (Estándar Android / Desktop)
  const emblem192 = await sharp(blancoTrimmed)
    .resize(144, 144, { fit: 'contain' })
    .toBuffer();
  await sharp({
    create: {
      width: 192,
      height: 192,
      channels: 4,
      background: brandPrimary,
    },
  })
    .composite([{ input: emblem192, gravity: 'center' }])
    .png()
    .toFile(path.join(iconsDir, 'icon-192x192.png'));

  // 2. icon-512x512.png (Splash Screen / Alta Densidad)
  const emblem512 = await sharp(blancoTrimmed)
    .resize(384, 384, { fit: 'contain' })
    .toBuffer();
  await sharp({
    create: {
      width: 512,
      height: 512,
      channels: 4,
      background: brandPrimary,
    },
  })
    .composite([{ input: emblem512, gravity: 'center' }])
    .png()
    .toFile(path.join(iconsDir, 'icon-512x512.png'));

  // 3. icon-maskable-192x192.png (Zona segura 70% para recorte adaptativo Android)
  const emblemMaskable192 = await sharp(blancoTrimmed)
    .resize(130, 130, { fit: 'contain' })
    .toBuffer();
  await sharp({
    create: {
      width: 192,
      height: 192,
      channels: 4,
      background: brandPrimary,
    },
  })
    .composite([{ input: emblemMaskable192, gravity: 'center' }])
    .png()
    .toFile(path.join(iconsDir, 'icon-maskable-192x192.png'));

  // 4. icon-maskable-512x512.png (Zona segura 70% para recorte adaptativo Android)
  const emblemMaskable512 = await sharp(blancoTrimmed)
    .resize(350, 350, { fit: 'contain' })
    .toBuffer();
  await sharp({
    create: {
      width: 512,
      height: 512,
      channels: 4,
      background: brandPrimary,
    },
  })
    .composite([{ input: emblemMaskable512, gravity: 'center' }])
    .png()
    .toFile(path.join(iconsDir, 'icon-maskable-512x512.png'));

  // 5. apple-touch-icon.png (180x180 para iOS Safari Home Screen)
  const emblemApple = await sharp(blancoTrimmed)
    .resize(136, 136, { fit: 'contain' })
    .toBuffer();
  await sharp({
    create: {
      width: 180,
      height: 180,
      channels: 4,
      background: brandPrimary,
    },
  })
    .composite([{ input: emblemApple, gravity: 'center' }])
    .png()
    .toFile(path.join(iconsDir, 'apple-touch-icon.png'));

  // 6. Accesos directos de la PWA (Shortcuts en el launcher de la app)
  const shortcuts = [
    {
      name: 'shortcut-cereales.png',
      svg: `<svg width="96" height="96" viewBox="0 0 96 96" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect width="96" height="96" rx="20" fill="#083B80"/>
        <g transform="translate(24, 24) scale(2)" stroke="#FFFFFF" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" fill="none">
          <path d="M2 22 16 8"/>
          <path d="M3.47 12.53 5 11l1.53 1.53a3.5 3.5 0 0 1 0 4.94L5 19l-1.53-1.53a3.5 3.5 0 0 1 0-4.94Z"/>
          <path d="M7.47 8.53 9 7l1.53 1.53a3.5 3.5 0 0 1 0 4.94L9 15l-1.53-1.53a3.5 3.5 0 0 1 0-4.94Z"/>
          <path d="M11.47 4.53 13 3l1.53 1.53a3.5 3.5 0 0 1 0 4.94L13 11l-1.53-1.53a3.5 3.5 0 0 1 0-4.94Z"/>
          <path d="M20 2h2v2a4 4 0 0 1-4 4h-2V6a4 4 0 0 1 4-4Z"/>
          <path d="M11.47 17.47 13 19l1.53-1.53a3.5 3.5 0 0 0 0-4.94L13 11l-1.53 1.53a3.5 3.5 0 0 0 0 4.94Z"/>
          <path d="M15.47 13.47 17 15l1.53-1.53a3.5 3.5 0 0 0 0-4.94L17 7l-1.53 1.53a3.5 3.5 0 0 0 0 4.94Z"/>
        </g>
      </svg>`,
    },
    {
      name: 'shortcut-hacienda.png',
      svg: `<svg width="96" height="96" viewBox="0 0 96 96" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect width="96" height="96" rx="20" fill="#083B80"/>
        <g transform="translate(24, 24) scale(2)" stroke="#FFFFFF" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" fill="none">
          <path d="M18 4l2 3-3 2"/>
          <path d="M6 4L4 7l3 2"/>
          <path d="M7 9a5 5 0 0 1 10 0v5a5 5 0 0 1-10 0V9z"/>
          <circle cx="10" cy="12" r="1" fill="#FFFFFF"/>
          <circle cx="14" cy="12" r="1" fill="#FFFFFF"/>
          <path d="M9 16c1 .6 2 .9 3 .9s2-.3 3-.9"/>
        </g>
      </svg>`,
    },
    {
      name: 'shortcut-noticias.png',
      svg: `<svg width="96" height="96" viewBox="0 0 96 96" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect width="96" height="96" rx="20" fill="#083B80"/>
        <g transform="translate(24, 24) scale(2)" stroke="#FFFFFF" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" fill="none">
          <path d="M4 22h16a2 2 0 0 0 2-2V4a2 2 0 0 0-2-2H8a2 2 0 0 0-2 2v16a2 2 0 0 1-2 2Zm0 0a2 2 0 0 1-2-2v-9c0-1.1.9-2 2-2h2"/>
          <path d="M18 14h-8"/>
          <path d="M15 18h-5"/>
          <path d="M10 6h8v4h-8V6Z"/>
        </g>
      </svg>`,
    },
    {
      name: 'shortcut-contacto.png',
      svg: `<svg width="96" height="96" viewBox="0 0 96 96" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect width="96" height="96" rx="20" fill="#083B80"/>
        <g transform="translate(24, 24) scale(2)" stroke="#FFFFFF" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" fill="none">
          <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/>
        </g>
      </svg>`,
    },
  ];

  for (const s of shortcuts) {
    await sharp(Buffer.from(s.svg))
      .png()
      .toFile(path.join(iconsDir, s.name));
  }

  console.log('Iconos PWA generados con éxito en public/icons/');
}

generate().catch(console.error);
