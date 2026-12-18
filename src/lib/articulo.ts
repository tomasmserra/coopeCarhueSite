import type { JSONContent } from '@tiptap/core';

export const fuentes = ['Arial', 'Georgia', 'Verdana', 'Tahoma', 'Courier New'];
export const tamanos = [12, 14, 16, 18, 20, 24, 28, 32, 36, 42, 48];
export const prefijo = 'articulo:v1:';
const escape = (s: string) => s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');

export function enlaceValido(url: string) {
  return /^(https?:\/\/[^/]|mailto:.|tel:.|\/(?!\/)|#.)/i.test(url) && !/[\s\\\x00-\x1f]/.test(url);
}
export function imagenValida(src: string) {
  return /^\/(assets|api\/uploads)\/[a-zA-Z0-9_./-]+\.(png|jpe?g|webp|gif)$/i.test(src) && !src.includes('..');
}

// El contenido anterior sigue siendo texto, incluso si contiene etiquetas HTML.
export function documento(content: string): JSONContent {
  if (content.startsWith(prefijo)) return JSON.parse(content.slice(prefijo.length));
  return { type:'doc', content:content.replace(/\r\n/g,'\n').split('\n\n').map(text => ({
    type:'paragraph', content:text.split('\n').flatMap((line,i) => [
      ...(i ? [{type:'hardBreak'}] : []), ...(line ? [{type:'text', text:line}] : [])
    ])
  })) };
}

const etiquetas = new Map(Object.entries({
  paragraph:'p', bulletList:'ul', orderedList:'ol', listItem:'li', blockquote:'blockquote',
  codeBlock:'pre', heading:'h2', doc:''
}));
const marcas = new Map(Object.entries({bold:'strong', italic:'em', underline:'u', strike:'s', code:'code'}));

// Solo se generan etiquetas conocidas. Nunca se inserta el HTML recibido del editor.
export function htmlArticulo(content:string) {
  if (typeof content !== 'string' || content.length > 1000000) throw new Error('Artículo demasiado largo');
  const doc = documento(content);
  if (doc?.type !== 'doc') throw new Error('Documento inválido');
  function render(node:JSONContent, depth:number):string {
    if (depth > 30) throw new Error('Demasiados niveles de listas');
    const a = node.attrs || {};
    if (node.type === 'text') {
      let html = escape(node.text || '');
      for (const mark of node.marks || []) {
        const tag = marcas.get(mark.type);
        const m = mark.attrs || {};
        if (tag) html = '<'+tag+'>'+html+'</'+tag+'>';
        if (mark.type === 'link' && typeof m.href === 'string' && enlaceValido(m.href))
          html = '<a href="'+escape(m.href)+'" rel="noopener noreferrer">'+html+'</a>';
        if (mark.type === 'textStyle') {
          const css = [];
          if (fuentes.includes(m.fontFamily)) css.push('font-family:'+m.fontFamily);
          if (tamanos.some(n => n+'px' === m.fontSize)) css.push('font-size:'+m.fontSize);
          if (typeof m.color === 'string' && /^#[a-f0-9]{6}$/i.test(m.color)) css.push('color:'+m.color);
          if (css.length) html = '<span style="'+css.join(';')+'">'+html+'</span>';
        }
      }
      return html;
    }
    if (node.type === 'hardBreak') return '<br>';
    if (node.type === 'horizontalRule') return '<hr>';
    if (node.type === 'image') {
      if (typeof a.src !== 'string' || !imagenValida(a.src)) throw new Error('Usá el botón Imagen para subir la foto');
      const width = [25,50,75,100].includes(a.width) ? a.width : 100;
      return '<img loading="lazy" src="'+a.src+'" alt="'+escape(a.alt || '')+'" style="width:'+width+'%">';
    }
    const tag = node.type === 'heading' && a.level === 3 ? 'h3' : etiquetas.get(node.type || '');
    if (tag === undefined) throw new Error('Bloque desconocido');
    const inner = (node.content || []).map(n => render(n,depth+1)).join('');
    const align = ['left','center','right','justify'].includes(a.textAlign) ? ' style="text-align:'+a.textAlign+'"' : '';
    return tag ? '<'+tag+align+'>'+inner+'</'+tag+'>' : inner;
  }
  return render(doc,0);
}

export function validarArticulo(content:string) {
  const html = htmlArticulo(content);
  if (!html.includes('<img ') && !html.replace(/<[^>]*>/g,'').trim()) throw new Error('Completá el cuerpo del artículo');
  return content;
}
