# Manual de Marca & Lineamientos de Identidad Visual
**Cooperativa Agrícola Ganadera Ltda. de Adolfo Alsina · Carhué**
*Edición Oficial · Octubre 2026*

---

## 1. Identidad Esencial & Filosofía Visual

La comunicación de la **Cooperativa Agrícola Ganadera Ltda. de Adolfo Alsina - Carhué** prioriza una presencia institucional sólida, confiable y cercana:
- **Jerarquía clara:** Titulares contundentes, textos legibles y espaciados armónicos.
- **Pertenencia regional y agropecuaria:** Conexión con los productores, asociados y la comunidad de Carhué y la región.
- **Lenguaje cromático definido:** Basado estrictamente en azul institucional, azul profundo, celeste, celeste claro y blanco.

---

## 2. Paleta Cromática Institucional (Design Tokens)

Todos los componentes, plantillas y hojas de estilo deben emplear **únicamente** las siguientes variables y clases semánticas registradas en Tailwind CSS. Está estrictamente prohibido el uso de valores hexadecimales arbitrarios fuera de esta configuración.

| Nombre Token | Variable Tailwind | Código HEX | Rol y Aplicación |
| :--- | :--- | :--- | :--- |
| **Azul Institucional** | `brand-primary` / `brand-blue` | `#083B80` | Encabezados principales, botones primarios, fondos corporativos, barras de navegación. |
| **Azul Profundo** | `brand-deep` | `#0A2E67` | Pie de página (footer), bloques destacados de alto impacto, títulos de máximo peso. |
| **Celeste** | `brand-sky` | `#29ABE2` | Acentos interactivos, líneas de onda decorativas, estados activos, enlaces destacados. |
| **Celeste Claro** | `brand-pale` | `#9ED8F5` | Fondos suaves de tarjetas, badges de estado, acento secundario de olas. |
| **Blanco** | `brand-white` | `#FFFFFF` | Fondos limpios de lectura, texto invertido sobre azul institucional o profundo. |
| **Fondo Suave** | `brand-wash` | `#EFF8FC` | Fondos de sección alternados, tablas, bandas de cotización. |
| **Tinta / Texto Principal**| `brand-ink` | `#102D50` | Color primario para texto de párrafos y títulos oscuros. |
| **Texto Secundario** | `brand-slate` | `#405F77` | Metadatos, fechas, bajadas de artículos y textos de apoyo. |
| **Borde Institucional** | `brand-border` | `#CFE2ED` | Bordes de tarjetas, divisores y grillas de servicios. |

---

## 3. Tipografía Oficial

- **Familia Primaria:** `Myriad Variable` / `Myriad Pro` (con degradación a familias sans-serif del sistema: `-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif`).
- **Jerarquías tipográficas:**
  - **Titulares:** Bold / Heavy (`font-bold` / `font-extrabold`)
  - **Subtítulos y destacados:** Semibold / Bold (`font-semibold` / `font-bold`)
  - **Cuerpo y lectura continua:** Regular / Medium (`font-normal` / `font-medium`)

---

## 4. Emblema y Logotipo Oficial

El emblema representa la integración del campo, la agricultura (espiga de trigo), la ganadería (cabeza de vacuno), los silos/montes y el cooperativismo bajo la leyenda circular:
**"COOP. AGRÍCOLA GANADERA LTDA. DE ADOLFO ALSINA · CARHUÉ"**

### Variantes Canónicas:
1. **Versión Principal a Color:**
   - Ubicación: `/public/assets/brand/logo-coop-color.png`
   - Uso: Sobre fondos claros (blanco, `brand-wash`, `brand-pale`).
2. **Versión Negativa / Blanco:**
   - Ubicación: `/public/assets/brand/logo-coop-blanco.png`
   - Uso: Sobre fondos oscuros (`brand-primary`, `brand-deep`).
3. **Versión Monocromática Negra:**
   - Ubicación: `/public/assets/brand/logo-coop-negro.png`
   - Uso: Documentación administrativa, remates blanco y negro o impresión monocromática.

### Reglas de Integridad del Logotipo (No negociables):
- **Proporción fija:** Nunca deformar, estirar horizontal ni verticalmente el isotipo ni el logotipo.
- **Área de reserva:** Mantener un margen mínimo de seguridad equivalente a la altura de la palabra "CARHUÉ" alrededor de la pieza.
- **Contraste:** Nunca colocar la versión color sobre fondos que dificulten la lectura de los textos perimetrales.
