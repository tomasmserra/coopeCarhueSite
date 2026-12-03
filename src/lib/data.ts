import connectDB, { query } from '@/lib/db';
import type { BcpPrice } from '@/lib/cereales/bahia-fuente';
import Cereal from '@/models/Cereal';
import Remate from '@/models/Remate';
import Noticia from '@/models/Noticia';
import Insumo from '@/models/Insumo';
import Seguro from '@/models/Seguro';
import Seccion, { type ISeccion } from '@/models/Seccion';
import { triggerBackgroundSyncIfDue } from '@/lib/cereales/scheduler';

// Initial fallback mock data in case MongoDB is temporarily starting or offline
export const FALLBACK_CEREALES = [
  { crop: 'Trigo Pan', pizarraPrice: 215000, currency: 'ARS', destination: 'Bahía Blanca', condition: 'Disponible', variation: 1.4, date: new Date() },
  { crop: 'Maíz', pizarraPrice: 178000, currency: 'ARS', destination: 'Bahía Blanca', condition: 'Disponible', variation: -0.5, date: new Date() },
  { crop: 'Soja', pizarraPrice: 285000, currency: 'ARS', destination: 'Rosario', condition: 'Disponible', variation: 0.8, date: new Date() },
  { crop: 'Girasol', pizarraPrice: 310000, currency: 'ARS', destination: 'Bahía Blanca', condition: 'Disponible', variation: 2.1, date: new Date() },
  { crop: 'Cebada Forrajera', pizarraPrice: 165000, currency: 'ARS', destination: 'Necochea', condition: 'Disponible', variation: 0.0, date: new Date() },
  { crop: 'Trigo Enero 2027', pizarraPrice: 210, currency: 'USD', destination: 'Bahía Blanca', condition: 'Futuro', variation: 0.5, date: new Date() },
];

export const FALLBACK_REMATES = [
  {
    _id: 'remate-proximo-1',
    title: 'Gran Remate Especial de Fin de Año - Invernada y Cría',
    date: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000),
    time: '14:30 hs',
    location: 'Predio Ferial Carhué',
    auctioneer: 'Cooperativa Agrícola Ganadera de Carhué',
    category: 'Invernada y Cría',
    headsEstimated: 1450,
    flyerUrl: '',
    catalogPdfUrl: '',
    status: 'proximo',
    observations: 'Excelente conjunto de terneros marca líquida y vaquillonas preñadas con garantía de preñez.',
    results: [],
  },
  {
    _id: 'remate-anterior-1',
    title: 'Remate Mensual de Hacienda General y Faena',
    date: new Date(Date.now() - 20 * 24 * 60 * 60 * 1000),
    time: '14:00 hs',
    location: 'Predio Ferial Carhué',
    auctioneer: 'Cooperativa Agrícola Ganadera de Carhué',
    category: 'Gordo',
    headsEstimated: 820,
    status: 'finalizado',
    results: [
      { category: 'Novillos Gordos', heads: 240, avgPrice: 2150, maxPrice: 2280, minPrice: 2050 },
      { category: 'Vaquillonas Gordas', heads: 190, avgPrice: 2080, maxPrice: 2190, minPrice: 1980 },
      { category: 'Vacas Consumo', heads: 210, avgPrice: 1650, maxPrice: 1780, minPrice: 1520 },
      { category: 'Toros', heads: 180, avgPrice: 1420, maxPrice: 1580, minPrice: 1350 },
    ],
  },
];

export const FALLBACK_NOTICIAS = [
  {
    _id: 'noticia-1',
    title: 'Nuevos canales de difusión por WhatsApp: Información ágil para el socio',
    slug: 'nuevos-canales-difusion-whatsapp',
    excerpt: 'Sumate a las listas oficiales de la Cooperativa para recibir cotizaciones, informes climáticos y avisos comerciales en tiempo real.',
    content: 'Con el objetivo de agilizar y modernizar la comunicación directa con nuestros productores asociados, la Cooperativa Agrícola Ganadera Ltda. de Adolfo Alsina pone en marcha su canal oficial de WhatsApp (GENO). A través de esta herramienta los socios podrán consultar pizarras de cereales diarias, estado de cuentas corrientes, recordatorios de vencimientos y novedades de remates feria con solo un mensaje.',
    category: 'Avisos y Servicios',
    coverImageUrl: '',
    featured: true,
    publishedAt: new Date(),
  },
  {
    _id: 'noticia-2',
    title: 'Recomendaciones técnicas para la siembra de gruesa y manejo de barbechos',
    slug: 'recomendaciones-siembra-gruesa-barbechos',
    excerpt: 'El equipo de ingenieros agrónomos de la Cooperativa comparte pautas clave para optimizar la humedad del suelo y la nutrición en maíz y girasol.',
    content: 'Ante la cercanía de la ventana de implantación de cultivos de verano, nuestro departamento técnico enfatiza la importancia del monitoreo temprano de plagas y malezas resistentes en lotes destinados a maíz y girasol. Contamos en nuestra sección Insumos con stock completo de híbridos fiscalizados, fertilizantes arrancadores y fitosanitarios con condiciones comerciales preferenciales para asociados.',
    category: 'Cereales',
    coverImageUrl: '',
    featured: true,
    publishedAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
  },
  {
    _id: 'noticia-3',
    title: 'La Juventud Agraria Cooperativista celebró su plenario anual',
    slug: 'juventud-agraria-plenario-anual',
    excerpt: 'Jóvenes vinculados a la producción agropecuaria debatieron sobre sustentabilidad, nuevas tecnologías y recambio generacional en el campo.',
    content: 'El fin de semana pasado se llevó a cabo en las instalaciones de nuestra sede central el Encuentro Anual de la Juventud Agraria. Con la participación de más de 40 jóvenes de Carhué y localidades vecinas, se desarrollaron talleres sobre ganadería de precisión, uso de bioinsumos y el rol transformador del cooperativismo en las comunidades del interior bonaerense.',
    category: 'Comunidad',
    coverImageUrl: '',
    featured: false,
    publishedAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
  },
];

export const FALLBACK_INSUMOS = [
  {
    _id: 'insumo-1',
    title: 'Semillas de Maíz y Girasol - Campaña 2026/2027',
    category: 'Semillas',
    brand: 'Nidera / Don Mario / ACA',
    description: 'Híbridos de alto potencial de rendimiento y estabilidad para la zona de influencia de Adolfo Alsina. Tratamiento profesional de semillas incluido.',
    promotionText: 'Plan Canje Cereal disponible con entrega a cosecha.',
    featured: true,
    contactPerson: 'Ing. Agr. Sección Insumos Carhué',
  },
  {
    _id: 'insumo-2',
    title: 'Fertilizantes Sólidos y Líquidos (MAP, DAP, Urea)',
    category: 'Fertilizantes',
    brand: 'Yara / Profertil',
    description: 'Entrega a granel o en big bags en planta de acopio o directo al lote del productor.',
    promotionText: 'Financiación en pesos y dólares con convenios bancarios.',
    featured: true,
    contactPerson: 'Mesa Comercial Insumos',
  },
  {
    _id: 'insumo-3',
    title: 'Combustibles y Lubricantes para Maquinaria Agrícola',
    category: 'Combustibles y Lubricantes',
    brand: 'PUMA Energy / Lubricantes PUMA',
    description: 'Infinia Diesel y Diesel 500 con entrega en chacra a través de camión cisterna propio homologado.',
    promotionText: 'Descuento especial por volumen para socios.',
    featured: false,
    contactPerson: 'Sección Combustibles',
  },
];

export const FALLBACK_SEGUROS = [
  {
    _id: 'seg-1',
    title: 'Seguro Agrícola: Granizo + Viento + Helada',
    branch: 'Granizo',
    provider: 'La Segunda Seguros',
    description: 'Protección integral para cultivos de fina y gruesa con cobertura inmediata desde emergencia hasta madurez comercial.',
    benefits: ['Indemnización sin deducibles en granizo pleno', 'Bonificación especial por paquete multirriesgo', 'Pago a cosecha en cereal'],
    contactAdvisor: 'Sección Seguros Carhué',
  },
  {
    _id: 'seg-2',
    title: 'Seguros para Maquinaria y Flota Automotor',
    branch: 'Automotor',
    provider: 'La Segunda Seguros',
    description: 'Coberturas para tractores, cosechadoras, pulverizadoras y pickups con asistencia mecánica y responsabilidad civil agropecuaria.',
    benefits: ['Auxilio mecánico 24hs en caminos rurales', 'Reposición de cubiertas', 'Cobertura de daños por vuelco o incendio en labor'],
    contactAdvisor: 'Sección Seguros Carhué',
  },
];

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
    console.warn('[Data] Usando datos fallback de Cereales debido a error de DB:', err);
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
 * Fetch Remates with DB connection and graceful fallback
 */
export async function getRematesData() {
  try {
    await connectDB();
    const items = await Remate.find({ active: true }).sort({ date: 1 }).lean();
    if (items && items.length > 0) return items;
  } catch (err) {
    console.warn('[Data] Usando datos fallback de Remates debido a error de DB:', err);
  }
  return FALLBACK_REMATES;
}

/**
 * Fetch Noticias with DB connection and graceful fallback
 */
export async function getNoticiasData(limit: number = 20) {
  try {
    await connectDB();
    const items = await Noticia.find({ active: true }).sort({ publishedAt: -1 }).limit(limit).lean();
    if (items && items.length > 0) return items;
  } catch (err) {
    console.warn('[Data] Usando datos fallback de Noticias debido a error de DB:', err);
  }
  return FALLBACK_NOTICIAS;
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
    console.warn('[Data] Usando datos fallback de Noticia por slug:', err);
  }
  return FALLBACK_NOTICIAS.find((n) => n.slug === slug) || null;
}

/**
 * Fetch Insumos with DB connection and graceful fallback
 */
export async function getInsumosData() {
  try {
    await connectDB();
    const items = await Insumo.find({ active: true }).sort({ featured: -1, title: 1 }).lean();
    if (items && items.length > 0) return items;
  } catch (err) {
    console.warn('[Data] Usando datos fallback de Insumos debido a error de DB:', err);
  }
  return FALLBACK_INSUMOS;
}

/**
 * Fetch Seguros with DB connection and graceful fallback
 */
export async function getSegurosData() {
  try {
    await connectDB();
    const items = await Seguro.find({ active: true }).sort({ branch: 1 }).lean();
    if (items && items.length > 0) return items;
  } catch (err) {
    console.warn('[Data] Usando datos fallback de Seguros debido a error de DB:', err);
  }
  return FALLBACK_SEGUROS;
}

export const FALLBACK_SECCIONES: ISeccion[] = [
  {
    slug: 'autoservicio',
    name: 'Autoservicio & Panadería Propia',
    category: 'Comercio & Servicios',
    schedule: 'Lunes a Viernes de 08:00 a 12:00 y 15:00 a 19:00 hs. Sábados de 08:00 a 12:30 hs.',
    phone: '(02936) 430480',
    internal: '116',
    whatsapp: '02936-15418127',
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
    email: 'combustibles@cooperativacarhue.com.ar',
    address: 'Acceso Av. Colón, Carhué',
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
    slug: 'planta-silos',
    name: 'Planta de Silos & Acondicionamiento',
    category: 'Producción Agropecuaria',
    schedule: 'Lunes a Viernes de 08:00 a 12:00 y 14:00 a 18:00 hs. Horario extendido y guardias durante cosecha gruesa y fina.',
    phone: '(02936) 432673',
    internal: '120',
    whatsapp: '02923-15568743',
    email: 'camiones.coopcarhue@gmail.com',
    address: '27 de Marzo Nº 742, Carhué',
    contactPerson: 'Pablo Detzel / Jorge Paladino / Guillermo Sequeira',
    promotions: [
      'Tarifas cooperativas en secada y zarandeo',
      'Servicio de extracción en silobolsa en lote con 2 extractoras móviles',
    ],
    bannerUrl: '',
    urgentNotice: '',
    urgentNoticeActive: false,
    services: [
      '70.000 Tn de capacidad estática distribuida en 4 plantas',
      'Descarga ágil con balanza electrónica de camiones',
      'Planta Carhué, Arroyo Venado, Erize y Tres Lagunas',
      'Desvío ferroviario propio para carga directa a puerto',
      'Laboratorio de muestreo y análisis de calidad instantáneo',
      'Coordinación logística y despacho directo de camiones',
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

