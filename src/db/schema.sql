-- ==============================================================================
-- Cooperativa Agrícola Ganadera Ltda. de Adolfo Alsina - Carhué
-- Esquema Oficial de Base de Datos PostgreSQL (Producción & Desarrollo)
-- ==============================================================================

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 1. Tabla de Roles y Permisos del Sistema (CMS)
CREATE TABLE IF NOT EXISTS roles (
    id VARCHAR(64) PRIMARY KEY,
    name VARCHAR(50) UNIQUE NOT NULL,
    label VARCHAR(100) NOT NULL,
    description TEXT,
    permissions JSONB NOT NULL DEFAULT '[]'::jsonb,
    "isSystem" BOOLEAN NOT NULL DEFAULT FALSE,
    "createdAt" TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_roles_name ON roles(name);

-- 2. Tabla de Usuarios Administrativos (CMS)
CREATE TABLE IF NOT EXISTS users (
    id VARCHAR(64) PRIMARY KEY,
    username VARCHAR(50) UNIQUE NOT NULL,
    email VARCHAR(150) UNIQUE NOT NULL,
    "passwordHash" VARCHAR(255) NOT NULL,
    name VARCHAR(100) NOT NULL,
    role VARCHAR(50) NOT NULL DEFAULT 'editor',
    active BOOLEAN NOT NULL DEFAULT TRUE,
    "lastLoginAt" TIMESTAMP WITH TIME ZONE,
    "createdAt" TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Migraciones seguras para columnas y constraints de usuarios
ALTER TABLE users DROP CONSTRAINT IF EXISTS users_role_check;
ALTER TABLE users ADD COLUMN IF NOT EXISTS active BOOLEAN NOT NULL DEFAULT TRUE;
ALTER TABLE users ADD COLUMN IF NOT EXISTS "lastLoginAt" TIMESTAMP WITH TIME ZONE;
ALTER TABLE users ALTER COLUMN role TYPE VARCHAR(50);

CREATE INDEX IF NOT EXISTS idx_users_username ON users(username);
CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
CREATE INDEX IF NOT EXISTS idx_users_role ON users(role);
CREATE INDEX IF NOT EXISTS idx_users_active ON users(active);

-- Sembrado inicial de roles institucionales estándar
INSERT INTO roles (id, name, label, description, permissions, "isSystem")
VALUES 
  ('role-superadmin', 'superadmin', 'Super Administrador', 'Acceso irrestricto a todos los módulos, gestión de roles y administración del sistema.', '["cereales", "remates", "insumos", "noticias", "secciones", "usuarios", "roles"]'::jsonb, TRUE),
  ('role-admin', 'admin', 'Administrador General', 'Gestión integral de contenidos institucionales y administración de usuarios del equipo.', '["cereales", "remates", "insumos", "noticias", "secciones", "usuarios"]'::jsonb, TRUE),
  ('role-editor-cereales', 'editor_cereales', 'Operador de Granos & Silos', 'Carga diaria de cotizaciones de pizarra y futuros agrícolas.', '["cereales"]'::jsonb, FALSE),
  ('role-editor-hacienda', 'editor_hacienda', 'Operador de Hacienda & Feria', 'Publicación de fechas de remates feria, catálogos y resultados ganaderos.', '["remates"]'::jsonb, FALSE),
  ('role-editor-insumos', 'editor_insumos', 'Asesor Técnico de Insumos', 'Gestión del catálogo agronómico (semillas, fertilizantes, fitosanitarios).', '["insumos"]'::jsonb, FALSE),
  ('role-editor-noticias', 'editor_noticias', 'Comunicación & Prensa', 'Redacción y publicación de noticias institucionales, notas y comunicados.', '["noticias"]'::jsonb, FALSE),
  ('role-editor-secciones', 'editor_secciones', 'Encargado de Sucursales', 'Actualización de horarios, teléfonos y servicios de locales y secciones.', '["secciones"]'::jsonb, FALSE),
  ('role-editor-general', 'editor', 'Editor Multidisciplinario', 'Acceso a edición de contenidos operativos (Cereales, Hacienda, Insumos, Noticias, Secciones).', '["cereales", "remates", "insumos", "noticias", "secciones"]'::jsonb, FALSE)
ON CONFLICT (name) DO NOTHING;

UPDATE users SET role = 'superadmin' WHERE username = 'admin' AND (role = 'admin' OR role = 'editor');

-- 2. Tabla de Cereales (Pizarra de cotizaciones diaria y futuros)
CREATE TABLE IF NOT EXISTS cereales (
    id VARCHAR(64) PRIMARY KEY,
    crop VARCHAR(60) NOT NULL,
    "pizarraPrice" NUMERIC(12, 2) NOT NULL CHECK ("pizarraPrice" >= 0),
    currency VARCHAR(10) NOT NULL DEFAULT 'ARS' CHECK (currency IN ('ARS', 'USD')),
    destination VARCHAR(100) NOT NULL DEFAULT 'Bahía Blanca',
    condition VARCHAR(30) NOT NULL DEFAULT 'Disponible' CHECK (condition IN ('Disponible', 'Futuro')),
    "futureMonth" VARCHAR(50),
    variation NUMERIC(5, 2) NOT NULL DEFAULT 0,
    date TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    active BOOLEAN NOT NULL DEFAULT TRUE,
    source VARCHAR(100) DEFAULT 'Cámara Arbitral de Bahía Blanca',
    "sourceUrl" TEXT,
    "lastSyncAt" TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    "isAutomated" BOOLEAN NOT NULL DEFAULT TRUE,
    "createdAt" TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Migraciones seguras para columnas agregadas
ALTER TABLE cereales ADD COLUMN IF NOT EXISTS source VARCHAR(100) DEFAULT 'Cámara Arbitral de Bahía Blanca';
ALTER TABLE cereales ADD COLUMN IF NOT EXISTS "sourceUrl" TEXT;
ALTER TABLE cereales ADD COLUMN IF NOT EXISTS "lastSyncAt" TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP;
ALTER TABLE cereales ADD COLUMN IF NOT EXISTS "isAutomated" BOOLEAN NOT NULL DEFAULT TRUE;

CREATE INDEX IF NOT EXISTS idx_cereales_active ON cereales(active);
CREATE INDEX IF NOT EXISTS idx_cereales_date ON cereales(date);
CREATE INDEX IF NOT EXISTS idx_cereales_crop ON cereales(crop);

-- 3. Tabla de Remates Feria de Hacienda
CREATE TABLE IF NOT EXISTS remates (
    id VARCHAR(64) PRIMARY KEY,
    title VARCHAR(200) NOT NULL,
    date TIMESTAMP WITH TIME ZONE NOT NULL,
    time VARCHAR(50) NOT NULL,
    location VARCHAR(200) NOT NULL,
    auctioneer VARCHAR(200) NOT NULL,
    category VARCHAR(50) NOT NULL CHECK (category IN ('Invernada y Cría', 'Gordo', 'Reproductores', 'Especial')),
    "headsEstimated" INTEGER NOT NULL DEFAULT 0,
    "flyerUrl" TEXT,
    "catalogPdfUrl" TEXT,
    status VARCHAR(30) NOT NULL DEFAULT 'proximo' CHECK (status IN ('proximo', 'en_curso', 'finalizado', 'suspendido')),
    results JSONB DEFAULT '[]'::jsonb,
    observations TEXT,
    active BOOLEAN NOT NULL DEFAULT TRUE,
    "createdAt" TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_remates_active ON remates(active);
CREATE INDEX IF NOT EXISTS idx_remates_date ON remates(date);
CREATE INDEX IF NOT EXISTS idx_remates_status ON remates(status);
CREATE INDEX IF NOT EXISTS idx_remates_results ON remates USING gin (results);

-- 4. Tabla de Noticias y Artículos Institucionales
CREATE TABLE IF NOT EXISTS noticias (
    id VARCHAR(64) PRIMARY KEY,
    title VARCHAR(250) NOT NULL,
    slug VARCHAR(250) UNIQUE NOT NULL,
    excerpt TEXT NOT NULL,
    content TEXT NOT NULL,
    category VARCHAR(50) NOT NULL CHECK (category IN ('Institucional', 'Cereales', 'Hacienda', 'Comunidad', 'Avisos y Servicios')),
    "coverImageUrl" TEXT,
    attachments JSONB DEFAULT '[]'::jsonb,
    featured BOOLEAN NOT NULL DEFAULT FALSE,
    "publishedAt" TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    active BOOLEAN NOT NULL DEFAULT TRUE,
    "createdAt" TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_noticias_slug ON noticias(slug);
CREATE INDEX IF NOT EXISTS idx_noticias_active_published ON noticias(active, "publishedAt" DESC);
CREATE INDEX IF NOT EXISTS idx_noticias_featured ON noticias(featured);

-- 5. Tabla de Insumos Agropecuarios
CREATE TABLE IF NOT EXISTS insumos (
    id VARCHAR(64) PRIMARY KEY,
    title VARCHAR(150) NOT NULL,
    category VARCHAR(60) NOT NULL CHECK (category IN ('Semillas', 'Fertilizantes', 'Fitosanitarios', 'Nutrición Animal', 'Combustibles y Lubricantes')),
    brand VARCHAR(100) DEFAULT '',
    description TEXT DEFAULT '',
    "technicalSheetUrl" TEXT,
    "promotionText" VARCHAR(255),
    featured BOOLEAN NOT NULL DEFAULT FALSE,
    "contactPerson" VARCHAR(150),
    active BOOLEAN NOT NULL DEFAULT TRUE,
    "createdAt" TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_insumos_active ON insumos(active);
CREATE INDEX IF NOT EXISTS idx_insumos_category ON insumos(category);

-- 6. Tabla de Seguros
CREATE TABLE IF NOT EXISTS seguros (
    id VARCHAR(64) PRIMARY KEY,
    title VARCHAR(150) NOT NULL,
    branch VARCHAR(60) NOT NULL CHECK (branch IN ('Granizo', 'Multirriesgo', 'Automotor', 'Vida y Retiro', 'ART', 'Integral de Comercio')),
    provider VARCHAR(100) NOT NULL DEFAULT 'La Segunda Seguros',
    description TEXT NOT NULL,
    benefits JSONB DEFAULT '[]'::jsonb,
    "contactAdvisor" VARCHAR(150) DEFAULT 'Sección Seguros Cooperativa Carhué',
    active BOOLEAN NOT NULL DEFAULT TRUE,
    "createdAt" TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_seguros_active ON seguros(active);
CREATE INDEX IF NOT EXISTS idx_seguros_branch ON seguros(branch);

-- 7. Tabla de Secciones Institucionales & Comerciales (CMS Dinámico)
CREATE TABLE IF NOT EXISTS secciones (
    id VARCHAR(64) PRIMARY KEY,
    slug VARCHAR(60) UNIQUE NOT NULL,
    name VARCHAR(120) NOT NULL,
    category VARCHAR(60) NOT NULL DEFAULT 'Comercio & Servicios',
    schedule TEXT NOT NULL,
    phone VARCHAR(100),
    internal VARCHAR(50),
    whatsapp VARCHAR(100),
    email VARCHAR(150),
    address VARCHAR(150),
    "contactPerson" VARCHAR(150),
    promotions JSONB DEFAULT '[]'::jsonb,
    "bannerUrl" TEXT,
    "urgentNotice" TEXT,
    "urgentNoticeActive" BOOLEAN NOT NULL DEFAULT FALSE,
    services JSONB DEFAULT '[]'::jsonb,
    active BOOLEAN NOT NULL DEFAULT TRUE,
    "createdAt" TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_secciones_slug ON secciones(slug);
CREATE INDEX IF NOT EXISTS idx_secciones_active ON secciones(active);

-- 8. Tabla de Configuración de Pizarra y Sincronización Automática
CREATE TABLE IF NOT EXISTS pizarra_config (
    id VARCHAR(64) PRIMARY KEY,
    "syncEnabled" BOOLEAN NOT NULL DEFAULT FALSE,
    "syncMode" VARCHAR(20) NOT NULL DEFAULT 'interval',
    "syncIntervalHours" INTEGER NOT NULL DEFAULT 1,
    "syncIntervalMinutes" INTEGER NOT NULL DEFAULT 60,
    "syncScheduleTime" VARCHAR(5) NOT NULL DEFAULT '18:30',
    "syncWindowEnabled" BOOLEAN NOT NULL DEFAULT FALSE,
    "syncWindowStart" VARCHAR(5) NOT NULL DEFAULT '09:00',
    "syncWindowEnd" VARCHAR(5) NOT NULL DEFAULT '19:00',
    "autoPublish" BOOLEAN NOT NULL DEFAULT TRUE,
    "selectedSources" JSONB NOT NULL DEFAULT '["CAC Bahía Blanca"]'::jsonb,
    "defaultDestination" VARCHAR(100) NOT NULL DEFAULT 'Bahía Blanca',
    "lastSyncAt" TIMESTAMP WITH TIME ZONE,
    "lastSyncStatus" VARCHAR(30) NOT NULL DEFAULT 'idle' CHECK ("lastSyncStatus" IN ('idle', 'success', 'warning', 'error')),
    "lastSyncMessage" TEXT,
    "stagedQuotes" JSONB DEFAULT '[]'::jsonb,
    "cronSecret" VARCHAR(100) DEFAULT NULL,
    "createdAt" TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

ALTER TABLE pizarra_config ADD COLUMN IF NOT EXISTS "syncScheduleTime" VARCHAR(5) NOT NULL DEFAULT '18:30';
ALTER TABLE pizarra_config ADD COLUMN IF NOT EXISTS "syncIntervalMinutes" INTEGER NOT NULL DEFAULT 60;
ALTER TABLE pizarra_config ADD COLUMN IF NOT EXISTS "syncMode" VARCHAR(20) NOT NULL DEFAULT 'interval';
ALTER TABLE pizarra_config ADD COLUMN IF NOT EXISTS "syncWindowEnabled" BOOLEAN NOT NULL DEFAULT FALSE;
ALTER TABLE pizarra_config ADD COLUMN IF NOT EXISTS "syncWindowStart" VARCHAR(5) NOT NULL DEFAULT '09:00';
ALTER TABLE pizarra_config ADD COLUMN IF NOT EXISTS "syncWindowEnd" VARCHAR(5) NOT NULL DEFAULT '19:00';

INSERT INTO pizarra_config (id, "syncEnabled", "syncMode", "syncIntervalHours", "syncIntervalMinutes", "syncScheduleTime", "autoPublish", "lastSyncStatus", "lastSyncMessage")
VALUES ('pizarra_settings', FALSE, 'interval', 1, 60, '18:30', TRUE, 'idle', 'Carga manual')
ON CONFLICT (id) DO NOTHING;



-- Consultas recibidas a través de los formularios públicos.
CREATE TABLE IF NOT EXISTS consultas (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tipo VARCHAR(30) NOT NULL,
    datos JSONB NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS idx_consultas_created_at ON consultas(created_at DESC);

CREATE TABLE IF NOT EXISTS login_attempts (
    username VARCHAR(150) PRIMARY KEY,
    attempts INTEGER NOT NULL,
    window_start TIMESTAMP WITH TIME ZONE NOT NULL
);

CREATE TABLE IF NOT EXISTS pizarra_bahia_propuestas (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  source_date DATE NOT NULL,
  prices JSONB NOT NULL,
  created_by VARCHAR(64) NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  published_at TIMESTAMPTZ
);

-- Contenido editable de la página pública de Insumos
CREATE TABLE IF NOT EXISTS insumos_contenido (
  id SMALLINT PRIMARY KEY CHECK (id = 1),
  contenido JSONB NOT NULL,
  "updatedAt" TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Bloques editables de cada sección pública
CREATE TABLE IF NOT EXISTS seccion_bloques (
  slug VARCHAR(64) PRIMARY KEY,
  contenido JSONB NOT NULL,
  "updatedAt" TIMESTAMPTZ NOT NULL DEFAULT now()
);
