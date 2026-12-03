# SYSTEM SPECIFICATION & ARCHITECTURAL GUIDELINES
**Cooperativa Agrícola Ganadera de Carhué**

## 1. Project Overview & Scope
- **Target System:** Modern Web Portal & Custom Headless CMS for Cooperativa Agrícola Ganadera de Carhué.
- **Primary Objective:** Ultra-fast, SEO-optimized public site coupled with an authenticated, responsive administrative dashboard for dynamic content management (Cereales, Hacienda/Remates, Insumos, Seguros, Noticias/Pizarra).

## 2. Core Technology Stack
- **Runtime & Language:** Node.js (v20+ LTS), TypeScript (Strict mode enabled)
- **Meta-Framework:** Astro (v4+/v5), Output: `server` (SSR / Hybrid mode) using `@astrojs/node` standalone adapter
- **Build Engine:** Vite (Native Astro pipeline)
- **Styling Engine:** Tailwind CSS (Utility-first, strictly scoped to design tokens and brand guidelines)
- **Interactive UI Layer:** React (v18+), Restricted strictly to Astro Islands (`client:only="react"` / `client:visible`)
- **Database & ODM:** MongoDB (v6+) / Mongoose. Self-hosted locally via Docker Compose; Mongoose singleton connection pattern.
- **Auth & Security:** JWT (`jsonwebtoken`) + `bcryptjs`, HTTP-only cookies, SameSite enforcement, stateless session handling.
- **Asset Storage:** Local File System (`/uploads`), Managed via Node fs streaming, static file serving via server middleware.

## 3. Architecture & Boundary Rules
- **Separation of Concerns (Islands Architecture):**
  - **Public Routes (`src/pages/*.astro`):** Must remain 100% Zero-JS by default. Render semantic HTML/CSS via server-side execution. Do NOT hydrate unnecessary client JavaScript on public views.
  - **Admin Routes (`src/pages/admin/*.astro`):** Host interactive React applications (`src/components/admin/**/*.tsx`) mounted with `client:only="react"`.
  - **API & Backend Layer (`src/pages/api/**/*.ts`):** Standard REST endpoints handling JSON payloads and multipart form-data. Every endpoint must enforce database connection via the `connectDB()` singleton before executing queries. Protected endpoints must validate incoming JWT cookie and reject unauthorized requests with 401 Unauthorized.
  - **Storage & Assets:** Dynamic assets (flyers, catalogs, news photos) must be written to `/uploads`. Static brand assets (official logos, institutional icons) must reside untouched in `/public/assets/brand/`.

## 4. INVIOLABLE RULES & COMPLIANCE CONSTRAINTS
- **Rule 1: Strict Brand Identity Adherence (NON-NEGOTIABLE):** All colors, typefaces, logotypes, and spacing must strictly derive from `brand-guidelines.md` and `brand.json`. No arbitrary Tailwind hexes in layouts.
- **Rule 2: Zero-JS Overhead on Public Pages:** Public routes compile to pure HTML/CSS without client JS hydration.
- **Rule 3: Database & Connection Integrity:** Single Mongoose connection singleton in `src/lib/db.ts`. Schemas enforce strict types and timestamps.
- **Rule 4: Self-Contained Deployment Portability:** No third-party SaaS cloud lock-in (Firebase, Supabase, Cloudinary, AWS S3). Runs locally with Docker and standard Node.js.
