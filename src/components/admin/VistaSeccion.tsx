import { integrantesDe } from '@/lib/integrantes';
import { botonesDe, variablesSlide, variablesPanel, estiloBotonPanel } from '@/lib/portada';
import { cssOrden, editorOrden, habilitarListas, type Actions } from './orden-visual';
import React, { useEffect, useRef, useState } from 'react';

export type Groups = Record<string, Record<string, string>[]>;
type Props = Omit<Actions, 'edit'> & {
  edit: (at:number, keys:string[]) => void;
  slug: string;
  data: Groups;
  selected: string;
  catalogOnly: boolean;
  branch: object;
  onSelect: (key: string, link?: string) => void;
  moveItem: (name: string, from: number, to: number) => void;
  onAdd: (group: string) => void;
};

const css = `
  body > header, body > footer, astro-dev-toolbar, body > a { display:none !important }
  [data-edit] { cursor:pointer !important; scroll-margin:24px }
  [data-edit]:hover:not(:has([data-edit]:hover)), [data-edit]:focus-visible,
  [data-selected] { outline:2px dashed #29abe2; outline-offset:3px; border-radius:3px }
  [data-selected] { outline-style:solid; box-shadow:0 0 0 4px #29abe233 }
  span[data-edit]:empty:before { content:'Editar'; font-size:12px }
  [data-add] { background:#eff8fc; color:#083b80; padding:12px; border:1px dashed #29abe2;
    border-radius:8px; font:bold 14px sans-serif; margin:14px 0; cursor:pointer; width:100% }
  [data-add]:hover { background:#9ed8f5 }
  [data-mover] { touch-action:none; user-select:none; cursor:grab; align-self:flex-start; display:block; width:fit-content;
    background:#eff8fc; border:1px solid #9ed8f5; color:#083b80; padding:6px 10px; border-radius:6px; font:600 12px system-ui; margin:6px }
  [data-destino] { outline:3px solid #29abe2 !important; outline-offset:-3px !important }
  [data-edit] img { pointer-events:none }
  [data-edit="fondo:0"] { padding-top:60px }
  [data-editar-fondo] { position:absolute; top:12px; right:16px; z-index:20;
    background:white; color:#083b80; border:1px solid #9ed8f5; border-radius:6px;
    padding:8px 12px; font:600 12px system-ui; cursor:pointer }
  [data-editar-fondo]:hover { background:#eff8fc }
`;

function prepare(doc: Document, only: boolean) {
  const style = doc.createElement('style');
  style.textContent = css + cssOrden;
  doc.head.append(style);
  const main = doc.querySelector('main')!;
  for (const el of doc.querySelectorAll('body > *')) {
    if (!el.contains(main)) el.setAttribute('hidden', '');
  }
  if (only) main.querySelectorAll('[data-edit]:not([data-edit^="catalogo:"])').forEach(el => el.removeAttribute('data-edit'));
  main.querySelectorAll<HTMLElement>('[data-edit]').forEach(el => {
    el.tabIndex = 0;
    el.title = 'Editar';
  });
  const panel = main.querySelector('[data-edit="fondo:0"]');
  if (panel) {
    const button = doc.createElement('button');
    button.type = 'button';
    button.dataset.editarFondo = '';
    panel.prepend(button);
  }
  const templates = new Map<string, HTMLElement>();
  function addButton(el: Element, group: string, label: string) {
    const button = doc.createElement('button');
    button.type = 'button';
    button.dataset.add = group;
    button.textContent = '+ ' + label;
    el.after(button);
  }
  if (!only) main.querySelectorAll<HTMLElement>('[data-list]').forEach(list => {
    const group = list.dataset.list!;
    if (list.firstElementChild) templates.set(group, list.firstElementChild.cloneNode(true) as HTMLElement);
    const labels: Record<string, string> = {
      contactos: 'Agregar contacto', tarjetas: 'Agregar tarjeta',
      consejo: 'Agregar integrante', consejerosSuplentes: 'Agregar suplente',
    };
    addButton(list, group, labels[group] || 'Agregar bloque');
  });
  const catalog = main.querySelector('[aria-labelledby="catalogo-heading"]');
  if (catalog) addButton(catalog, 'catalogo', 'Agregar insumo');
  return templates;
}

// Siempre usamos nodos de texto. El contenido del borrador nunca se interpreta como HTML.
function paintHero(doc: Document, data: Groups, selected: string) {
  const bg = doc.querySelector<HTMLImageElement>('[data-fondo]');
  if (bg && data.fondo) {
    const src = data.fondo[0].src;
    const button = doc.querySelector('[data-editar-fondo]');
    if (button) button.textContent = 'Editar fondo y estilos';
    const panel = bg.parentElement!;
    for (const [key, value] of Object.entries(variablesPanel(data.fondo[0]))) panel.style.setProperty(key, value);
    panel.querySelectorAll<HTMLAnchorElement>('a[data-edit^="botonesPanel:"]').forEach(link => {
      const index = Number(link.dataset.edit!.split(':')[1]);
      const style = estiloBotonPanel(data.fondo[0], data.botonesPanel[index]);
      link.toggleAttribute('data-personalizado', style.personalizado);
      for (const [key, value] of Object.entries(style.variables)) link.style.setProperty(key, value);
    });
    bg.hidden = !src;
    bg.style.opacity = String(Number(data.fondo[0].opacidad) / 100);
    if (src && bg.getAttribute('src') !== src) bg.src = src;
  }
  const carousel = doc.querySelector<HTMLElement>('[data-carrusel]');
  const article = carousel?.querySelector('article');
  if (!carousel || !article || !data.diapositivas?.length) return;
  const slides = data.diapositivas;
  const index = selected.startsWith('diapositivas:') ? Number(selected.split(':')[1]) : 0;
  const slide = slides[index];
  if (!slide) return;
  if (carousel.childElementCount > 1) carousel.replaceChildren(article);
  carousel.dataset.edit = 'diapositivas:' + index;
  const img = article.querySelector('img')!;
  for (const [key, value] of Object.entries(variablesSlide(slide))) article.style.setProperty(key, value);
  img.hidden = !slide.src;
  img.style.opacity = String(Number(slide.opacidad) / 100);
  if (slide.src && img.getAttribute('src') !== slide.src) img.src = slide.src;
  img.alt = slide.alt;
  const title = article.querySelector('h2')!;
  const buttons = article.querySelector<HTMLElement>('[data-botones]')!;
  // Si comparten fila, el título siempre va antes de los botones.
  for (const [el, pos] of [[title, slide.posTexto], [buttons, slide.posBotones]] as const) {
    el.dataset.pos = pos;
    article.querySelector('[data-fila="' + pos.split('-')[0] + '"]')!.append(el);
  }
  title.textContent = slide.title;
  buttons.replaceChildren(...botonesDe(slide.botones).map(b => {
    const link = doc.createElement('a');
    link.textContent = b.texto || 'Nuevo botón';
    return link;
  }));
  const controls = article.querySelector('[data-controles]') || article.appendChild(doc.createElement('div'));
  controls.setAttribute('data-controles','');
  controls.className = 'flex flex-wrap items-center gap-3';
  controls.replaceChildren(...slides.map((_,i) => {
    const btn = doc.createElement('button');
    btn.dataset.edit = 'diapositivas:' + i;
    btn.textContent = String(i+1);
    btn.className = 'rounded border px-3 py-2' + (index === i ? ' bg-white text-brand-deep' : '');
    return btn;
  }));
  const add = doc.createElement('button');
  add.dataset.add = 'diapositivas';
  add.textContent = '+ Agregar diapositiva';
  controls.append(add);
}

function paint(doc: Document, templates: Map<string, HTMLElement>, { data, branch, selected }: Props) {
  doc.querySelectorAll<HTMLElement>('[data-list]').forEach(list => {
    const group = list.dataset.list!;
    const items = data[group];
    if (!items) return;
    while (list.children.length > items.length) list.lastElementChild!.remove();
    items.forEach((item, i) => {
      let el = list.children[i] as HTMLElement;
      if (!el) {
        el = templates.get(group)?.cloneNode(true) as HTMLElement;
        if (!el) {
          el = doc.createElement('div');
          el.className = 'rounded-xl border border-brand-border p-6';
          for (const name of Object.keys(item)) {
            if (['icon','alt'].includes(name)) continue;
            const field = doc.createElement(name === 'imagen' ? 'img' : 'p');
            if (name !== 'imagen') field.dataset.field = name;
            el.append(field);
          }
        }
        el.tabIndex = 0;
        el.dataset.edit = group + ':' + i;
        el.querySelectorAll('input, label[for]').forEach(node => { node.removeAttribute('id'); node.removeAttribute('for'); });
        list.append(el);
      }
      let grip = el.querySelector<HTMLElement>('[data-mover]');
      if (!grip) {
        grip = doc.createElement('button');
        grip.dataset.mover = '';
        grip.textContent = '⠿ Mover';
        grip.title = 'Arrastrá sobre otro elemento de esta lista';
        el.prepend(grip);
      }
      grip.hidden = items.length < 2;
      if (group === 'directorio') {
        const equipo = el.querySelector('[data-integrantes]');
        equipo?.replaceChildren(...integrantesDe(item.integrantes).map(p => {
          const row = doc.createElement('div');
          row.className = 'py-3 space-y-1 text-xs';
          for (const [key, value] of Object.entries(p)) {
            if (!value) continue;
            const line = doc.createElement(key === 'nombre' ? 'strong' : 'p');
            line.textContent = value;
            if (key === 'nombre') line.className = 'block text-sm';
            if (key === 'email') line.className = 'underline';
            row.append(line);
          }
          return row;
        }));
      }
      el.querySelectorAll<HTMLElement>('[data-field]').forEach(field => {
        const key = field.dataset.field!;
        const value = item[key];
        field.textContent = key === 'address' && value && !/Erize|Espartillar/.test(value) ? value + ' · Carhué' : value || '…';
      });
      el.querySelectorAll<HTMLElement>('[data-optional]').forEach(field => {
        field.style.display = item[field.dataset.optional!] ? '' : 'none';
      });
      if ('imagen' in item) el.querySelectorAll('img').forEach(img => {
        img.hidden = !item.imagen;
        if (item.imagen && img.getAttribute('src') !== item.imagen) img.src = item.imagen;
        img.alt = item.alt;
      });
    });
  });
  if (data.diapositivas) paintHero(doc, data, selected);
  doc.querySelectorAll<HTMLElement>('[data-edit]').forEach(el => {
    const key = el.dataset.edit!;
    const [group, index] = key.split(':');
    const item = data[group]?.[Number(index)];
    el.toggleAttribute('data-selected', key === selected);
    if (group === 'textos' && item) el.textContent = item.texto;
    if (group === 'imagenes' && item) {
      if (el.getAttribute('src') !== item.src) el.setAttribute('src', item.src);
      el.setAttribute('alt', item.alt);
    }
    if (group === 'datos') {
      const value = (branch as Record<string, unknown>)[index];
      if (typeof value === 'string' && index !== 'bannerUrl') el.textContent = value;
      if (index === 'bannerUrl' && typeof value === 'string' && /^\/(assets|api\/uploads)\//.test(value)) el.setAttribute('src', value);
    }
  });
}

export default function VistaSeccion(props: Props) {
  const latest = useRef(props);
  latest.current = props;
  const frame = useRef<HTMLIFrameElement>(null);
  const order = useRef<ReturnType<typeof editorOrden>>();
  const templates = useRef(new Map<string, HTMLElement>());
  const [error, setError] = useState(false);
  const [loaded, setLoaded] = useState(false);
  function load() {
    const doc = frame.current?.contentDocument;
    if (!doc?.querySelector('main')) { setError(true); return; }
    templates.current = prepare(doc, props.catalogOnly);
    if (!props.catalogOnly) {
      habilitarListas(doc, (name,from,to) => latest.current.moveItem(name,from,to));
      order.current = editorOrden(doc, {
        edit: openBlock,
        remove: at => latest.current.remove(at),
        insert: at => latest.current.insert(at),
        move: (from,to) => latest.current.move(from,to),
      });
      order.current?.(latest.current.data.orden);
    }
    function openBlock(at: number) {
      const item = latest.current.data.orden[at];
      const block = doc?.querySelector('[data-pieza="' + item.id + '"]');
      const keys = Array.from(block?.querySelectorAll<HTMLElement>('[data-edit], [data-list]') || [],
        el => el.dataset.list || el.dataset.edit!);
      latest.current.edit(at, [...new Set(keys)]);
    }
    function choose(target: HTMLElement) {
      if (target.closest('[data-mover]')) return;
      const add = target.closest<HTMLElement>('[data-add]')?.dataset.add;
      if (add) return latest.current.onAdd(add);
      const boton = target.closest<HTMLElement>('a[data-edit^="botonesPanel:"]');
      if (boton) return latest.current.onSelect(boton.dataset.edit!);
      const el = target.closest<HTMLElement>('[data-edit]');
      if (el) return latest.current.onSelect(el.dataset.edit!, el.closest<HTMLElement>('a[data-edit]')?.dataset.edit);
      const id = target.closest<HTMLElement>('[data-original]')?.dataset.pieza;
      if (id && !latest.current.catalogOnly) {
        const at = latest.current.data.orden.findIndex(item => item.id === id);
        if (at >= 0) openBlock(at);
      }
    }
    doc.addEventListener('click', e => {
      e.preventDefault();
      choose(e.target as HTMLElement);
    }, true);
    doc.addEventListener('keydown', e => {
      if ((e.target as HTMLElement).closest('[data-barra]')) return;
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        choose(e.target as HTMLElement);
      }
    }, true);
    doc.addEventListener('submit', e => e.preventDefault(), true);
    doc.querySelectorAll('input,textarea,select').forEach(e => e.setAttribute('disabled', ''));
    paint(doc, templates.current, latest.current);
    setLoaded(true);
  }
  useEffect(() => {
    const doc = frame.current?.contentDocument;
    if (loaded && doc) {
      doc.querySelectorAll<HTMLElement>('[data-original]').forEach(el => {
        el.toggleAttribute('data-selected', props.selected === 'original:' + el.dataset.pieza);
      });
      order.current?.(props.data.orden);
      paint(doc, templates.current, props);
    }
  }, [props.data, props.branch, props.selected, loaded]);
  useEffect(() => {
    if (!loaded || !props.selected) return;
    const doc = frame.current?.contentDocument;
    const el = doc?.querySelector<HTMLElement>('[data-selected]');
    if (!el) return;
    const rect = el.getBoundingClientRect();
    if (rect.top < 0 || rect.bottom > frame.current!.clientHeight) el.scrollIntoView({block:'center'});
  }, [props.selected, loaded]);
  return <div className="min-w-0 flex-1 bg-white">
    {error && <p role="alert">No se pudo mostrar la página. Recargá el editor.</p>}
    <iframe ref={frame} title="Página en modo edición" sandbox="allow-same-origin"
      className="block h-[50dvh] w-full lg:h-[calc(100dvh-245px)] lg:min-h-[440px]"
      src={(props.slug === 'inicio' ? '/' : '/' + props.slug) + '?vistaEditor=1'} onLoad={load}/>
  </div>;
}
