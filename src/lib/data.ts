import connectDB, { query } from '@/lib/db';
import type { BcpPrice } from '@/lib/cereales/bahia-fuente';
import Cereal from '@/models/Cereal';
import Remate from '@/models/Remate';
import Noticia from '@/models/Noticia';
import Insumo from '@/models/Insumo';
import Seguro from '@/models/Seguro';
import Seccion, { type ISeccion } from '@/models/Seccion';
import { triggerBackgroundSyncIfDue } from '@/lib/cereales/scheduler';

/**
 * Fetch Cereales with DB connection and graceful fallback
 */
export async function getCerealesData() {
  try {
    await connectDB();
    // Verificación desatendida no bloqueante de actualización
    triggerBackgroundSyncIfDue().catch((e) =>
      console.warn('[Data] Advertencia al chequear sincronización de cereales:', e.message)
    );
    const items = await Cereal.find({ active: true, isAutomated: false }).sort({ condition: 1, crop: 1 }).lean();
    if (items && items.length > 0) return items;
  } catch (err) {
    console.warn('[Data] Error al consultar Cereales:', err);
  }
  return [];
}

export async function getBahiaPublicada(): Promise<{source_date: string; prices: BcpPrice[]} | null> {
  try {
    const result = await query<{source_date: string; prices: BcpPrice[]}>("SELECT source_date::text, prices FROM pizarra_bahia_propuestas WHERE published_at IS NOT NULL ORDER BY published_at DESC LIMIT 1");
    return result.rows[0] || null;
  } catch { return null; }
}

/**
 * Fetch Remates with DB connection
 */
export async function getRematesData() {
  try {
    await connectDB();
    const items = await Remate.find({ active: true }).sort({ date: 1 }).lean();
    if (items && items.length > 0) return items;
  } catch (err) {
    console.warn('[Data] Error al consultar Remates:', err);
  }
  return [];
}

/**
 * Fetch Noticias with DB connection
 */
export async function getNoticiasData(limit: number = 20) {
  try {
    await connectDB();
    const items = await Noticia.find({ active: true }).sort({ publishedAt: -1 }).limit(limit).lean();
    if (items && items.length > 0) return items;
  } catch (err) {
    console.warn('[Data] Error al consultar Noticias:', err);
  }
  return [];
}

/**
 * Fetch Single Noticia by slug
 */
export async function getNoticiaBySlug(slug: string) {
  try {
    await connectDB();
    const item = await Noticia.findOne({ slug, active: true }).lean();
    if (item) return item;
  } catch (err) {
    console.warn('[Data] Error al consultar Noticia por slug:', err);
  }
  return null;
}

/**
 * Fetch Insumos with DB connection
 */
export async function getInsumosData() {
  try {
    await connectDB();
    const items = await Insumo.find({ active: true }).sort({ featured: -1, title: 1 }).lean();
    if (items && items.length > 0) return items;
  } catch (err) {
    console.warn('[Data] Error al consultar Insumos:', err);
  }
  return [];
}

/**
 * Fetch Seguros with DB connection
 */
export async function getSegurosData() {
  try {
    await connectDB();
    const items = await Seguro.find({ active: true }).sort({ branch: 1 }).lean();
    if (items && items.length > 0) return items;
  } catch (err) {
    console.warn('[Data] Error al consultar Seguros:', err);
  }
  return [];
}

export const FALLBACK_SECCIONES: ISeccion[] = [
  {
    slug: 'autoservicio',
    name: 'Autoservicio & Panadería Propia',
    category: 'Comercio & Servicios',
    schedule: 'Lunes a Viernes de 08:00 a 12:00 y 15:00 a 19:00 hs. Sábados de 08:00 a 12:30 hs.',
    phone: '(02936) 430480',
    internal: '116',
    whatsapp: '02936-15418127 / Pedidos: 02923-693970',
    email: 'autoservicio.coopcarhue@gmail.com',
    address: 'San Martín 1000, Carhué',
    contactPerson: 'Valeria Ricolds',
    promotions: [
      'Cuota Simple en 3 y 6 cuotas fijas',
      '10% de reintegro diario con la app AL2 de La Segunda Seguros',
      'Descuentos semanales de Cuenta DNI y Banco Provincia',
    ],
    bannerUrl: '',
    urgentNotice: '',
    urgentNoticeActive: false,
    services: [
      'Panadería y confitería de elaboración propia diaria',
      'Carnicería con cortes seleccionados de productores locales',
      'Fiambrería y quesería de marcas líderes',
      'Verdulería y frutas frescas',
      'Almacén general, limpieza y perfumería',
      'Bebidas con y sin alcohol a precios cooperativos',
    ],
    active: true,
  },
  {
    slug: 'ferreteria',
    name: 'Ferretería Industrial & Rural',
    category: 'Comercio & Servicios',
    schedule: 'Lunes a Viernes de 08:00 a 12:00 y 15:00 a 19:00 hs. Sábados de 08:00 a 12:00 hs.',
    phone: '(02936) 430480',
    internal: '114',
    whatsapp: '02923-15423214',
    email: 'compras.coopcarhue@gmail.com',
    address: 'San Martín 1000, Carhué',
    contactPerson: 'Héctor Pérez / Ezequiel Pérez',
    promotions: [
      'Cuota Simple en 3 y 6 cuotas fijas',
      'Condiciones especiales en compras por bulto cerrado',
    ],
    bannerUrl: '',
    urgentNotice: '',
    urgentNoticeActive: false,
    services: [
      'Herramientas eléctricas y a batería de primera línea',
      'Máquinas de soldar, amoladoras y compresores',
      'Línea completa de sanitarios y cañerías termofusión',
      'Materiales eléctricos homologados e iluminación LED',
      'Tornillería y fijaciones industriales por mayor y menor',
      'Pinturas de obra, anticorrosivos y esmaltes industriales',
    ],
    active: true,
  },
  {
    slug: 'corralon',
    name: 'Corralón de Materiales & Alambrados',
    category: 'Comercio & Servicios',
    schedule: 'Lunes a Viernes de 08:00 a 12:00 y 14:00 a 18:00 hs. Sábados de 08:00 a 12:00 hs.',
    phone: '(02936) 430480',
    internal: '114',
    whatsapp: '02923-15420232',
    email: 'compras.coopcarhue@gmail.com',
    address: 'San Martín 1000, Carhué',
    contactPerson: 'Héctor Pérez / Ezequiel Pérez',
    promotions: [
      'Entrega programada en campo y condiciones de pago a cosecha',
      'Financiación directa con cuenta corriente cooperativa',
    ],
    bannerUrl: '',
    urgentNotice: '',
    urgentNoticeActive: false,
    services: [
      'Postes de quebracho colorado y caldén estacionado',
      'Alambres de alta resistencia San Martín y Fortín',
      'Tranqueras de madera dura y caño estructural',
      'Molinos de viento y accesorios de bombeo',
      'Tanques australianos de chapa galvanizada y bebederos',
      'Chapas para galpones, hierros y mallas para construcción',
    ],
    active: true,
  },
  {
    slug: 'combustibles',
    name: 'Combustibles & Lubricantes PUMA Energy',
    category: 'Producción Agropecuaria',
    schedule: 'Lunes a Viernes de 08:00 a 12:00 y 14:00 a 18:00 hs. Despachos y guardias en época de cosecha.',
    phone: '(02936) 430480',
    internal: '114',
    whatsapp: '02923-461786',
    email: '',
    address: 'San Martín 1000, Carhué',
    contactPerson: 'Servicio de Entrega Capilar a Campo',
    promotions: [
      'Plan Canje Cereal disponible para gasoil y lubricantes',
      'Precios preferenciales por volumen para asociados',
    ],
    bannerUrl: '',
    urgentNotice: '',
    urgentNoticeActive: false,
    services: [
      'Distribución directa a campo con camión cisterna propio',
      'Puma Diesel 500 y Puma Ion Diesel de ultra bajo azufre',
      'Línea completa de lubricantes Puma para motor y transmisión',
      'Grasas industriales y fluidos hidráulicos en tambor y balde',
      'Asesoramiento técnico de rendimiento y análisis de fluidos',
    ],
    active: true,
  },
  {
    slug: 'veterinaria',
    name: 'Veterinaria & Nutrición Animal',
    category: 'Producción Agropecuaria',
    schedule: 'Lunes a Viernes de 08:00 a 12:00 y 15:00 a 19:00 hs. Sábados de 08:00 a 12:00 hs.',
    phone: '(02936) 430480',
    internal: '133',
    whatsapp: '02923-484248',
    email: 'braianvete@gmail.com',
    address: 'San Martín 1000, Carhué',
    contactPerson: 'Med. Vet. Braian Alcetegaray',
    promotions: [
      'Planes sanitarios a medida con financiación de campaña',
      'Descuentos por compra de núcleos y sales minerales por tonelada',
    ],
    bannerUrl: '',
    urgentNotice: '',
    urgentNoticeActive: false,
    services: [
      'Asesoramiento veterinario profesional en rodeo y campo',
      'Vacunas y biológicos bovinos, ovinos y equinos',
      'Antiparasitarios internos y externos de última generación',
      'Sales minerales, premezclas y núcleos para feedlot',
      'Alimentos balanceados y raciones para ganado de carne y leche',
      'Línea completa para animales de compañía y mascotas',
    ],
    active: true,
  },
  {
    slug: 'repuestos',
    name: 'Repuestos Agrícolas & Automotor',
    category: 'Comercio & Servicios',
    schedule: 'Lunes a Viernes de 08:00 a 12:00 y 15:00 a 19:00 hs. Sábados de 08:00 a 12:00 hs.',
    phone: '(02936) 430480',
    internal: '114',
    whatsapp: '02923-15423214',
    email: 'compras.coopcarhue@gmail.com',
    address: 'San Martín 1000, Carhué',
    contactPerson: 'Héctor Pérez / Ezequiel Pérez',
    promotions: [
      'Cuota Simple en 3 y 6 cuotas fijas',
      'Descuento especial por pago contado o canje cereal',
    ],
    bannerUrl: '',
    urgentNotice: '',
    urgentNoticeActive: false,
    services: [
      '50 años de experiencia asesorando al productor',
      'Filtros originales y alternativos Deutz, Perkins, John Deere',
      'Baterías Moura y Mateo para maquinaria pesada y camionetas',
      'Correas industriales y agrícolas de alta resistencia',
      'Rodamientos y retenes SKF y Timken para cosechadoras',
      'Mangueras hidráulicas y acoples prensados a medida',
    ],
    active: true,
  },
  {
    slug: 'avalian',
    name: 'Avalian Cobertura Médica Integral',
    category: 'Comercio & Servicios',
    schedule: 'Lunes a Viernes de 08:00 a 12:00 y 15:00 a 19:00 hs. Sábados de 08:00 a 12:00 hs.',
    phone: '(02936) 430480',
    internal: '112',
    whatsapp: '02923-15431031',
    email: 'seguros-acasaludcoop@invertel.com.ar',
    address: 'San Martín 1000, Carhué',
    contactPerson: 'Carlos Enrique Sagasti / Gisela Bagnasco',
    promotions: [
      'Bonificaciones exclusivas para grupos familiares de asociados',
      'Planes con derivación de aportes de monotributo y relación de dependencia',
    ],
    bannerUrl: '',
    urgentNotice: '',
    urgentNoticeActive: false,
    services: [
      'Medicina prepaga nacida del movimiento cooperativo ACA',
      'Cartilla médica en los mejores centros de salud del país',
      'Telemedicina y consultas virtuales inmediatas 24 hs',
      'Amplia red de farmacias con hasta 70% de cobertura',
      'Atención personalizada y gestión de autorizaciones en Carhué',
    ],
    active: true,
  },
  {
    slug: 'administracion',
    name: 'Administración, Cuentas & Servicios',
    category: 'Comercio & Servicios',
    schedule: 'Lunes a Viernes de 08:00 a 17:00 hs (Horario corrido). Sábados cerrado.',
    phone: '(02936) 430480',
    internal: '101 / 103 / 105 / 106 / 111',
    whatsapp: '+54 9 2923 560414',
    email: 'contacto@cooperativacarhue.com.ar',
    address: 'San Martín 1000, Carhué',
    contactPerson: 'Cra. Mariana Pronsati / Cr. Mauro Schmidt',
    promotions: [
      'Consulta de estado de cuenta 24/7 vía Bot GENO de WhatsApp',
      'Cobranzas de impuestos y servicios por Provincia NET',
    ],
    bannerUrl: '',
    urgentNotice: '',
    urgentNoticeActive: false,
    services: [
      'Gestión integral de cuentas corrientes agropecuarias y comerciales',
      'Liquidaciones de compra-venta de cereales y hacienda',
      'Atención directa a asociados y asesoramiento contable-financiero',
      'Centro de cobranzas Provincia NET y factura de servicios CLERYSA',
      'Soporte y vinculación del Portal Socios y Bot GENO',
    ],
    active: true,
  },
];

/**
 * Fetch all Secciones with DB connection and fallback
 */
export async function getAllSeccionesData(): Promise<ISeccion[]> {
  try {
    await connectDB();
    const items = await Seccion.find({ active: true }).sort({ category: 1, name: 1 }).lean();
    if (items && items.length > 0) return items as ISeccion[];
  } catch (err) {
    console.warn('[Data] Usando datos fallback de Secciones debido a error de DB:', err);
  }
  return FALLBACK_SECCIONES;
}

/**
 * Fetch a single Seccion by its slug
 */
export async function getSeccionData(slug: string): Promise<ISeccion> {
  try {
    await connectDB();
    const item = await Seccion.findOne({ slug, active: true }).lean();
    if (item) return item as ISeccion;
  } catch (err) {
    console.warn(`[Data] Usando datos fallback de Sección '${slug}' debido a error de DB:`, err);
  }
  const fallback = FALLBACK_SECCIONES.find((s) => s.slug === slug);
  if (fallback) return fallback;
  return {
    slug,
    name: 'Sección Institucional',
    category: 'Comercio & Servicios',
    schedule: 'Lunes a Viernes de 08:00 a 12:00 y 15:00 a 19:00 hs.',
    phone: '(02936) 430480',
    address: 'San Martín 1000, Carhué',
    promotions: [],
    services: [],
    active: true,
  };
}

