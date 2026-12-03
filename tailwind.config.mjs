/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./src/**/*.{astro,html,js,jsx,md,mdx,svelte,ts,tsx,vue}'],
  theme: {
    extend: {
      colors: {
        brand: {
          primary: '#083B80',    // Azul Institucional
          secondary: '#0A2E67',  // Azul Profundo
          deep: '#0A2E67',       // Azul Profundo
          accent: '#29ABE2',     // Celeste Institucional
          sky: '#29ABE2',        // Celeste
          pale: '#9ED8F5',       // Celeste Claro
          white: '#FFFFFF',      // Blanco
          wash: '#EFF8FC',       // Wash / Fondo Suave
          ink: '#102D50',        // Tinta Oscura para Texto
          slate: '#405F77',      // Gris Azulado para Subtítulos
          border: '#CFE2ED',     // Borde Suave Institucional
          // Tokens Nocturnos Institucionales (Etapa 3 / Modo Oscuro)
          dark: {
            canvas: '#061833',    // Azul Noche Carhué
            surface: '#0A2244',   // Superficie de Tarjetas Nocturnas
            elevated: '#0D2E5C',  // Bloques Elevados / Modales
            border: '#153966',    // Borde Nocturno Suave
            text: '#F8FAFC',      // Texto Claro de Alto Contraste
            muted: '#94A3B8',     // Texto Secundario Nocturno
          },
        },
      },
      fontFamily: {
        sans: [
          '"Myriad Variable"',
          '"Myriad Pro"',
          'system-ui',
          '-apple-system',
          'BlinkMacSystemFont',
          '"Segoe UI"',
          'Roboto',
          'Helvetica',
          'Arial',
          'sans-serif',
        ],
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0', transform: 'translateY(4px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        modalIn: {
          '0%': { opacity: '0', transform: 'scale(0.97) translateY(-6px)' },
          '100%': { opacity: '1', transform: 'scale(1) translateY(0)' },
        },
        accordionDown: {
          '0%': { opacity: '0', transform: 'translateY(-6px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        dropdownSlide: {
          '0%': { opacity: '0', transform: 'translateY(-8px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
      },
      animation: {
        'fade-in': 'fadeIn 0.25s cubic-bezier(0.16, 1, 0.3, 1) forwards',
        'modal-in': 'modalIn 0.2s cubic-bezier(0.16, 1, 0.3, 1) forwards',
        'accordion-down': 'accordionDown 0.22s cubic-bezier(0.16, 1, 0.3, 1) forwards',
        'dropdown-slide': 'dropdownSlide 0.2s cubic-bezier(0.16, 1, 0.3, 1) forwards',
      },
    },
  },
  plugins: [],
};
