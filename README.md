# Cooperativa Agrícola Ganadera Ltda. de Adolfo Alsina (Carhué)
### Portal Web Institucional & Headless CMS Autogestionable

[![Astro](https://img.shields.io/badge/Astro-5.4-BC52EE?style=flat-square&logo=astro&logoColor=white)](https://astro.build)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.7-3178C6?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![React](https://img.shields.io/badge/React-18.3-61DAFB?style=flat-square&logo=react&logoColor=black)](https://react.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3.4-38B2AC?style=flat-square&logo=tailwind-css&logoColor=white)](https://tailwindcss.com/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-16-4169E1?style=flat-square&logo=postgresql&logoColor=white)](https://www.postgresql.org/)
[![Node.js](https://img.shields.io/badge/Node.js-20+_LTS-339933?style=flat-square&logo=node.js&logoColor=white)](https://nodejs.org/)
[![Docker](https://img.shields.io/badge/Docker-Ready-2496ED?style=flat-square&logo=docker&logoColor=white)](https://www.docker.com/)

---

## 🌾 1. Descripción del Proyecto

Este proyecto es la plataforma digital oficial de la **Cooperativa Agrícola Ganadera Ltda. de Adolfo Alsina**, con sede en **Carhué, Provincia de Buenos Aires**.

Ha sido concebido para modernizar la comunicación institucional con los productores agropecuarios asociados, permitiendo el acceso inmediato y en tiempo real a cotizaciones de cereales, carteleras de remates feria de hacienda, catálogo de insumos, seguros agropecuarios y noticias institucionales.

La plataforma se compone de dos subsistemas integrados en una arquitectura moderna:
1. **Portal Web Público (SSR - Zero JS):** Rápido, accesible, optimizado para conexiones rurales y motores de búsqueda (SEO).
2. **Headless CMS & Panel Administrativo (`/admin`):** Interfaz interactiva y moderna construida con React Islands para la gestión dinámica de contenidos por parte del personal de la cooperativa.

---

## ⚡ 2. Principios Arquitectónicos

- **Arquitectura de Islas (Islands Architecture):** El portal público se renderiza 100% en el servidor (SSR) sin enviar JavaScript al cliente de forma innecesaria (**Zero-JS Overhead**). El JavaScript de React se reserva exclusivamente para las pantallas del panel administrativo (`client:only="react"`).
- **Adherencia Estricta a la Identidad de Marca:** Todo el diseño, paletas de colores, tipografías y espaciados derivan rigurosamente del **Manual de Marca Oficial de la Cooperativa**:
  - `Azul Marino Principal`: `#083b80`
  - `Azul Profundo`: `#0a2e67`
  - `Celeste Institucional`: `#29abe2`
  - `Celeste Claro`: `#9ed8f5`
  - `Tipografía`: Myriad Pro / Sans-Serif moderna
- **Portabilidad y Soberanía Tecnológica:** Sin dependencia de servicios cloud propietarios pagos (Firebase, Supabase, Cloudinary, AWS S3). La base de datos corre sobre PostgreSQL 16 local/Docker con soporte JSONB nativo para datos semiestructurados y los archivos multimedia se gestionan en disco mediante streaming seguro.
- **Seguridad Robusta:** Autenticación de sesiones mediante JSON Web Tokens (JWT) almacenados en cookies HTTP-only con atributos `SameSite=Lax`, contraseñas cifradas con `bcryptjs`, y sanitización de nombres de archivo y tipos MIME.

---

## 🎯 3. Módulos y Funcionalidades

### 📈 Pizarra de Cereales en Tiempo Real
- Cotizaciones diarias de granos (Trigo Pan, Maíz, Soja, Girasol, Cebada Cervecera y Forrajera).
- Cotizaciones de mercados a término / futuros (USD).
- Puerto y destino de entrega (Bahía Blanca, Necochea, Rosario).
- Porcentaje de variación diaria y condición comercial.
- Ticker dinámico en la cabecera del portal.

### 🐂 Remates de Hacienda & Ganadería
- Cartelera de próximos remates feria con fecha, hora, predio ferial, martillero y estimación de cabezas.
- Detalle de categorías (Gordo, Invernada y Cría, Reproductores).
- Descarga de catálogos y órdenes de venta en PDF.
- Archivo histórico de remates finalizados con desglose de precios mínimos, máximos y promedios por categoría.

### 📦 Insumos & Agroquímicos
- Catálogo comercial de semillas (maíz, girasol, trigo, soja), fertilizantes, combustibles YPF Agro y fitosanitarios.
- Indicadores de promociones especiales y **Plan Canje Cereal**.
- Botones de contacto directo a la sección técnica agronómica.

### 🛡️ Seguros La Segunda
- Detalle de coberturas agropecuarias (Granizo, Helada, Viento, Multirriesgo).
- Seguros para flota automotor y maquinaria agrícola (tractores, cosechadoras).
- Cobertura de ART Rural y asesoramiento personalizado.

### 📰 Noticias, Comunicados y Servicios al Socio
- Artículos informativos, novedades técnicas y comunicados de Consejo de Administración.
- Difusión del canal oficial de WhatsApp institucional (**GENO**).
- Secciones para Juventud Agraria y Grupo de Damas Cooperativistas.

### 🔐 Panel Administrativo CMS (`/admin`)
- Autenticación segura mediante usuario y contraseña con protección contra fuerza bruta.
- Gestión CRUD completa e intuitiva para:
  - Cotizaciones de Cereales
  - Remates y Carga de Resultados
  - Insumos y Promociones
  - Noticias y Artículos
- Subida de archivos con vista previa interactiva.

---

## 💻 4. Stack Tecnológico

| Capa | Tecnología | Propósito |
| :--- | :--- | :--- |
| **Framework** | [Astro v5](https://astro.build) | Generación híbrida SSR y enrutamiento |
| **Adaptador** | `@astrojs/node` | Servidor Node.js standalone de alto rendimiento |
| **UI Interactiva** | [React 18](https://react.dev) | Formularios dinámicos y dashboard CMS |
| **Estilos** | [Tailwind CSS 3.4](https://tailwindcss.com) | Diseño responsivo basado en tokens de marca |
| **Iconografía** | [Lucide React](https://lucide.dev) | Iconos vectoriales limpios y modernos |
| **Base de Datos** | [PostgreSQL 16](https://www.postgresql.org/) + `pg` (node-postgres) | Base de datos relacional ACID con soporte JSONB |
| **Autenticación** | `jsonwebtoken` + `bcryptjs` | Firma de tokens JWT y hashing de contraseñas |
| **Lenguaje** | [TypeScript 5.7](https://www.typescriptlang.org/) | Tipado estricto de extremo a extremo |
| **Contenedores** | [Docker & Docker Compose](https://www.docker.com/) | Entorno local de base de datos y Adminer |

---

## 📁 5. Estructura del Directorio

```text
cooperativa-carhue-portal/
├── docker-compose.yml       # Orquestación de PostgreSQL y Adminer
├── package.json             # Dependencias y scripts de ejecución
├── tsconfig.json            # Configuración estricta de TypeScript
├── astro.config.mjs         # Configuración del motor Astro y adapter Node
├── tailwind.config.mjs      # Paleta de colores institucionales y fuentes
├── brand.json               # Tokens JSON de identidad de marca
├── brand-guidelines.md      # Especificaciones del Manual de Marca
├── PROJECT_SPEC.md          # Especificaciones técnicas de arquitectura
├── .env.example             # Plantilla pública de variables de entorno
├── .gitignore               # Exclusiones de control de versiones
│
├── public/                  # Activos estáticos públicos
│   ├── favicon.png          # Favicon institucional
│   └── assets/brand/        # Logotipos oficiales e isotipos vectoriales
│
├── manualMarca/             # Manuales de marca y archivos PDF originales
│
├── uploads/                 # Directorio de subida local de archivos (/uploads)
│   └── .gitkeep
│
├── scripts/
│   └── seed.ts              # Script para poblar la base de datos y crear admin
│
└── src/
    ├── db/                  # DDL oficial de base de datos
    │   └── schema.sql       # Esquema relacional con tablas, índices y constraints
    ├── layouts/             # Plantillas base (HTML semantic, Head, Nav, Footer)
    ├── lib/                 # Utilidades de backend
    │   ├── auth.ts          # Gestión JWT, cookies seguras y hashing bcrypt
    │   ├── db.ts            # Conexión Singleton Pool a PostgreSQL con initSchema
    │   ├── pg-model.ts      # Capa DAO / Query Builder tipado para PostgreSQL
    │   ├── storage.ts       # Manejo seguro del sistema de archivos local
    │   └── data.ts          # Carga de datos con fallback resiliente
    ├── models/              # Modelos tipados de base de datos
    │   ├── User.ts          # Usuarios administradores
    │   ├── Cereal.ts        # Pizarra de cotizaciones
    │   ├── Remate.ts        # Remates de hacienda y resultados
    │   ├── Insumo.ts        # Catálogo de agroinsumos
    │   ├── Noticia.ts       # Artículos y avisos
    │   └── Seguro.ts        # Coberturas de seguros
    ├── components/
    │   ├── public/          # Componentes Astro SSR (Zero-JS)
    │   │   ├── Navbar.astro
    │   │   ├── Hero.astro
    │   │   ├── BrandWave.astro
    │   │   ├── PizarraTicker.astro
    │   │   └── Footer.astro
    │   └── admin/           # Islas React para el CMS (`client:only="react"`)
    │       ├── AdminLayout.tsx
    │       ├── DashboardHome.tsx
    │       ├── CerealesManager.tsx
    │       ├── RematesManager.tsx
    │       ├── InsumosManager.tsx
    │       ├── NoticiasManager.tsx
    │       └── LoginForm.tsx
    └── pages/               # Enrutamiento de Astro
        ├── index.astro      # Portada principal
        ├── cereales.astro   # Pizarra de granos completa
        ├── hacienda.astro   # Remates de hacienda
        ├── insumos.astro    # Insumos y agroquímicos
        ├── seguros.astro    # Seguros La Segunda
        ├── noticias/        # Listado y detalle de artículos ([slug].astro)
        ├── contacto.astro   # Vías de atención y sucursales
        ├── institucional.astro # Historia y Consejo de Administración
        ├── admin/           # Rutas del CMS administrativo
        └── api/             # Endpoints REST protegidos y públicos
```

---

## 🚀 6. Requisitos Previos

Asegúrate de contar con las siguientes herramientas instaladas:

- **Node.js:** Versión `20.x` o superior (LTS recomendada).
- **npm:** Versión `10.x` o superior (incluido con Node.js).
- **Docker & Docker Compose:** Para iniciar PostgreSQL y Adminer localmente de forma inmediata.
- **Git:** Para el control de versiones.

---

## 🛠️ 7. Guía de Instalación y Puesta en Marcha

### Paso 1: Clonar el Repositorio
```bash
git clone https://github.com/elenoMariano/cooperativa-carhue-portal.git
cd cooperativa-carhue-portal
```

### Paso 2: Instalar Dependencias
```bash
npm install
```

### Paso 3: Configurar Variables de Entorno
Copia la plantilla de variables de entorno:
```bash
cp .env.example .env
```
Edita `.env` con los valores correspondientes. Para desarrollo local puedes mantener los valores por defecto.

### Paso 4: Levantar la Base de Datos con Docker
Ejecuta Docker Compose para iniciar PostgreSQL y la consola web de administración:
```bash
docker compose up -d postgres
```
Esto iniciará:
- **PostgreSQL 16:** Escuchando en el puerto `5433` (mapeado a 5432 interno). En una inicialización limpia, el contenedor carga automáticamente el volcado oficial `backup.sql` montado en `/docker-entrypoint-initdb.d/`.
- **Adminer (Opcional):** Interfaz web visual disponible en [http://localhost:8081](http://localhost:8081).

### Paso 5: Replicar o Actualizar Datos Locales
Si la base de datos ya existía o deseas restaurar el estado idéntico del entorno local:
```bash
npm run db:restore
```
*(Alternativamente, para inicializar desde cero con datos programáticos de prueba, puedes ejecutar `npm run db:seed`).*

Para generar un nuevo volcado actualizado y compartirlo con el equipo:
```bash
npm run db:dump
```

### Paso 6: Iniciar el Servidor de Desarrollo
```bash
npm run dev
```

El portal estará disponible inmediatamente en:
- 🌐 **Portal Público:** [http://localhost:4321](http://localhost:4321)
- 🔐 **Panel CMS Administrador:** [http://localhost:4321/admin/login](http://localhost:4321/admin/login)

---

## 🔒 8. Gestión de Secretos y Credenciales

> [!IMPORTANT]
> Los archivos `.env`, `.env.production` y cualquier archivo con credenciales reales están expresamente excluidos de este repositorio en el archivo `.gitignore`.
>
> **Nota para el equipo de desarrollo:** Existe un archivo local confidencial denominado `LOCAL_SECRETS.md` generado en la raíz del entorno de trabajo local que contiene las credenciales de administración, claves JWT y accesos a bases de datos para compartir de forma segura y privada entre los responsables del proyecto.

### Generar una nueva clave JWT segura para Producción:
```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

---

## 📡 9. Referencia de la API REST

Todos los endpoints API responden en formato JSON y residen bajo `/api/*`:

| Método | Endpoint | Acceso | Descripción |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/login` | Público | Autentica usuario y establece cookie JWT |
| `POST` | `/api/auth/logout`| Público | Destruye la cookie de sesión |
| `GET`  | `/api/auth/me`    | Autenticado | Devuelve los datos del usuario en sesión |
| `GET`  | `/api/cereales`   | Público | Lista cotizaciones de la pizarra |
| `POST` | `/api/cereales`   | Admin | Crea un nuevo registro de cotización |
| `PUT`  | `/api/cereales`   | Admin | Actualiza una cotización existente |
| `DELETE`| `/api/cereales`  | Admin | Elimina una cotización |
| `GET`  | `/api/remates`    | Público | Lista remates de hacienda |
| `POST` | `/api/remates`    | Admin | Registra un nuevo remate |
| `PUT`  | `/api/remates`    | Admin | Modifica un remate o actualiza resultados |
| `DELETE`| `/api/remates`   | Admin | Elimina un remate |
| `GET`  | `/api/insumos`    | Público | Obtiene el catálogo de insumos |
| `POST` | `/api/insumos`    | Admin | Crea o actualiza insumos comerciales |
| `GET`  | `/api/noticias`   | Público | Consulta noticias publicadas |
| `POST` | `/api/noticias`   | Admin | Publica o actualiza una noticia |
| `POST` | `/api/upload`     | Admin | Sube un archivo o imagen local a `/uploads` |

---

## 📦 10. Compilación y Despliegue en Producción

### Generar Build de Producción:
```bash
npm run build
```

El resultado se compila en el directorio `dist/`:
- `dist/server/`: Código del servidor Node.js SSR.
- `dist/client/`: Activos estáticos minificados (CSS, imágenes, JS de las islas).

### Iniciar el Servidor en Producción:
```bash
npm start
```

### Ejecución con PM2 (Opcional):
```bash
npm install -g pm2
pm2 start ./dist/server/entry.mjs --name "coop-carhue-portal"
```

---

## 📜 11. Scripts Disponibles en `package.json`

| Comando | Acción |
| :--- | :--- |
| `npm run dev` | Inicia el servidor de desarrollo en modo caliente (Hot Reload) |
| `npm run build` | Compila el proyecto completo para producción |
| `npm run start` | Ejecuta el servidor Node.js de producción compilado |
| `npm run preview`| Previsualiza el build localmente |
| `npm run db:seed` | Ejecuta el script TypeScript para sembrar la base de datos |

---

## 🏛️ 12. Créditos & Contacto Institucional

**Cooperativa Agrícola Ganadera Ltda. de Adolfo Alsina**  
- **Sede Central:** San Martín 1000, Carhué (B6430), Buenos Aires, Argentina.  
- **Conmutador:** (02936) 430480 / 430481  
- **Sitio Web:** [https://www.cooperativacarhue.com.ar](https://www.cooperativacarhue.com.ar)  

*Desarrollado con orgullo para potenciar la producción y el cooperativismo agropecuario.*
