--
-- PostgreSQL database dump
--

-- \restrict QhGkfbTvkcoPvTMnrctA4zXq9BIQmtiins0AIWUqN7Q4exAO79TX7wMiwtg694p

-- Dumped from database version 16.14
-- Dumped by pg_dump version 16.14

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

DROP INDEX IF EXISTS public.idx_users_username;
DROP INDEX IF EXISTS public.idx_users_role;
DROP INDEX IF EXISTS public.idx_users_email;
DROP INDEX IF EXISTS public.idx_users_active;
DROP INDEX IF EXISTS public.idx_seguros_branch;
DROP INDEX IF EXISTS public.idx_seguros_active;
DROP INDEX IF EXISTS public.idx_secciones_slug;
DROP INDEX IF EXISTS public.idx_secciones_active;
DROP INDEX IF EXISTS public.idx_roles_name;
DROP INDEX IF EXISTS public.idx_remates_status;
DROP INDEX IF EXISTS public.idx_remates_results;
DROP INDEX IF EXISTS public.idx_remates_date;
DROP INDEX IF EXISTS public.idx_remates_active;
DROP INDEX IF EXISTS public.idx_noticias_slug;
DROP INDEX IF EXISTS public.idx_noticias_featured;
DROP INDEX IF EXISTS public.idx_noticias_active_published;
DROP INDEX IF EXISTS public.idx_insumos_category;
DROP INDEX IF EXISTS public.idx_insumos_active;
DROP INDEX IF EXISTS public.idx_cereales_date;
DROP INDEX IF EXISTS public.idx_cereales_crop;
DROP INDEX IF EXISTS public.idx_cereales_active;
ALTER TABLE IF EXISTS ONLY public.users DROP CONSTRAINT IF EXISTS users_username_key;
ALTER TABLE IF EXISTS ONLY public.users DROP CONSTRAINT IF EXISTS users_pkey;
ALTER TABLE IF EXISTS ONLY public.users DROP CONSTRAINT IF EXISTS users_email_key;
ALTER TABLE IF EXISTS ONLY public.seguros DROP CONSTRAINT IF EXISTS seguros_pkey;
ALTER TABLE IF EXISTS ONLY public.secciones DROP CONSTRAINT IF EXISTS secciones_slug_key;
ALTER TABLE IF EXISTS ONLY public.secciones DROP CONSTRAINT IF EXISTS secciones_pkey;
ALTER TABLE IF EXISTS ONLY public.roles DROP CONSTRAINT IF EXISTS roles_pkey;
ALTER TABLE IF EXISTS ONLY public.roles DROP CONSTRAINT IF EXISTS roles_name_key;
ALTER TABLE IF EXISTS ONLY public.remates DROP CONSTRAINT IF EXISTS remates_pkey;
ALTER TABLE IF EXISTS ONLY public.pizarra_config DROP CONSTRAINT IF EXISTS pizarra_config_pkey;
ALTER TABLE IF EXISTS ONLY public.noticias DROP CONSTRAINT IF EXISTS noticias_slug_key;
ALTER TABLE IF EXISTS ONLY public.noticias DROP CONSTRAINT IF EXISTS noticias_pkey;
ALTER TABLE IF EXISTS ONLY public.insumos DROP CONSTRAINT IF EXISTS insumos_pkey;
ALTER TABLE IF EXISTS ONLY public.cereales DROP CONSTRAINT IF EXISTS cereales_pkey;
DROP TABLE IF EXISTS public.users;
DROP TABLE IF EXISTS public.seguros;
DROP TABLE IF EXISTS public.secciones;
DROP TABLE IF EXISTS public.roles;
DROP TABLE IF EXISTS public.remates;
DROP TABLE IF EXISTS public.pizarra_config;
DROP TABLE IF EXISTS public.noticias;
DROP TABLE IF EXISTS public.insumos;
DROP TABLE IF EXISTS public.cereales;
DROP EXTENSION IF EXISTS pgcrypto;
--
-- Name: pgcrypto; Type: EXTENSION; Schema: -; Owner: -
--

CREATE EXTENSION IF NOT EXISTS pgcrypto WITH SCHEMA public;


--
-- Name: EXTENSION pgcrypto; Type: COMMENT; Schema: -; Owner: -
--

COMMENT ON EXTENSION pgcrypto IS 'cryptographic functions';


SET default_tablespace = '';

SET default_table_access_method = heap;

--
-- Name: cereales; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.cereales (
    id character varying(64) NOT NULL,
    crop character varying(60) NOT NULL,
    "pizarraPrice" numeric(12,2) NOT NULL,
    currency character varying(10) DEFAULT 'ARS'::character varying NOT NULL,
    destination character varying(100) DEFAULT 'Bahía Blanca'::character varying NOT NULL,
    condition character varying(30) DEFAULT 'Disponible'::character varying NOT NULL,
    "futureMonth" character varying(50),
    variation numeric(5,2) DEFAULT 0 NOT NULL,
    date timestamp with time zone DEFAULT CURRENT_TIMESTAMP,
    active boolean DEFAULT true NOT NULL,
    "createdAt" timestamp with time zone DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" timestamp with time zone DEFAULT CURRENT_TIMESTAMP,
    source character varying(100) DEFAULT 'Cámara Arbitral de Bahía Blanca'::character varying,
    "sourceUrl" text,
    "lastSyncAt" timestamp with time zone DEFAULT CURRENT_TIMESTAMP,
    "isAutomated" boolean DEFAULT true NOT NULL,
    CONSTRAINT cereales_condition_check CHECK (((condition)::text = ANY ((ARRAY['Disponible'::character varying, 'Futuro'::character varying])::text[]))),
    CONSTRAINT cereales_currency_check CHECK (((currency)::text = ANY ((ARRAY['ARS'::character varying, 'USD'::character varying])::text[]))),
    CONSTRAINT "cereales_pizarraPrice_check" CHECK (("pizarraPrice" >= (0)::numeric))
);


--
-- Name: insumos; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.insumos (
    id character varying(64) NOT NULL,
    title character varying(150) NOT NULL,
    category character varying(60) NOT NULL,
    brand character varying(100) DEFAULT ''::character varying,
    description text DEFAULT ''::text,
    "technicalSheetUrl" text,
    "promotionText" character varying(255),
    featured boolean DEFAULT false NOT NULL,
    "contactPerson" character varying(150),
    active boolean DEFAULT true NOT NULL,
    "createdAt" timestamp with time zone DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" timestamp with time zone DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT insumos_category_check CHECK (((category)::text = ANY ((ARRAY['Semillas'::character varying, 'Fertilizantes'::character varying, 'Fitosanitarios'::character varying, 'Nutrición Animal'::character varying, 'Combustibles y Lubricantes'::character varying])::text[])))
);


--
-- Name: noticias; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.noticias (
    id character varying(64) NOT NULL,
    title character varying(250) NOT NULL,
    slug character varying(250) NOT NULL,
    excerpt text NOT NULL,
    content text NOT NULL,
    category character varying(50) NOT NULL,
    "coverImageUrl" text,
    attachments jsonb DEFAULT '[]'::jsonb,
    featured boolean DEFAULT false NOT NULL,
    "publishedAt" timestamp with time zone DEFAULT CURRENT_TIMESTAMP,
    active boolean DEFAULT true NOT NULL,
    "createdAt" timestamp with time zone DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" timestamp with time zone DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT noticias_category_check CHECK (((category)::text = ANY ((ARRAY['Institucional'::character varying, 'Cereales'::character varying, 'Hacienda'::character varying, 'Comunidad'::character varying, 'Avisos y Servicios'::character varying])::text[])))
);


--
-- Name: pizarra_config; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.pizarra_config (
    id character varying(64) NOT NULL,
    "syncEnabled" boolean DEFAULT true NOT NULL,
    "syncIntervalHours" integer DEFAULT 6 NOT NULL,
    "autoPublish" boolean DEFAULT true NOT NULL,
    "selectedSources" jsonb DEFAULT '["CAC Bahía Blanca", "BCR Rosario", "CABC Buenos Aires"]'::jsonb NOT NULL,
    "defaultDestination" character varying(100) DEFAULT 'Bahía Blanca'::character varying NOT NULL,
    "lastSyncAt" timestamp with time zone,
    "lastSyncStatus" character varying(30) DEFAULT 'idle'::character varying NOT NULL,
    "lastSyncMessage" text,
    "stagedQuotes" jsonb DEFAULT '[]'::jsonb,
    "cronSecret" character varying(100) DEFAULT 'coop_carhue_pizarra_cron_secret_2026'::character varying,
    "createdAt" timestamp with time zone DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" timestamp with time zone DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "pizarra_config_lastSyncStatus_check" CHECK ((("lastSyncStatus")::text = ANY ((ARRAY['idle'::character varying, 'success'::character varying, 'warning'::character varying, 'error'::character varying])::text[])))
);


--
-- Name: remates; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.remates (
    id character varying(64) NOT NULL,
    title character varying(200) NOT NULL,
    date timestamp with time zone NOT NULL,
    "time" character varying(50) NOT NULL,
    location character varying(200) NOT NULL,
    auctioneer character varying(200) NOT NULL,
    category character varying(50) NOT NULL,
    "headsEstimated" integer DEFAULT 0 NOT NULL,
    "flyerUrl" text,
    "catalogPdfUrl" text,
    status character varying(30) DEFAULT 'proximo'::character varying NOT NULL,
    results jsonb DEFAULT '[]'::jsonb,
    observations text,
    active boolean DEFAULT true NOT NULL,
    "createdAt" timestamp with time zone DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" timestamp with time zone DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT remates_category_check CHECK (((category)::text = ANY ((ARRAY['Invernada y Cría'::character varying, 'Gordo'::character varying, 'Reproductores'::character varying, 'Especial'::character varying])::text[]))),
    CONSTRAINT remates_status_check CHECK (((status)::text = ANY ((ARRAY['proximo'::character varying, 'en_curso'::character varying, 'finalizado'::character varying, 'suspendido'::character varying])::text[])))
);


--
-- Name: roles; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.roles (
    id character varying(64) NOT NULL,
    name character varying(50) NOT NULL,
    label character varying(100) NOT NULL,
    description text,
    permissions jsonb DEFAULT '[]'::jsonb NOT NULL,
    "isSystem" boolean DEFAULT false NOT NULL,
    "createdAt" timestamp with time zone DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" timestamp with time zone DEFAULT CURRENT_TIMESTAMP
);


--
-- Name: secciones; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.secciones (
    id character varying(64) NOT NULL,
    slug character varying(60) NOT NULL,
    name character varying(120) NOT NULL,
    category character varying(60) DEFAULT 'Comercio & Servicios'::character varying NOT NULL,
    schedule text NOT NULL,
    phone character varying(100),
    internal character varying(50),
    whatsapp character varying(100),
    email character varying(150),
    address character varying(150),
    "contactPerson" character varying(150),
    promotions jsonb DEFAULT '[]'::jsonb,
    "bannerUrl" text,
    "urgentNotice" text,
    "urgentNoticeActive" boolean DEFAULT false NOT NULL,
    services jsonb DEFAULT '[]'::jsonb,
    active boolean DEFAULT true NOT NULL,
    "createdAt" timestamp with time zone DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" timestamp with time zone DEFAULT CURRENT_TIMESTAMP
);


--
-- Name: seguros; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.seguros (
    id character varying(64) NOT NULL,
    title character varying(150) NOT NULL,
    branch character varying(60) NOT NULL,
    provider character varying(100) DEFAULT 'La Segunda Seguros'::character varying NOT NULL,
    description text NOT NULL,
    benefits jsonb DEFAULT '[]'::jsonb,
    "contactAdvisor" character varying(150) DEFAULT 'Sección Seguros Cooperativa Carhué'::character varying,
    active boolean DEFAULT true NOT NULL,
    "createdAt" timestamp with time zone DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" timestamp with time zone DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT seguros_branch_check CHECK (((branch)::text = ANY ((ARRAY['Granizo'::character varying, 'Multirriesgo'::character varying, 'Automotor'::character varying, 'Vida y Retiro'::character varying, 'ART'::character varying, 'Integral de Comercio'::character varying])::text[])))
);


--
-- Name: users; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.users (
    id character varying(64) NOT NULL,
    username character varying(50) NOT NULL,
    email character varying(150) NOT NULL,
    "passwordHash" character varying(255) NOT NULL,
    name character varying(100) NOT NULL,
    role character varying(50) DEFAULT 'editor'::character varying NOT NULL,
    "createdAt" timestamp with time zone DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" timestamp with time zone DEFAULT CURRENT_TIMESTAMP,
    active boolean DEFAULT true NOT NULL,
    "lastLoginAt" timestamp with time zone
);


--
-- Data for Name: cereales; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.cereales (id, crop, "pizarraPrice", currency, destination, condition, "futureMonth", variation, date, active, "createdAt", "updatedAt", source, "sourceUrl", "lastSyncAt", "isAutomated") VALUES ('388a38b6-ee69-4fee-8d5c-c2b6b32c18fe', 'Maíz', 271557.00, 'ARS', 'Bahía Blanca', 'Disponible', NULL, 0.50, '2026-11-11 19:22:34.762+00', true, '2026-11-11 14:41:56.137+00', '2026-11-11 19:22:37.335+00', 'CAC Bahía Blanca', 'https://bcp.org.ar', '2026-11-11 19:22:37.321+00', true);
INSERT INTO public.cereales (id, crop, "pizarraPrice", currency, destination, condition, "futureMonth", variation, date, active, "createdAt", "updatedAt", source, "sourceUrl", "lastSyncAt", "isAutomated") VALUES ('87b56592-4819-4218-91f3-e0ad32dd5e22', 'Soja', 540000.00, 'ARS', 'Rosario', 'Disponible', NULL, 0.90, '2026-11-10 21:00:00+00', true, '2026-11-11 14:41:56.138+00', '2026-11-11 19:22:37.321+00', 'BCR Rosario', 'https://www.bcr.com.ar', '2026-11-11 19:22:37.321+00', true);
INSERT INTO public.cereales (id, crop, "pizarraPrice", currency, destination, condition, "futureMonth", variation, date, active, "createdAt", "updatedAt", source, "sourceUrl", "lastSyncAt", "isAutomated") VALUES ('cd120292-6f31-43cf-a1bb-2fb0c7f5d7a9', 'Maíz', 274300.00, 'ARS', 'Rosario', 'Disponible', NULL, 0.30, '2026-11-10 21:00:00+00', true, '2026-11-11 18:42:48.569+00', '2026-11-11 19:22:37.328+00', 'BCR Rosario', 'https://www.bcr.com.ar', '2026-11-11 19:22:37.321+00', true);
INSERT INTO public.cereales (id, crop, "pizarraPrice", currency, destination, condition, "futureMonth", variation, date, active, "createdAt", "updatedAt", source, "sourceUrl", "lastSyncAt", "isAutomated") VALUES ('fe74df04-c1f7-4ffa-b09f-7e9231c4b729', 'Trigo Pan', 299620.00, 'ARS', 'Rosario', 'Disponible', NULL, -4.40, '2026-11-10 21:00:00+00', true, '2026-11-11 18:42:48.571+00', '2026-11-11 19:22:37.329+00', 'BCR Rosario', 'https://www.bcr.com.ar', '2026-11-11 19:22:37.321+00', true);
INSERT INTO public.cereales (id, crop, "pizarraPrice", currency, destination, condition, "futureMonth", variation, date, active, "createdAt", "updatedAt", source, "sourceUrl", "lastSyncAt", "isAutomated") VALUES ('234f738d-329c-4d94-adde-df4e64a560fe', 'Girasol', 768000.00, 'ARS', 'Rosario', 'Disponible', NULL, 0.00, '2026-11-10 21:00:00+00', true, '2026-11-11 18:42:48.572+00', '2026-11-11 19:22:37.33+00', 'BCR Rosario', 'https://www.bcr.com.ar', '2026-11-11 19:22:37.321+00', true);
INSERT INTO public.cereales (id, crop, "pizarraPrice", currency, destination, condition, "futureMonth", variation, date, active, "createdAt", "updatedAt", source, "sourceUrl", "lastSyncAt", "isAutomated") VALUES ('c7f87957-5224-43ba-819c-75a2d74ff44c', 'Sorgo', 276570.00, 'ARS', 'Rosario', 'Disponible', NULL, 0.00, '2026-11-10 21:00:00+00', true, '2026-11-11 18:42:48.572+00', '2026-11-11 19:22:37.331+00', 'BCR Rosario', 'https://www.bcr.com.ar', '2026-11-11 19:22:37.321+00', true);
INSERT INTO public.cereales (id, crop, "pizarraPrice", currency, destination, condition, "futureMonth", variation, date, active, "createdAt", "updatedAt", source, "sourceUrl", "lastSyncAt", "isAutomated") VALUES ('20f441c8-6365-4fbe-8a1d-54b0e8526f6c', 'Trigo Pan', 304114.00, 'ARS', 'Bahía Blanca', 'Disponible', NULL, 0.80, '2026-11-11 19:22:34.762+00', true, '2026-11-11 14:41:56.136+00', '2026-11-11 19:22:37.332+00', 'CAC Bahía Blanca', 'https://bcp.org.ar', '2026-11-11 19:22:37.321+00', true);
INSERT INTO public.cereales (id, crop, "pizarraPrice", currency, destination, condition, "futureMonth", variation, date, active, "createdAt", "updatedAt", source, "sourceUrl", "lastSyncAt", "isAutomated") VALUES ('2560f42d-547b-4b3e-83cf-f5e15a0a7360', 'Cebada Cervecera', 263666.00, 'ARS', 'Bahía Blanca', 'Disponible', NULL, 1.10, '2026-11-11 19:22:34.762+00', true, '2026-11-11 14:41:56.14+00', '2026-11-11 19:22:37.333+00', 'CAC Bahía Blanca', 'https://bcp.org.ar', '2026-11-11 19:22:37.321+00', true);
INSERT INTO public.cereales (id, crop, "pizarraPrice", currency, destination, condition, "futureMonth", variation, date, active, "createdAt", "updatedAt", source, "sourceUrl", "lastSyncAt", "isAutomated") VALUES ('5ed058b1-275f-482e-b417-b443f1cc577b', 'Cebada Forrajera', 233704.00, 'ARS', 'Bahía Blanca', 'Disponible', NULL, 0.00, '2026-11-11 19:22:34.762+00', true, '2026-11-11 18:42:48.563+00', '2026-11-11 19:22:37.334+00', 'CAC Bahía Blanca', 'https://bcp.org.ar', '2026-11-11 19:22:37.321+00', true);
INSERT INTO public.cereales (id, crop, "pizarraPrice", currency, destination, condition, "futureMonth", variation, date, active, "createdAt", "updatedAt", source, "sourceUrl", "lastSyncAt", "isAutomated") VALUES ('8a074367-775a-4830-bcb1-c1618e8099b2', 'Girasol', 768000.00, 'ARS', 'Bahía Blanca', 'Disponible', NULL, 1.20, '2026-11-11 19:22:34.762+00', true, '2026-11-11 14:41:56.139+00', '2026-11-11 19:22:37.336+00', 'CAC Bahía Blanca', 'https://bcp.org.ar', '2026-11-11 19:22:37.321+00', true);
INSERT INTO public.cereales (id, crop, "pizarraPrice", currency, destination, condition, "futureMonth", variation, date, active, "createdAt", "updatedAt", source, "sourceUrl", "lastSyncAt", "isAutomated") VALUES ('36452c0c-542f-49de-9c97-2709d7d756e5', 'Soja', 531900.00, 'ARS', 'Bahía Blanca', 'Disponible', NULL, 0.60, '2026-11-11 19:22:34.762+00', true, '2026-11-11 18:42:48.566+00', '2026-11-11 19:22:37.337+00', 'CAC Bahía Blanca', 'https://bcp.org.ar', '2026-11-11 19:22:37.321+00', true);
INSERT INTO public.cereales (id, crop, "pizarraPrice", currency, destination, condition, "futureMonth", variation, date, active, "createdAt", "updatedAt", source, "sourceUrl", "lastSyncAt", "isAutomated") VALUES ('f64e79e3-d212-4042-8ba3-60abd05f7ca9', 'Trigo Futuro Enero 2027', 205.00, 'USD', 'Bahía Blanca', 'Futuro', 'Enero 2027', 0.50, '2026-11-11 19:22:34.762+00', true, '2026-11-11 14:41:56.141+00', '2026-11-11 19:22:37.337+00', 'Matba Rofex / CACBB', 'https://www.matbarofex.com.ar', '2026-11-11 19:22:37.321+00', true);
INSERT INTO public.cereales (id, crop, "pizarraPrice", currency, destination, condition, "futureMonth", variation, date, active, "createdAt", "updatedAt", source, "sourceUrl", "lastSyncAt", "isAutomated") VALUES ('339e33ce-43c2-4649-8618-37a96af6ba14', 'Maíz Cosecha Temprana', 180.00, 'USD', 'Bahía Blanca', 'Futuro', 'Abril 2027', 0.00, '2026-11-11 19:22:34.762+00', true, '2026-11-11 14:41:56.142+00', '2026-11-11 19:22:37.338+00', 'Matba Rofex / CACBB', 'https://www.matbarofex.com.ar', '2026-11-11 19:22:37.321+00', true);
INSERT INTO public.cereales (id, crop, "pizarraPrice", currency, destination, condition, "futureMonth", variation, date, active, "createdAt", "updatedAt", source, "sourceUrl", "lastSyncAt", "isAutomated") VALUES ('d736c618-7304-40be-96fa-b5715778aecc', 'Trigo Pan', 302017.00, 'ARS', 'Buenos Aires', 'Disponible', NULL, -0.40, '2026-11-11 19:22:34.777+00', true, '2026-11-11 18:42:48.55+00', '2026-11-11 19:22:37.339+00', 'CABC Buenos Aires', 'https://www.bolsadecereales.com', '2026-11-11 19:22:37.321+00', true);
INSERT INTO public.cereales (id, crop, "pizarraPrice", currency, destination, condition, "futureMonth", variation, date, active, "createdAt", "updatedAt", source, "sourceUrl", "lastSyncAt", "isAutomated") VALUES ('2229d589-2285-4ff1-a040-dfbb953b12d5', 'Maíz', 275671.00, 'ARS', 'Buenos Aires', 'Disponible', NULL, 0.20, '2026-11-11 19:22:34.777+00', true, '2026-11-11 18:42:48.553+00', '2026-11-11 19:22:37.34+00', 'CABC Buenos Aires', 'https://www.bolsadecereales.com', '2026-11-11 19:22:37.321+00', true);
INSERT INTO public.cereales (id, crop, "pizarraPrice", currency, destination, condition, "futureMonth", variation, date, active, "createdAt", "updatedAt", source, "sourceUrl", "lastSyncAt", "isAutomated") VALUES ('e7c2e0f3-8348-4aa2-8500-7028c5940a30', 'Soja', 534600.00, 'ARS', 'Buenos Aires', 'Disponible', NULL, 0.50, '2026-11-11 19:22:34.777+00', true, '2026-11-11 18:42:48.555+00', '2026-11-11 19:22:37.341+00', 'CABC Buenos Aires', 'https://www.bolsadecereales.com', '2026-11-11 19:22:37.321+00', true);
INSERT INTO public.cereales (id, crop, "pizarraPrice", currency, destination, condition, "futureMonth", variation, date, active, "createdAt", "updatedAt", source, "sourceUrl", "lastSyncAt", "isAutomated") VALUES ('8fd6bf0a-1aaf-4944-987c-5064314f107b', 'Girasol', 764160.00, 'ARS', 'Buenos Aires', 'Disponible', NULL, 0.00, '2026-11-11 19:22:34.777+00', true, '2026-11-11 18:42:48.556+00', '2026-11-11 19:22:37.342+00', 'CABC Buenos Aires', 'https://www.bolsadecereales.com', '2026-11-11 19:22:37.321+00', true);
INSERT INTO public.cereales (id, crop, "pizarraPrice", currency, destination, condition, "futureMonth", variation, date, active, "createdAt", "updatedAt", source, "sourceUrl", "lastSyncAt", "isAutomated") VALUES ('5c52c818-5c6a-41cd-ba19-54eecc8fe90c', 'Cebada Forrajera', 230707.00, 'ARS', 'Necochea', 'Disponible', NULL, 0.00, '2026-11-11 19:22:34.777+00', true, '2026-11-11 14:41:56.139+00', '2026-11-11 19:22:37.343+00', 'CABC Quequén', 'https://www.bolsadecereales.com', '2026-11-11 19:22:37.321+00', true);
INSERT INTO public.cereales (id, crop, "pizarraPrice", currency, destination, condition, "futureMonth", variation, date, active, "createdAt", "updatedAt", source, "sourceUrl", "lastSyncAt", "isAutomated") VALUES ('60975683-2d14-48de-bd2d-fcb52b68bcbd', 'Girasol', 775680.00, 'ARS', 'Necochea', 'Disponible', NULL, 1.50, '2026-11-11 19:22:34.777+00', true, '2026-11-11 18:42:48.558+00', '2026-11-11 19:22:37.344+00', 'CABC Quequén', 'https://www.bolsadecereales.com', '2026-11-11 19:22:37.321+00', true);


--
-- Data for Name: insumos; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.insumos (id, title, category, brand, description, "technicalSheetUrl", "promotionText", featured, "contactPerson", active, "createdAt", "updatedAt") VALUES ('cc5127ec-03a5-44f4-8099-65e2cdcc7767', 'Semillas de Maíz y Girasol - Campaña 2026/2027', 'Semillas', 'Nidera / Don Mario / ACA', 'Híbridos de alto potencial de rendimiento y estabilidad para la zona de influencia de Adolfo Alsina. Tratamiento profesional de semillas incluido.', NULL, 'Plan Canje Cereal disponible con entrega a cosecha.', true, 'Ing. Agr. Sección Insumos Carhué', true, '2026-11-11 14:41:56.148+00', '2026-11-11 14:41:56.148+00');
INSERT INTO public.insumos (id, title, category, brand, description, "technicalSheetUrl", "promotionText", featured, "contactPerson", active, "createdAt", "updatedAt") VALUES ('672002a2-6327-4cad-9660-48227589988a', 'Fertilizantes Sólidos y Líquidos (MAP, DAP, Urea)', 'Fertilizantes', 'Yara / Profertil', 'Entrega a granel o en big bags en planta de acopio o directo al lote del productor.', NULL, 'Financiación en pesos y dólares con convenios bancarios.', true, 'Mesa Comercial Insumos', true, '2026-11-11 14:41:56.148+00', '2026-11-11 14:41:56.148+00');
INSERT INTO public.insumos (id, title, category, brand, description, "technicalSheetUrl", "promotionText", featured, "contactPerson", active, "createdAt", "updatedAt") VALUES ('2f4ee869-05bf-468f-93f8-8cb8c03df9c1', 'Combustibles y Lubricantes para Maquinaria Agrícola', 'Combustibles y Lubricantes', 'YPF Agro / Elaion', 'Infinia Diesel y Diesel 500 con entrega en chacra a través de camión cisterna propio homologado.', NULL, 'Descuento especial por volumen para socios.', false, 'Sección Combustibles', true, '2026-11-11 14:41:56.149+00', '2026-11-11 14:41:56.149+00');
INSERT INTO public.insumos (id, title, category, brand, description, "technicalSheetUrl", "promotionText", featured, "contactPerson", active, "createdAt", "updatedAt") VALUES ('46d2586f-a4a5-40d8-b1d8-947492d96651', 'Fitosanitarios y Protección de Cultivos', 'Fitosanitarios', 'Bayer / Syngenta / ACA', 'Herbicidas, fungicidas e insecticidas de amplio espectro para control en barbechos y post-emergencia.', NULL, 'Asesoramiento técnico en dosis y recetas agronómicas.', false, 'Ing. Agr. Sección Insumos Carhué', true, '2026-11-11 14:41:56.149+00', '2026-11-11 14:41:56.149+00');


--
-- Data for Name: noticias; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.noticias (id, title, slug, excerpt, content, category, "coverImageUrl", attachments, featured, "publishedAt", active, "createdAt", "updatedAt") VALUES ('8b4846de-edf2-4490-8dab-c463cddb7302', 'Recomendaciones agronómicas para la siembra de gruesa y manejo de barbechos', 'recomendaciones-siembra-gruesa-barbechos', 'El equipo de ingenieros agrónomos de la Cooperativa comparte pautas clave para optimizar la humedad del suelo y la nutrición en maíz y girasol.', 'Ante la cercanía de la ventana óptima de implantación de cultivos de verano, nuestro departamento técnico enfatiza la importancia del monitoreo temprano de plagas y malezas resistentes en lotes destinados a maíz y girasol.

Contamos en nuestra sección Insumos con stock completo de híbridos fiscalizados, fertilizantes arrancadores fosfatados y fitosanitarios con condiciones comerciales preferenciales para asociados a través de nuestro Plan Canje Cereal.', 'Cereales', NULL, '[]', true, '2026-11-08 14:41:56.145+00', true, '2026-11-11 14:41:56.146+00', '2026-11-11 14:41:56.146+00');
INSERT INTO public.noticias (id, title, slug, excerpt, content, category, "coverImageUrl", attachments, featured, "publishedAt", active, "createdAt", "updatedAt") VALUES ('7ad7553a-5a85-4e78-b102-66fc8b246529', 'La Juventud Agraria Cooperativista celebró su plenario anual', 'juventud-agraria-plenario-anual', 'Jóvenes vinculados a la producción agropecuaria debatieron sobre sustentabilidad, nuevas tecnologías y recambio generacional en el campo.', 'El fin de semana pasado se llevó a cabo en las instalaciones de nuestra sede central el Encuentro Anual de la Juventud Agraria. Con la participación de más de 40 jóvenes de Carhué y localidades vecinas, se desarrollaron talleres sobre ganadería de precisión, uso de bioinsumos y el rol transformador del cooperativismo en las comunidades del interior bonaerense.

Felicitamos a todos los participantes por su compromiso con el futuro de nuestra Cooperativa.', 'Comunidad', NULL, '[]', false, '2026-11-04 14:41:56.145+00', true, '2026-11-11 14:41:56.147+00', '2026-11-11 14:41:56.147+00');
INSERT INTO public.noticias (id, title, slug, excerpt, content, category, "coverImageUrl", attachments, featured, "publishedAt", active, "createdAt", "updatedAt") VALUES ('43dd41c5-2b76-4b7d-8692-ddb6d2c6a8b7', 'Nuevos canales de difusión por WhatsApp: Información ágil para el socio', 'nuevos-canales-difusion-whatsapp', 'Sumate a las listas oficiales de la Cooperativa para recibir cotizaciones, informes climáticos y avisos comerciales en tiempo real.', 'Con el objetivo de agilizar y modernizar la comunicación directa con nuestros productores asociados, la Cooperativa Agrícola Ganadera Ltda. de Adolfo Alsina pone en marcha su canal oficial de WhatsApp (GENO).

A través de esta herramienta los socios podrán consultar pizarras de cereales diarias, estado de cuentas corrientes, recordatorios de vencimientos y novedades de remates feria con solo un mensaje desde su teléfono móvil.

Para solicitar el alta en el servicio, solicitamos a los asociados acercarse a la mesa de entradas en San Martín 1000 o contactar al conmutador institucional.', 'Avisos y Servicios', '/api/uploads/GENO_FLYER_100_20250902_1794421784355_e066f736.jpg', '[]', true, '2026-11-11 00:00:00+00', true, '2026-11-11 14:41:56.145+00', '2026-11-11 18:29:46.163+00');


--
-- Data for Name: pizarra_config; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.pizarra_config (id, "syncEnabled", "syncIntervalHours", "autoPublish", "selectedSources", "defaultDestination", "lastSyncAt", "lastSyncStatus", "lastSyncMessage", "stagedQuotes", "cronSecret", "createdAt", "updatedAt") VALUES ('pizarra_settings', true, 6, true, '["CAC Bahía Blanca", "BCR Rosario", "CABC Buenos Aires"]', 'Bahía Blanca', '2026-11-11 19:22:37.321+00', 'success', 'Actualizados 19 granos y creados 0 desde BCR Rosario, CAC Bahía Blanca, CABC Buenos Aires', '[]', 'coop_carhue_pizarra_cron_secret_2026', '2026-11-11 18:40:32.275686+00', '2026-11-11 19:22:37.344+00');


--
-- Data for Name: remates; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.remates (id, title, date, "time", location, auctioneer, category, "headsEstimated", "flyerUrl", "catalogPdfUrl", status, results, observations, active, "createdAt", "updatedAt") VALUES ('3bafc97f-cf2b-414c-a104-7be0bae82551', 'Gran Remate Especial de Fin de Año - Invernada y Cría', '2026-11-23 14:41:56.143+00', '14:30 hs', 'Predio Ferial Carhué', 'Cooperativa Agrícola Ganadera de Carhué', 'Invernada y Cría', 1450, NULL, NULL, 'proximo', '[]', 'Excelente conjunto de terneros marca líquida y vaquillonas preñadas con garantía de preñez de reconocidos rodeos de la zona.', true, '2026-11-11 14:41:56.143+00', '2026-11-11 14:41:56.143+00');
INSERT INTO public.remates (id, title, date, "time", location, auctioneer, category, "headsEstimated", "flyerUrl", "catalogPdfUrl", status, results, observations, active, "createdAt", "updatedAt") VALUES ('70fb3d9e-8d22-4052-93fa-e4ccce73e34b', 'Remate Mensual de Hacienda General y Gordos a Faena', '2026-10-24 14:41:56.143+00', '14:00 hs', 'Predio Ferial Carhué', 'Cooperativa Agrícola Ganadera de Carhué', 'Gordo', 820, NULL, NULL, 'finalizado', '[{"heads": 240, "avgPrice": 2150, "category": "Novillos Gordos Especiales", "maxPrice": 2280, "minPrice": 2050}, {"heads": 190, "avgPrice": 2080, "category": "Vaquillonas Gordas Pesadas", "maxPrice": 2190, "minPrice": 1980}, {"heads": 210, "avgPrice": 1650, "category": "Vacas Consumo y Manufactura", "maxPrice": 1780, "minPrice": 1520}, {"heads": 180, "avgPrice": 1420, "category": "Toros Gordos", "maxPrice": 1580, "minPrice": 1350}]', 'Plaza muy firme con compras activas de frigoríficos regionales.', true, '2026-11-11 14:41:56.144+00', '2026-11-11 14:41:56.144+00');


--
-- Data for Name: roles; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.roles (id, name, label, description, permissions, "isSystem", "createdAt", "updatedAt") VALUES ('role-superadmin', 'superadmin', 'Super Administrador', 'Acceso irrestricto a todos los módulos, gestión de roles y administración del sistema.', '["cereales", "remates", "insumos", "noticias", "secciones", "usuarios", "roles"]', true, '2026-11-11 19:27:16.065514+00', '2026-11-11 19:27:16.065514+00');
INSERT INTO public.roles (id, name, label, description, permissions, "isSystem", "createdAt", "updatedAt") VALUES ('role-admin', 'admin', 'Administrador General', 'Gestión integral de contenidos institucionales y administración de usuarios del equipo.', '["cereales", "remates", "insumos", "noticias", "secciones", "usuarios"]', true, '2026-11-11 19:27:16.065514+00', '2026-11-11 19:27:16.065514+00');
INSERT INTO public.roles (id, name, label, description, permissions, "isSystem", "createdAt", "updatedAt") VALUES ('role-editor-cereales', 'editor_cereales', 'Operador de Granos & Silos', 'Carga diaria de cotizaciones de pizarra y futuros agrícolas.', '["cereales"]', false, '2026-11-11 19:27:16.065514+00', '2026-11-11 19:27:16.065514+00');
INSERT INTO public.roles (id, name, label, description, permissions, "isSystem", "createdAt", "updatedAt") VALUES ('role-editor-hacienda', 'editor_hacienda', 'Operador de Hacienda & Feria', 'Publicación de fechas de remates feria, catálogos y resultados ganaderos.', '["remates"]', false, '2026-11-11 19:27:16.065514+00', '2026-11-11 19:27:16.065514+00');
INSERT INTO public.roles (id, name, label, description, permissions, "isSystem", "createdAt", "updatedAt") VALUES ('role-editor-insumos', 'editor_insumos', 'Asesor Técnico de Insumos', 'Gestión del catálogo agronómico (semillas, fertilizantes, fitosanitarios).', '["insumos"]', false, '2026-11-11 19:27:16.065514+00', '2026-11-11 19:27:16.065514+00');
INSERT INTO public.roles (id, name, label, description, permissions, "isSystem", "createdAt", "updatedAt") VALUES ('role-editor-noticias', 'editor_noticias', 'Comunicación & Prensa', 'Redacción y publicación de noticias institucionales, notas y comunicados.', '["noticias"]', false, '2026-11-11 19:27:16.065514+00', '2026-11-11 19:27:16.065514+00');
INSERT INTO public.roles (id, name, label, description, permissions, "isSystem", "createdAt", "updatedAt") VALUES ('role-editor-secciones', 'editor_secciones', 'Encargado de Sucursales', 'Actualización de horarios, teléfonos y servicios de locales y secciones.', '["secciones"]', false, '2026-11-11 19:27:16.065514+00', '2026-11-11 19:27:16.065514+00');
INSERT INTO public.roles (id, name, label, description, permissions, "isSystem", "createdAt", "updatedAt") VALUES ('role-editor-general', 'editor', 'Editor Multidisciplinario', 'Acceso a edición de contenidos operativos (Cereales, Hacienda, Insumos, Noticias, Secciones).', '["cereales", "remates", "insumos", "noticias", "secciones"]', false, '2026-11-11 19:27:16.065514+00', '2026-11-11 19:27:16.065514+00');


--
-- Data for Name: secciones; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.secciones (id, slug, name, category, schedule, phone, internal, whatsapp, email, address, "contactPerson", promotions, "bannerUrl", "urgentNotice", "urgentNoticeActive", services, active, "createdAt", "updatedAt") VALUES ('5aad2c65-8ed7-4635-b496-1342c9522d44', 'ferreteria', 'Ferretería Industrial & Rural', 'Comercio & Servicios', 'Lunes a Viernes de 08:00 a 12:00 y 15:00 a 19:00 hs. Sábados de 08:00 a 12:00 hs.', '(02936) 430480', '114', '02923-15423214', 'compras.coopcarhue@gmail.com', 'San Martín 1000, Carhué', 'Héctor Pérez / Ezequiel Pérez', '["Cuota Simple en 3 y 6 cuotas fijas", "Condiciones especiales en compras por bulto cerrado"]', '', '', false, '["Herramientas eléctricas y a batería de primera línea", "Máquinas de soldar, amoladoras y compresores", "Línea completa de sanitarios y cañerías termofusión", "Materiales eléctricos homologados e iluminación LED", "Tornillería y fijaciones industriales por mayor y menor", "Pinturas de obra, anticorrosivos y esmaltes industriales"]', true, '2026-11-11 17:56:02.082+00', '2026-11-11 17:56:02.082+00');
INSERT INTO public.secciones (id, slug, name, category, schedule, phone, internal, whatsapp, email, address, "contactPerson", promotions, "bannerUrl", "urgentNotice", "urgentNoticeActive", services, active, "createdAt", "updatedAt") VALUES ('bd89b409-da31-47bf-b13b-b518d81eaea9', 'corralon', 'Corralón de Materiales & Alambrados', 'Comercio & Servicios', 'Lunes a Viernes de 08:00 a 12:00 y 14:00 a 18:00 hs. Sábados de 08:00 a 12:00 hs.', '(02936) 430480', '114', '02923-15420232', 'compras.coopcarhue@gmail.com', 'San Martín 1000, Carhué', 'Héctor Pérez / Ezequiel Pérez', '["Entrega programada en campo y condiciones de pago a cosecha", "Financiación directa con cuenta corriente cooperativa"]', '', '', false, '["Postes de quebracho colorado y caldén estacionado", "Alambres de alta resistencia San Martín y Fortín", "Tranqueras de madera dura y caño estructural", "Molinos de viento y accesorios de bombeo", "Tanques australianos de chapa galvanizada y bebederos", "Chapas para galpones, hierros y mallas para construcción"]', true, '2026-11-11 17:56:02.085+00', '2026-11-11 17:56:02.085+00');
INSERT INTO public.secciones (id, slug, name, category, schedule, phone, internal, whatsapp, email, address, "contactPerson", promotions, "bannerUrl", "urgentNotice", "urgentNoticeActive", services, active, "createdAt", "updatedAt") VALUES ('2581d76e-8be1-4954-866d-bb461e848fd5', 'combustibles', 'Combustibles & Lubricantes PUMA Energy', 'Producción Agropecuaria', 'Lunes a Viernes de 08:00 a 12:00 y 14:00 a 18:00 hs. Despachos y guardias en época de cosecha.', '(02936) 430480', '114', '02923-461786', 'combustibles@cooperativacarhue.com.ar', 'Acceso Av. Colón, Carhué', 'Servicio de Entrega Capilar a Campo', '["Plan Canje Cereal disponible para gasoil y lubricantes", "Precios preferenciales por volumen para asociados"]', '', '', false, '["Distribución directa a campo con camión cisterna propio", "Puma Diesel 500 y Puma Ion Diesel de ultra bajo azufre", "Línea completa de lubricantes Puma para motor y transmisión", "Grasas industriales y fluidos hidráulicos en tambor y balde", "Asesoramiento técnico de rendimiento y análisis de fluidos"]', true, '2026-11-11 17:56:02.086+00', '2026-11-11 17:56:02.086+00');
INSERT INTO public.secciones (id, slug, name, category, schedule, phone, internal, whatsapp, email, address, "contactPerson", promotions, "bannerUrl", "urgentNotice", "urgentNoticeActive", services, active, "createdAt", "updatedAt") VALUES ('cc5259b4-13c6-4513-9bfd-2da54025c765', 'veterinaria', 'Veterinaria & Nutrición Animal', 'Producción Agropecuaria', 'Lunes a Viernes de 08:00 a 12:00 y 15:00 a 19:00 hs. Sábados de 08:00 a 12:00 hs.', '(02936) 430480', '133', '02923-484248', 'braianvete@gmail.com', 'San Martín 1000, Carhué', 'Med. Vet. Braian Alcetegaray', '["Planes sanitarios a medida con financiación de campaña", "Descuentos por compra de núcleos y sales minerales por tonelada"]', '', '', false, '["Asesoramiento veterinario profesional en rodeo y campo", "Vacunas y biológicos bovinos, ovinos y equinos", "Antiparasitarios internos y externos de última generación", "Sales minerales, premezclas y núcleos para feedlot", "Alimentos balanceados y raciones para ganado de carne y leche", "Línea completa para animales de compañía y mascotas"]', true, '2026-11-11 17:56:02.087+00', '2026-11-11 17:56:02.087+00');
INSERT INTO public.secciones (id, slug, name, category, schedule, phone, internal, whatsapp, email, address, "contactPerson", promotions, "bannerUrl", "urgentNotice", "urgentNoticeActive", services, active, "createdAt", "updatedAt") VALUES ('e8c5a2f6-a1e2-4e70-9a1e-fe528df063bd', 'repuestos', 'Repuestos Agrícolas & Automotor', 'Comercio & Servicios', 'Lunes a Viernes de 08:00 a 12:00 y 15:00 a 19:00 hs. Sábados de 08:00 a 12:00 hs.', '(02936) 430480', '114', '02923-15423214', 'compras.coopcarhue@gmail.com', 'San Martín 1000, Carhué', 'Héctor Pérez / Ezequiel Pérez', '["Cuota Simple en 3 y 6 cuotas fijas", "Descuento especial por pago contado o canje cereal"]', '', '', false, '["50 años de experiencia asesorando al productor", "Filtros originales y alternativos Deutz, Perkins, John Deere", "Baterías Moura y Mateo para maquinaria pesada y camionetas", "Correas industriales y agrícolas de alta resistencia", "Rodamientos y retenes SKF y Timken para cosechadoras", "Mangueras hidráulicas y acoples prensados a medida"]', true, '2026-11-11 17:56:02.087+00', '2026-11-11 17:56:02.087+00');
INSERT INTO public.secciones (id, slug, name, category, schedule, phone, internal, whatsapp, email, address, "contactPerson", promotions, "bannerUrl", "urgentNotice", "urgentNoticeActive", services, active, "createdAt", "updatedAt") VALUES ('b39847f2-968c-4da4-8f46-29147144110c', 'planta-silos', 'Planta de Silos & Acondicionamiento', 'Producción Agropecuaria', 'Lunes a Viernes de 08:00 a 12:00 y 14:00 a 18:00 hs. Horario extendido y guardias durante cosecha gruesa y fina.', '(02936) 432673', '120', '02923-15568743', 'camiones.coopcarhue@gmail.com', '27 de Marzo Nº 742, Carhué', 'Pablo Detzel / Jorge Paladino / Guillermo Sequeira', '["Tarifas cooperativas en secada y zarandeo", "Servicio de extracción en silobolsa en lote con 2 extractoras móviles"]', '', '', false, '["70.000 Tn de capacidad estática distribuida en 4 plantas", "Descarga ágil con balanza electrónica de camiones", "Planta Carhué, Arroyo Venado, Erize y Tres Lagunas", "Desvío ferroviario propio para carga directa a puerto", "Laboratorio de muestreo y análisis de calidad instantáneo", "Coordinación logística y despacho directo de camiones"]', true, '2026-11-11 17:56:02.088+00', '2026-11-11 17:56:02.088+00');
INSERT INTO public.secciones (id, slug, name, category, schedule, phone, internal, whatsapp, email, address, "contactPerson", promotions, "bannerUrl", "urgentNotice", "urgentNoticeActive", services, active, "createdAt", "updatedAt") VALUES ('db14f203-f341-45e8-a50b-4f3ffce271dd', 'avalian', 'Avalian Cobertura Médica Integral', 'Comercio & Servicios', 'Lunes a Viernes de 08:00 a 12:00 y 15:00 a 19:00 hs. Sábados de 08:00 a 12:00 hs.', '(02936) 430480', '112', '02923-15431031', 'seguros-acasaludcoop@invertel.com.ar', 'San Martín 1000, Carhué', 'Carlos Enrique Sagasti / Gisela Bagnasco', '["Bonificaciones exclusivas para grupos familiares de asociados", "Planes con derivación de aportes de monotributo y relación de dependencia"]', '', '', false, '["Medicina prepaga nacida del movimiento cooperativo ACA", "Cartilla médica en los mejores centros de salud del país", "Telemedicina y consultas virtuales inmediatas 24 hs", "Amplia red de farmacias con hasta 70% de cobertura", "Atención personalizada y gestión de autorizaciones en Carhué"]', true, '2026-11-11 17:56:02.089+00', '2026-11-11 17:56:02.089+00');
INSERT INTO public.secciones (id, slug, name, category, schedule, phone, internal, whatsapp, email, address, "contactPerson", promotions, "bannerUrl", "urgentNotice", "urgentNoticeActive", services, active, "createdAt", "updatedAt") VALUES ('9c9b4ca8-a9f7-4b49-90be-72d3a1152d6d', 'administracion', 'Administración, Cuentas & Servicios', 'Comercio & Servicios', 'Lunes a Viernes de 08:00 a 17:00 hs (Horario corrido). Sábados cerrado.', '(02936) 430480', '101 / 103 / 105 / 106 / 111', '+54 9 2923 560414', 'contacto@cooperativacarhue.com.ar', 'San Martín 1000, Carhué', 'Cra. Mariana Pronsati / Cr. Mauro Schmidt', '["Consulta de estado de cuenta 24/7 vía Bot GENO de WhatsApp", "Cobranzas de impuestos y servicios por Provincia NET"]', '', '', false, '["Gestión integral de cuentas corrientes agropecuarias y comerciales", "Liquidaciones de compra-venta de cereales y hacienda", "Atención directa a asociados y asesoramiento contable-financiero", "Centro de cobranzas Provincia NET y factura de servicios CLERYSA", "Soporte y vinculación del Portal Socios y Bot GENO"]', true, '2026-11-11 17:56:02.089+00', '2026-11-11 17:56:02.089+00');
INSERT INTO public.secciones (id, slug, name, category, schedule, phone, internal, whatsapp, email, address, "contactPerson", promotions, "bannerUrl", "urgentNotice", "urgentNoticeActive", services, active, "createdAt", "updatedAt") VALUES ('bc030520-75b2-4b78-a5ba-795c4f725edd', 'autoservicio', 'Autoservicio & Panadería Propia', 'Comercio & Servicios', 'Lunes a Viernes de 08:00 a 12:00 y 15:00 a 19:00 hs. Sábados de 08:00 a 12:30 hs.', '(02936) 430480', '116', '02936-15418127', 'autoservicio.coopcarhue@gmail.com', 'San Martín 1000, Carhué', 'Valeria Ricolds', '["Promoción vigente con imagen"]', '/api/uploads/foto-cooperativa-test_1794420223234_675d2189.png', '', false, '["Servicio 1", "Servicio 2"]', true, '2026-11-11 17:56:02.08+00', '2026-11-11 18:03:43.25+00');


--
-- Data for Name: seguros; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.seguros (id, title, branch, provider, description, benefits, "contactAdvisor", active, "createdAt", "updatedAt") VALUES ('d4820a94-e367-4ea9-a957-66e57348046c', 'Seguro Agrícola: Granizo + Viento + Helada', 'Granizo', 'La Segunda Seguros', 'Protección integral para cultivos de fina y gruesa con cobertura inmediata desde emergencia hasta madurez comercial.', '["Indemnización sin deducibles en granizo pleno", "Bonificación especial por paquete multirriesgo", "Pago a cosecha en cereal con exenciones impositivas"]', 'Sección Seguros Carhué', true, '2026-11-11 14:41:56.15+00', '2026-11-11 14:41:56.15+00');
INSERT INTO public.seguros (id, title, branch, provider, description, benefits, "contactAdvisor", active, "createdAt", "updatedAt") VALUES ('75e44c61-68ee-4959-9f23-a2269c012f4c', 'Seguros para Maquinaria y Flota Automotor', 'Automotor', 'La Segunda Seguros', 'Coberturas para tractores, cosechadoras, pulverizadoras y pickups con asistencia mecánica y responsabilidad civil agropecuaria.', '["Auxilio mecánico 24hs en caminos rurales", "Reposición de cubiertas por rotura en labor", "Cobertura de daños por vuelco o incendio en lote"]', 'Sección Seguros Carhué', true, '2026-11-11 14:41:56.151+00', '2026-11-11 14:41:56.151+00');
INSERT INTO public.seguros (id, title, branch, provider, description, benefits, "contactAdvisor", active, "createdAt", "updatedAt") VALUES ('6a465b74-64a8-412f-a7b9-7dccc14fe51d', 'Riesgos del Trabajo (ART) Rural y Agroindustrial', 'ART', 'La Segunda ART', 'Cobertura legal y asistencial obligatoria para personal rural permanente y temporario en labores de cosecha y hacienda.', '["Centro de atención médica inmediata regional", "Asesoramiento en prevención y seguridad e higiene", "Gestión simplificada de altas y bajas laborales"]', 'Sección Seguros Carhué', true, '2026-11-11 14:41:56.151+00', '2026-11-11 14:41:56.151+00');


--
-- Data for Name: users; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.users (id, username, email, "passwordHash", name, role, "createdAt", "updatedAt", active, "lastLoginAt") VALUES ('0d872430-1d5f-4d94-bde3-1460c6f4487a', 'admin', 'admin@cooperativacarhue.com.ar', '$2a$10$iKNUxS01PlCWpcYKUwfw.uXIggtvIItH/twME7WhNEALHdFR1BJYC', 'Administración Carhué', 'superadmin', '2026-11-11 14:41:56.13+00', '2026-11-11 19:38:36.513+00', true, '2026-11-11 19:38:36.513+00');


--
-- Name: cereales cereales_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.cereales
    ADD CONSTRAINT cereales_pkey PRIMARY KEY (id);


--
-- Name: insumos insumos_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.insumos
    ADD CONSTRAINT insumos_pkey PRIMARY KEY (id);


--
-- Name: noticias noticias_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.noticias
    ADD CONSTRAINT noticias_pkey PRIMARY KEY (id);


--
-- Name: noticias noticias_slug_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.noticias
    ADD CONSTRAINT noticias_slug_key UNIQUE (slug);


--
-- Name: pizarra_config pizarra_config_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.pizarra_config
    ADD CONSTRAINT pizarra_config_pkey PRIMARY KEY (id);


--
-- Name: remates remates_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.remates
    ADD CONSTRAINT remates_pkey PRIMARY KEY (id);


--
-- Name: roles roles_name_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.roles
    ADD CONSTRAINT roles_name_key UNIQUE (name);


--
-- Name: roles roles_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.roles
    ADD CONSTRAINT roles_pkey PRIMARY KEY (id);


--
-- Name: secciones secciones_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.secciones
    ADD CONSTRAINT secciones_pkey PRIMARY KEY (id);


--
-- Name: secciones secciones_slug_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.secciones
    ADD CONSTRAINT secciones_slug_key UNIQUE (slug);


--
-- Name: seguros seguros_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.seguros
    ADD CONSTRAINT seguros_pkey PRIMARY KEY (id);


--
-- Name: users users_email_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_email_key UNIQUE (email);


--
-- Name: users users_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_pkey PRIMARY KEY (id);


--
-- Name: users users_username_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_username_key UNIQUE (username);


--
-- Name: idx_cereales_active; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_cereales_active ON public.cereales USING btree (active);


--
-- Name: idx_cereales_crop; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_cereales_crop ON public.cereales USING btree (crop);


--
-- Name: idx_cereales_date; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_cereales_date ON public.cereales USING btree (date);


--
-- Name: idx_insumos_active; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_insumos_active ON public.insumos USING btree (active);


--
-- Name: idx_insumos_category; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_insumos_category ON public.insumos USING btree (category);


--
-- Name: idx_noticias_active_published; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_noticias_active_published ON public.noticias USING btree (active, "publishedAt" DESC);


--
-- Name: idx_noticias_featured; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_noticias_featured ON public.noticias USING btree (featured);


--
-- Name: idx_noticias_slug; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_noticias_slug ON public.noticias USING btree (slug);


--
-- Name: idx_remates_active; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_remates_active ON public.remates USING btree (active);


--
-- Name: idx_remates_date; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_remates_date ON public.remates USING btree (date);


--
-- Name: idx_remates_results; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_remates_results ON public.remates USING gin (results);


--
-- Name: idx_remates_status; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_remates_status ON public.remates USING btree (status);


--
-- Name: idx_roles_name; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_roles_name ON public.roles USING btree (name);


--
-- Name: idx_secciones_active; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_secciones_active ON public.secciones USING btree (active);


--
-- Name: idx_secciones_slug; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_secciones_slug ON public.secciones USING btree (slug);


--
-- Name: idx_seguros_active; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_seguros_active ON public.seguros USING btree (active);


--
-- Name: idx_seguros_branch; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_seguros_branch ON public.seguros USING btree (branch);


--
-- Name: idx_users_active; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_users_active ON public.users USING btree (active);


--
-- Name: idx_users_email; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_users_email ON public.users USING btree (email);


--
-- Name: idx_users_role; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_users_role ON public.users USING btree (role);


--
-- Name: idx_users_username; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_users_username ON public.users USING btree (username);


--
-- PostgreSQL database dump complete
--

-- \unrestrict QhGkfbTvkcoPvTMnrctA4zXq9BIQmtiins0AIWUqN7Q4exAO79TX7wMiwtg694p

