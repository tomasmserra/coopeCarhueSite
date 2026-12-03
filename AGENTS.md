# REGLAMENTO TÉCNICO & MANIFIESTO DE DISEÑO INVIOLABLE
**Cooperativa Agrícola Ganadera Ltda. de Adolfo Alsina · Carhué**
*Documento de Normas Obligatorias para Agentes de IA y Desarrolladores*

---

## 1. PROPÓSITO Y ÁMBITO DE APLICACIÓN

Este documento establece las **reglas no negociables** de arquitectura, diseño visual, accesibilidad (WCAG 2.1 AA), rendimiento web (Core Web Vitals) y SEO técnico para el desarrollo y mantenimiento del portal de la **Cooperativa Agrícola Ganadera Ltda. de Adolfo Alsina - Carhué**.

> [!IMPORTANT]
> **MANDATO INVIOLABLE PARA AGENTES DE IA:**
> Cualquier agente de IA (Antigravity, Cursor, Claude Code, Copilot, etc.) o desarrollador humano que genere, edite o refactorice código en este repositorio **DEBE cumplir con este reglamento al 100%**. Cualquier cambio que rompa la regla de Zero-JS en páginas públicas, introduzca emojis en la interfaz, utilice colores fuera de la paleta oficial o degrade la accesibilidad será rechazado.

---

## 2. MANIFIESTO DE DISEÑO INSTITUCIONAL

### 2.1. Filosofía Visual y Personalidad de Marca
Fundada en 1948, la Cooperativa representa la unión, el esfuerzo y la solvencia del campo en Carhué y toda la región de Adolfo Alsina.
- **Solidez y Confiabilidad:** Diseño estructurado, sobrio, limpio y de alta legibilidad, que transmite respaldo financiero y seriedad institucional.
- **Cercanía y Pertenencia Agropecuaria:** Comunicación directa con el productor agropecuario, sus familias y la comunidad local.
- **Elegancia y Modernidad:** Estética contemporánea inspirada en las mejores prácticas de portales agro-industriales internacionales (bento grids, tipografía jerárquica, alta densidad informativa en pizarras de mercado, micro-interacciones sutiles mediante CSS puro).

---

### 2.2. REGLA INVIOLABLE 1: Política Absoluta de Cero Emojis (Zero-Emoji Policy)
> [!CAUTION]
> **ESTÁ TERMINANTEMENTE PROHIBIDO EL USO DE EMOJIS (🌾, 🐂, 📍, 📞, 💬, 🏢, etc.) EN EL CÓDIGO FUENTE, COMPONENTES O INTERFACES DE USUARIO.**

- **Justificación:** Los emojis no representan la imagen de solidez, sobriedad y elegancia técnica requerida por una institución cooperativa con más de 75 años de trayectoria. Además, su renderizado varía arbitrariamente según el sistema operativo (iOS, Android, Windows, Linux) y generan problemas de accesibilidad con lectores de pantalla.
- **Estándar Requerido:** Toda iconografía debe ser implementada mediante **vectores SVG limpios, semánticos y optimizados**:
  - Trazo consistente (stroke width de 1.5px o 2px).
  - Escala responsiva estándar (`w-4 h-4`, `w-5 h-5`, `w-6 h-6`, etc.).
  - Semántica accesible: `aria-hidden="true"` para íconos decorativos o `<title>` cuando aporten significado autónomo.
  - Se debe utilizar el componente unificado `Icon.astro` o SVG nativo en línea.

---

### 2.3. REGLA INVIOLABLE 2: Paleta Cromática Oficial (Design Tokens)
Todos los estilos deben utilizar **exclusivamente** los tokens institucionales definidos en el Manual de Marca oficial (Octubre 2026). Está prohibido utilizar valores hexadecimales arbitrarios en clases de Tailwind (ej. `bg-[#123456]`):

| Token Tailwind | Código HEX | Nombre Institucional | Uso y Rol Semántico |
| :--- | :--- | :--- | :--- |
| `brand-primary` | `#083B80` | **Azul Institucional** | Encabezados principales, barras de navegación, botones primarios, identidad institucional. |
| `brand-deep` | `#0A2E67` | **Azul Profundo** | Pie de página (footer), bloques de alto contraste, tarjetas premium, títulos de máximo impacto. |
| `brand-sky` | `#29ABE2` | **Celeste Institucional** | Acentos interactivos, enlaces activos, líneas de onda decorativas, estados focus/hover. |
| `brand-pale` | `#9ED8F5` | **Celeste Claro** | Badges suaves, acentos secundarios en olas, fondos de apoyo y estados hover secundarios. |
| `brand-white` | `#FFFFFF` | **Blanco Puro** | Fondo principal en modo claro, texto invertido de alto contraste sobre fondos oscuros. |
| `brand-wash` | `#EFF8FC` | **Fondo Suave / Wash** | Fondos de secciones alternadas, bandas de pizarra, cabeceras de tablas. |
| `brand-ink` | `#102D50` | **Tinta / Texto Principal** | Color principal de textos de lectura, subtítulos oscuros y párrafos (contraste > 12:1). |
| `brand-slate` | `#405F77` | **Gris Pizarra / Secundario** | Metadatos, fechas, bajadas de artículos, etiquetas secundarias (contraste > 4.5:1). |
| `brand-border` | `#CFE2ED` | **Borde Institucional** | Divisores de grilla, bordes de tarjetas, líneas sutiles de separación. |

#### Acentos Agropecuarios Oficiales (Extraídos del Emblema Canónico):
- `brand-gold` / `#E4C025`: Espiga de trigo, distinciones y advertencias comerciales.
- `brand-green` / `#6BB035`: Verde campo / pampa, indicadores de subas de cotización o estados activos.

---

### 2.4. REGLA INVIOLABLE 3: Uso y Preservación de Emblemas de Marca
El escudo oficial representa la espiga de trigo, la cabeza vacuna, los silos y los dos pinos del cooperativismo:
1. **Versión Color:** `/assets/brand/logo-coop-color.png` → Aplicar exclusivamente sobre fondos blancos o claros (`brand-white`, `brand-wash`, `brand-pale`).
2. **Versión Blanca Negativa:** `/assets/brand/logo-coop-blanco.png` → Aplicar exclusivamente sobre fondos oscuros (`brand-primary`, `brand-deep`).
3. **Versión Monocromática Negra:** `/assets/brand/logo-coop-negro.png` → Para documentos imprimibles o reportes en escala de grises.
4. **Área de Reserva & Proporción:** Mantener siempre el aspecto cuadrado/circular original con un margen de seguridad equivalente al alto del texto perimetral. **Nunca estirar ni deformar.**

---

### 2.5. REGLA INVIOLABLE 4: Motivo Visual de Ondas Institucionales (Brand Waves)
El diseño incorpora las curvas dobles institucionales (presentes en la portada y remates del manual de marca), que evocan:
- Las ondulaciones del horizonte pampeano y los surcos de siembra.
- El agua y las olas características de Carhué y la Laguna Epecuén.
- **Implementación:** Se realizan a través del componente `BrandWave.astro` mediante vectores SVG puros, sin imágenes rasterizadas, garantizando un peso de 0 KB de carga externa.

---

### 2.6. REGLA INVIOLABLE 5: Tipografía Oficial y Jerarquías
- **Familia Primaria:** `Myriad Variable` / `Myriad Pro` con fallback a la pila del sistema (`system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif`).
- **Escala de Jerarquía:**
  - **Titulares H1:** `text-3xl` a `text-6xl`, `font-extrabold`, leading apretado (`leading-[1.1]`).
  - **Titulares H2:** `text-2xl` a `text-4xl`, `font-extrabold` / `font-bold`.
  - **Subtítulos H3 y Cards:** `text-lg` a `text-xl`, `font-bold`.
  - **Eyebrows / Antetítulos:** `text-xs`, `font-bold`, `uppercase`, `tracking-widest`, color `brand-primary` o `brand-sky`.
  - **Cuerpo de Texto:** `text-sm` a `text-base`, `font-normal` o `font-medium`, `leading-relaxed`, color `brand-ink`.

---

## 3. ESPECIFICACIÓN TÉCNICA DE LA ETAPA 1 (CORE WEB VITALS, SSR & ACCESIBILIDAD)

### 3.1. Regla Inviolable de Zero-JS en Rutas Públicas
- **Rutas Públicas (`src/pages/*.astro`):** Deben compilar a **100% HTML y CSS estático**.
- **Prohibición:** Queda prohibido el uso de directivas de hidratación de componentes cliente (`client:load`, `client:visible`, `client:only`, `client:idle`) en páginas públicas.
- **Interacciones de UI:** Menús móviles, acordeones, modales informativos y selectores deben resolverse mediante HTML5 semántico nativo (`<details>/<summary>`, `input:checked + label`, o clases CSS puras de Tailwind).
- **Aislamiento de JavaScript:** El runtime de React y los scripts cliente quedan **cuarentenados exclusivamente** en el panel administrativo (`src/pages/admin/*` y `src/components/admin/*`).

---

### 3.2. Rendimiento Web & Core Web Vitals (LCP, CLS, FCP)
1. **Pre-renderizado Condicional (Hybrid Rendering en Astro 5):**
   - Las páginas estáticas o institucionales sin datos volátiles por segundo **DEBEN** declarar:
     ```astro
     export const prerender = true;
     ```
     Aplica obligatoriamente a:
     - `/institucional`
     - `/contacto`
     - `/seguros`
     - `/insumos`
   - Las páginas dinámicas conectadas a cotizaciones en tiempo real o noticias (`/cereales`, `/hacienda`, `/noticias`, `/index`) se ejecutan vía SSR con streaming de HTML instantáneo.
2. **Optimización de LCP (Largest Contentful Paint):**
   - El logotipo principal del Hero y elementos visuales críticos deben portar los atributos:
     - `fetchpriority="high"`
     - `loading="eager"`
     - `decoding="async"`
     - `width` y `height` explícitos para evitar cálculos de reflujo.
3. **Eliminación Total de CLS (Cumulative Layout Shift = 0):**
   - Todos los contenedores de medios, banners y tablas de cotizaciones deben tener dimensiones o relaciones de aspecto reservadas (`aspect-ratio`, `min-h-[...]`).
   - El ticker de cereales debe inicializarse con espacio de altura fija para evitar saltos de página.
4. **Optimización de FCP (First Contentful Paint):**
   - Los estilos críticos de Tailwind son inyectados de manera limpia por Astro sin hojas de estilo externas bloqueantes.
   - Tipografía con `font-display: swap` y pre-conexión de recursos.

---

### 3.3. Accesibilidad Semántica (WCAG 2.1 Nivel AA)
1. **Estructura de Hitos (Landmarks):**
   - Toda página debe contar con un enlace de salto inicial:
     ```html
     <a href="#main-content" class="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:p-4 focus:bg-brand-primary focus:text-white">
       Saltar al contenido principal
     </a>
     ```
   - Marcado de hitos semánticos: `<header role="banner">`, `<nav aria-label="Navegación principal">`, `<main id="main-content" role="main">`, `<footer role="contentinfo">`.
2. **Contraste de Color:**
   - Cumplir rigurosamente con la relación mínima de 4.5:1 para texto normal y 3:1 para texto de gran tamaño.
   - Prohibido el uso de texto celeste sobre fondo blanco sin el contraste adecuado.
3. **Foco del Teclado:**
   - Todos los elementos interactivos (`<a>`, `<button>`, `<input>`, `<summary>`) deben contar con estados de foco visibles:
     `focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-sky focus-visible:ring-offset-2`.
4. **Tablas de Datos Accesibles:**
   - En `/cereales` y tablas de hacienda, incluir `<caption>` descriptivo, `<th scope="col">` y `<th scope="row">`.

---

### 3.4. SEO Técnico Nativo & Datos Estructurados JSON-LD
Cada página pública servida por `BaseLayout.astro` debe contener:
1. **Metadatos Canónicos y Dinámicos:**
   - `<title>` jerárquico y optimizado (ej. `Pizarra de Cereales Hoy · Cooperativa de Carhué`).
   - `<meta name="description">` específico, informativo y de 140–160 caracteres.
   - `<link rel="canonical" href="...">` con URL absoluta.
2. **OpenGraph & Twitter Card:**
   - `og:title`, `og:description`, `og:image`, `og:url`, `og:site_name`, `og:locale="es_AR"`.
   - `twitter:card="summary_large_image"`.
3. **Esquema Estructurado JSON-LD (Schema.org):**
   - **Global (BaseLayout):** `Organization` / `LocalBusiness` con datos de contacto, geolocalización en Carhué, número de teléfono oficial, CUIT y asociaciones gremiales (A.C.A., La Segunda).
   - **Página de Hacienda (`/hacienda`):** `Event` / `BusinessEvent` para los próximos remates feria (fecha, horario, ubicación física, organizador).
   - **Páginas de Noticias (`/noticias/[slug]`):** `NewsArticle` con título, imagen destacada, fecha de publicación, autor y editor institucional.
   - **Migas de Pan (Breadcrumbs):** Marcado `BreadcrumbList` en todas las subpáginas para enriquecer los resultados de búsqueda en Google.

---

## 4. PREPARACIÓN ARQUITECTÓNICA PARA MODO OSCURO (ETAPA 3)

El sistema se estructura mediante tokens semánticos preparados para la transición transparente a modo oscuro:
- En modo oscuro, el lienzo base (`bg-brand-white`) transiciona a un azul noche profundo institucional (`#061833` / `#0A192F`), reduciendo la fatiga visual en trabajo de campo nocturno.
- El texto principal se mapea a `#F1F5F9` (slate-100) y los bordes a `#1E293B`.
- El color `brand-sky` (`#29ABE2` / `#38BDF8`) actúa como emisor de luz y acento de alta visibilidad sobre superficies oscuras.
- Todos los componentes nuevos deben utilizar tokens semánticos o las variantes `dark:` de Tailwind para permitir la activación sin refactorización.

---

## 5. CHECKLIST DE VERIFICACIÓN PARA NUEVOS DESARROLLOS

Antes de finalizar cualquier tarea o hacer commit, el agente o desarrollador debe verificar:
- [ ] ¿Hay 0 KB de JavaScript cliente en las rutas públicas? (`dist/client` solo contiene chunks administrativos).
- [ ] ¿Se eliminaron todos los emojis Unicode sustituyéndolos por SVGs semánticos?
- [ ] ¿Los colores respetan estrictamente la paleta del Manual de Marca (tokens `brand-*`)?
- [ ] ¿Las páginas estáticas tienen habilitado `export const prerender = true;`?
- [ ] ¿El LCP tiene `fetchpriority="high"` y las imágenes declaran `width` y `height`?
- [ ] ¿Se incluye marcado JSON-LD estructurado válido (Schema.org)?
- [ ] ¿Se incluye el skip link accesible y soporte de navegación por teclado?
- [ ] ¿El comando `npm run build` compila sin advertencias ni errores?
