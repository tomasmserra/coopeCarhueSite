export const filas = ['arriba', 'medio', 'abajo'];
export const columnas = ['izquierda', 'centro', 'derecha'];
export const posiciones = filas.flatMap(fila => columnas.map(col => fila + '-' + col));
export const esPosicion = (key: string) => key === 'posTexto' || key === 'posBotones';

export type Boton = { texto: string; destino: string };
export const maxBotones = 4;

// Los campos de los bloques se guardan como cadenas.
export function botonesDe(valor: string): Boton[] {
  const lista = JSON.parse(valor);
  if (!Array.isArray(lista) || lista.length > maxBotones) throw new Error('Lista de botones inválida');
  return lista.map(b => {
    if (typeof b?.texto !== 'string' || typeof b.destino !== 'string') throw new Error('Botón inválido');
    return { texto: b.texto, destino: b.destino };
  });
}

export function validarBotones(valor: string) {
  return JSON.stringify(botonesDe(valor).map(b => {
    const texto = b.texto.trim();
    const destino = b.destino.trim();
    if (!texto || texto.length > 45 || destino.length > 500 ||
        !/^(?:\/(?!\/)|#.|https?:\/\/[^/]|mailto:.|tel:.)/i.test(destino) ||
        /[\\\s\u0000-\u001f]/.test(destino)) throw new Error('Botón incompleto o enlace inválido');
    new URL(destino, 'https://cooperativacarhue.com.ar');
    return { texto, destino };
  }));
}

// La portada y el editor usan la misma paleta y las mismas escalas.
export const paleta: Record<string, string> = {
  Blanco: '#FFFFFF', 'Celeste claro': '#9ED8F5', Celeste: '#29ABE2',
  Azul: '#083B80', 'Azul profundo': '#0A2E67', Tinta: '#102D50',
};
export const escalas: Record<string, number> = {
  'Pequeño': 0.8, Normal: 1, Grande: 1.2, 'Extra grande': 1.4,
};
export const estilosPortada = {
  tamTitulo: 'Tamaño del título',
  colorTitulo: 'Color del título',
  tamTextos: 'Tamaño de los demás textos',
  colorTextos: 'Color de los demás textos',
  tamBotones: 'Tamaño de los botones',
  fondoBotones: 'Fondo de los botones',
  colorBotones: 'Texto de los botones',
};
export function esEstiloPortada(key: string): key is keyof typeof estilosPortada {
  return Object.hasOwn(estilosPortada, key);
}
export const opcionesPortada = (key: keyof typeof estilosPortada) => key.startsWith('tam') ? escalas : paleta;

export function contrasteBotones(fondo: string, texto: string) {
  if (fondo === 'Panel' || texto === 'Panel') return fondo === texto;
  if (fondo === 'Original' || texto === 'Original') return fondo === texto;
  function luminancia(nombre: string) {
    const rgb = parseInt(paleta[nombre].slice(1), 16);
    const [r,g,b] = [16,8,0].map(shift => {
      const c = ((rgb >> shift) & 255) / 255;
      return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126*r + 0.7152*g + 0.0722*b;
  }
  const a = luminancia(fondo), b = luminancia(texto);
  return (Math.max(a,b) + 0.05) / (Math.min(a,b) + 0.05) >= 4.5;
}

export function variablesSlide(slide: Record<string, string>) {
  return {
    '--escala-titulo': String(escalas[slide.tamTitulo]),
    '--color-titulo': paleta[slide.colorTitulo],
    '--escala-botones': String(escalas[slide.tamBotones]),
    '--fondo-botones': paleta[slide.fondoBotones],
    '--color-botones': paleta[slide.colorBotones],
  };
}

export function variablesPanel(panel: Record<string,string>) {
  return {
    '--tam-titulo': String(escalas[panel.tamTitulo]),
    '--tam-textos': escalas[panel.tamTextos] + 'em',
    '--tono-titulo': paleta[panel.colorTitulo] || 'inherit',
    '--tono-textos': paleta[panel.colorTextos] || 'inherit',
  };
}

// Índices de los rótulos de los seis enlaces fijos de Inicio.
export const textosBotonesPanel = [23, 24, 25, 27, 28, 29];

export function estiloBotonPanel(panel: Record<string,string>, boton: Record<string,string>) {
  const tam = boton.tamBotones === 'Panel' ? panel.tamBotones : boton.tamBotones;
  const colores = boton.fondoBotones === 'Panel' ? panel : boton;
  return {
    personalizado: colores.fondoBotones !== 'Original',
    variables: {
      '--tam-botones': String(escalas[tam]),
      '--panel-fondo': paleta[colores.fondoBotones] || 'unset',
      '--panel-texto': paleta[colores.colorBotones] || 'unset',
    },
  };
}
