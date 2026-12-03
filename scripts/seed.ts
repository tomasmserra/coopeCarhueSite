import 'dotenv/config';
import connectDB from '../src/lib/db';
import User from '../src/models/User';
import Role from '../src/models/Role';
import Cereal from '../src/models/Cereal';
import Remate from '../src/models/Remate';
import Noticia from '../src/models/Noticia';
import Insumo from '../src/models/Insumo';
import Seguro from '../src/models/Seguro';
import Seccion from '../src/models/Seccion';
import { FALLBACK_SECCIONES } from '../src/lib/data';
import { hashPassword } from '../src/lib/auth';

async function seed() {
  console.log('🌱 [Seeder] Iniciando proceso de siembra en PostgreSQL...');
  const pool = await connectDB();

  // 0. Sembrar Roles Base
  const defaultRoles = [
    {
      id: 'role-superadmin',
      name: 'superadmin',
      label: 'Super Administrador',
      description: 'Acceso irrestricto a todos los módulos, gestión de roles y administración del sistema.',
      permissions: ['cereales', 'remates', 'insumos', 'noticias', 'secciones', 'usuarios', 'roles'],
      isSystem: true,
    },
    {
      id: 'role-admin',
      name: 'admin',
      label: 'Administrador General',
      description: 'Gestión integral de contenidos institucionales y administración de usuarios del equipo.',
      permissions: ['cereales', 'remates', 'insumos', 'noticias', 'secciones', 'usuarios'],
      isSystem: true,
    },
    {
      id: 'role-editor-cereales',
      name: 'editor_cereales',
      label: 'Operador de Granos & Silos',
      description: 'Carga diaria de cotizaciones de pizarra y futuros agrícolas.',
      permissions: ['cereales'],
      isSystem: false,
    },
    {
      id: 'role-editor-hacienda',
      name: 'editor_hacienda',
      label: 'Operador de Hacienda & Feria',
      description: 'Publicación de fechas de remates feria, catálogos y resultados ganaderos.',
      permissions: ['remates'],
      isSystem: false,
    },
    {
      id: 'role-editor-insumos',
      name: 'editor_insumos',
      label: 'Asesor Técnico de Insumos',
      description: 'Gestión del catálogo agronómico (semillas, fertilizantes, fitosanitarios).',
      permissions: ['insumos'],
      isSystem: false,
    },
    {
      id: 'role-editor-noticias',
      name: 'editor_noticias',
      label: 'Comunicación & Prensa',
      description: 'Redacción y publicación de noticias institucionales, notas y comunicados.',
      permissions: ['noticias'],
      isSystem: false,
    },
    {
      id: 'role-editor-secciones',
      name: 'editor_secciones',
      label: 'Encargado de Sucursales',
      description: 'Actualización de horarios, teléfonos y servicios de locales y secciones.',
      permissions: ['secciones'],
      isSystem: false,
    },
    {
      id: 'role-editor-general',
      name: 'editor',
      label: 'Editor Multidisciplinario',
      description: 'Acceso a edición de contenidos operativos (Cereales, Hacienda, Insumos, Noticias, Secciones).',
      permissions: ['cereales', 'remates', 'insumos', 'noticias', 'secciones'],
      isSystem: false,
    },
  ];

  for (const r of defaultRoles) {
    const existing = await Role.findOne({ name: r.name });
    if (!existing) {
      await Role.create(r);
      console.log(`✅ Rol creado: ${r.label} (${r.name})`);
    }
  }

  // 1. Sembrar Usuario Administrador (SuperAdmin)
  const adminUsername = process.env.ADMIN_INITIAL_USER || 'admin';
  const adminPassword = process.env.ADMIN_INITIAL_PASSWORD || 'carhue2026';
  const adminEmail = process.env.ADMIN_INITIAL_EMAIL || 'admin@cooperativacarhue.com.ar';

  const existingAdmin = await User.findOne({ username: adminUsername });
  if (!existingAdmin) {
    const passwordHash = await hashPassword(adminPassword);
    await User.create({
      username: adminUsername,
      email: adminEmail,
      passwordHash,
      name: 'Administración Carhué',
      role: 'superadmin',
      active: true,
    });
    console.log(`✅ Usuario Administrador creado: ${adminUsername} (credenciales configuradas)`);
  } else {
    if (existingAdmin.role !== 'superadmin') {
      await User.findByIdAndUpdate(existingAdmin.id || (existingAdmin as any)._id, { role: 'superadmin', active: true });
      console.log(`✅ Usuario Administrador actualizado a superadmin: ${adminUsername}`);
    } else {
      console.log(`ℹ️ Usuario Administrador ya existente como superadmin: ${adminUsername}`);
    }
  }

  // 2. Sembrar Cereales
  const countCereales = await Cereal.countDocuments();
  if (countCereales === 0) {
    await Cereal.insertMany([
      { crop: 'Trigo Pan', pizarraPrice: 215000, currency: 'ARS', destination: 'Bahía Blanca', condition: 'Disponible', variation: 1.4 },
      { crop: 'Maíz', pizarraPrice: 178000, currency: 'ARS', destination: 'Bahía Blanca', condition: 'Disponible', variation: -0.5 },
      { crop: 'Soja', pizarraPrice: 285000, currency: 'ARS', destination: 'Rosario', condition: 'Disponible', variation: 0.8 },
      { crop: 'Girasol', pizarraPrice: 310000, currency: 'ARS', destination: 'Bahía Blanca', condition: 'Disponible', variation: 2.1 },
      { crop: 'Cebada Forrajera', pizarraPrice: 165000, currency: 'ARS', destination: 'Necochea', condition: 'Disponible', variation: 0.0 },
      { crop: 'Cebada Cervecera', pizarraPrice: 185000, currency: 'ARS', destination: 'Bahía Blanca', condition: 'Disponible', variation: 1.1 },
      { crop: 'Trigo Futuro Enero 2027', pizarraPrice: 210, currency: 'USD', destination: 'Bahía Blanca', condition: 'Futuro', futureMonth: 'Enero 2027', variation: 0.5 },
      { crop: 'Maíz Cosecha Temprana', pizarraPrice: 175, currency: 'USD', destination: 'Bahía Blanca', condition: 'Futuro', futureMonth: 'Abril 2027', variation: 0.0 },
    ]);
    console.log('✅ Pizarra de Cereales inicializada');
  }

  // 3. Sembrar Remates
  const countRemates = await Remate.countDocuments();
  if (countRemates === 0) {
    await Remate.insertMany([
      {
        title: 'Gran Remate Especial de Fin de Año - Invernada y Cría',
        date: new Date(Date.now() + 12 * 24 * 60 * 60 * 1000),
        time: '14:30 hs',
        location: 'Predio Ferial Carhué',
        auctioneer: 'Cooperativa Agrícola Ganadera de Carhué',
        category: 'Invernada y Cría',
        headsEstimated: 1450,
        status: 'proximo',
        observations: 'Excelente conjunto de terneros marca líquida y vaquillonas preñadas con garantía de preñez de reconocidos rodeos de la zona.',
        results: [],
      },
      {
        title: 'Remate Mensual de Hacienda General y Gordos a Faena',
        date: new Date(Date.now() - 18 * 24 * 60 * 60 * 1000),
        time: '14:00 hs',
        location: 'Predio Ferial Carhué',
        auctioneer: 'Cooperativa Agrícola Ganadera de Carhué',
        category: 'Gordo',
        headsEstimated: 820,
        status: 'finalizado',
        observations: 'Plaza muy firme con compras activas de frigoríficos regionales.',
        results: [
          { category: 'Novillos Gordos Especiales', heads: 240, avgPrice: 2150, maxPrice: 2280, minPrice: 2050 },
          { category: 'Vaquillonas Gordas Pesadas', heads: 190, avgPrice: 2080, maxPrice: 2190, minPrice: 1980 },
          { category: 'Vacas Consumo y Manufactura', heads: 210, avgPrice: 1650, maxPrice: 1780, minPrice: 1520 },
          { category: 'Toros Gordos', heads: 180, avgPrice: 1420, maxPrice: 1580, minPrice: 1350 },
        ],
      },
    ]);
    console.log('✅ Remates Feria inicializados');
  }

  // 4. Sembrar Noticias
  const countNoticias = await Noticia.countDocuments();
  if (countNoticias === 0) {
    await Noticia.insertMany([
      {
        title: 'Nuevos canales de difusión por WhatsApp: Información ágil para el socio',
        slug: 'nuevos-canales-difusion-whatsapp',
        excerpt: 'Sumate a las listas oficiales de la Cooperativa para recibir cotizaciones, informes climáticos y avisos comerciales en tiempo real.',
        content: 'Con el objetivo de agilizar y modernizar la comunicación directa con nuestros productores asociados, la Cooperativa Agrícola Ganadera Ltda. de Adolfo Alsina pone en marcha su canal oficial de WhatsApp (GENO).\n\nA través de esta herramienta los socios podrán consultar pizarras de cereales diarias, estado de cuentas corrientes, recordatorios de vencimientos y novedades de remates feria con solo un mensaje desde su teléfono móvil.\n\nPara solicitar el alta en el servicio, solicitamos a los asociados acercarse a la mesa de entradas en San Martín 1000 o contactar al conmutador institucional.',
        category: 'Avisos y Servicios',
        featured: true,
        publishedAt: new Date(),
      },
      {
        title: 'Recomendaciones agronómicas para la siembra de gruesa y manejo de barbechos',
        slug: 'recomendaciones-siembra-gruesa-barbechos',
        excerpt: 'El equipo de ingenieros agrónomos de la Cooperativa comparte pautas clave para optimizar la humedad del suelo y la nutrición en maíz y girasol.',
        content: 'Ante la cercanía de la ventana óptima de implantación de cultivos de verano, nuestro departamento técnico enfatiza la importancia del monitoreo temprano de plagas y malezas resistentes en lotes destinados a maíz y girasol.\n\nContamos en nuestra sección Insumos con stock completo de híbridos fiscalizados, fertilizantes arrancadores fosfatados y fitosanitarios con condiciones comerciales preferenciales para asociados a través de nuestro Plan Canje Cereal.',
        category: 'Cereales',
        featured: true,
        publishedAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
      },
      {
        title: 'La Juventud Agraria Cooperativista celebró su plenario anual',
        slug: 'juventud-agraria-plenario-anual',
        excerpt: 'Jóvenes vinculados a la producción agropecuaria debatieron sobre sustentabilidad, nuevas tecnologías y recambio generacional en el campo.',
        content: 'El fin de semana pasado se llevó a cabo en las instalaciones de nuestra sede central el Encuentro Anual de la Juventud Agraria. Con la participación de más de 40 jóvenes de Carhué y localidades vecinas, se desarrollaron talleres sobre ganadería de precisión, uso de bioinsumos y el rol transformador del cooperativismo en las comunidades del interior bonaerense.\n\nFelicitamos a todos los participantes por su compromiso con el futuro de nuestra Cooperativa.',
        category: 'Comunidad',
        featured: false,
        publishedAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
      },
    ]);
    console.log('✅ Noticias y Comunicados inicializados');
  }

  // 5. Sembrar Insumos
  const countInsumos = await Insumo.countDocuments();
  if (countInsumos === 0) {
    await Insumo.insertMany([
      {
        title: 'Semillas de Maíz y Girasol - Campaña 2026/2027',
        category: 'Semillas',
        brand: 'Nidera / Don Mario / ACA',
        description: 'Híbridos de alto potencial de rendimiento y estabilidad para la zona de influencia de Adolfo Alsina. Tratamiento profesional de semillas incluido.',
        promotionText: 'Plan Canje Cereal disponible con entrega a cosecha.',
        featured: true,
        contactPerson: 'Ing. Agr. Sección Insumos Carhué',
      },
      {
        title: 'Fertilizantes Sólidos y Líquidos (MAP, DAP, Urea)',
        category: 'Fertilizantes',
        brand: 'Yara / Profertil',
        description: 'Entrega a granel o en big bags en planta de acopio o directo al lote del productor.',
        promotionText: 'Financiación en pesos y dólares con convenios bancarios.',
        featured: true,
        contactPerson: 'Mesa Comercial Insumos',
      },
      {
        title: 'Combustibles y Lubricantes para Maquinaria Agrícola',
        category: 'Combustibles y Lubricantes',
        brand: 'YPF Agro / Elaion',
        description: 'Infinia Diesel y Diesel 500 con entrega en chacra a través de camión cisterna propio homologado.',
        promotionText: 'Descuento especial por volumen para socios.',
        featured: false,
        contactPerson: 'Sección Combustibles',
      },
      {
        title: 'Fitosanitarios y Protección de Cultivos',
        category: 'Fitosanitarios',
        brand: 'Bayer / Syngenta / ACA',
        description: 'Herbicidas, fungicidas e insecticidas de amplio espectro para control en barbechos y post-emergencia.',
        promotionText: 'Asesoramiento técnico en dosis y recetas agronómicas.',
        featured: false,
        contactPerson: 'Ing. Agr. Sección Insumos Carhué',
      },
    ]);
    console.log('✅ Insumos inicializados');
  }

  // 6. Sembrar Seguros
  const countSeguros = await Seguro.countDocuments();
  if (countSeguros === 0) {
    await Seguro.insertMany([
      {
        title: 'Seguro Agrícola: Granizo + Viento + Helada',
        branch: 'Granizo',
        provider: 'La Segunda Seguros',
        description: 'Protección integral para cultivos de fina y gruesa con cobertura inmediata desde emergencia hasta madurez comercial.',
        benefits: [
          'Indemnización sin deducibles en granizo pleno',
          'Bonificación especial por paquete multirriesgo',
          'Pago a cosecha en cereal con exenciones impositivas',
        ],
        contactAdvisor: 'Sección Seguros Carhué',
      },
      {
        title: 'Seguros para Maquinaria y Flota Automotor',
        branch: 'Automotor',
        provider: 'La Segunda Seguros',
        description: 'Coberturas para tractores, cosechadoras, pulverizadoras y pickups con asistencia mecánica y responsabilidad civil agropecuaria.',
        benefits: [
          'Auxilio mecánico 24hs en caminos rurales',
          'Reposición de cubiertas por rotura en labor',
          'Cobertura de daños por vuelco o incendio en lote',
        ],
        contactAdvisor: 'Sección Seguros Carhué',
      },
      {
        title: 'Riesgos del Trabajo (ART) Rural y Agroindustrial',
        branch: 'ART',
        provider: 'La Segunda ART',
        description: 'Cobertura legal y asistencial obligatoria para personal rural permanente y temporario en labores de cosecha y hacienda.',
        benefits: [
          'Centro de atención médica inmediata regional',
          'Asesoramiento en prevención y seguridad e higiene',
          'Gestión simplificada de altas y bajas laborales',
        ],
        contactAdvisor: 'Sección Seguros Carhué',
      },
    ]);
    console.log('✅ Seguros La Segunda inicializados');
  }

  // 7. Sembrar Secciones Institucionales & Comerciales (CMS Dinámico)
  const countSecciones = await Seccion.countDocuments();
  if (countSecciones === 0) {
    await Seccion.insertMany(FALLBACK_SECCIONES as any);
    console.log('✅ Secciones Institucionales & Comerciales inicializadas (9 secciones)');
  }

  console.log('🎉 [Seeder] Proceso de siembra finalizado exitosamente.');
  process.exit(0);
}

seed().catch((err) => {
  console.error('❌ Error en el seeder:', err);
  process.exit(1);
});
