import { estilos, tipos, type Pieza } from '@/lib/orden-secciones';

export const cssOrden = `
  [data-barra] { flex-wrap:wrap; display:flex; align-items:center; gap:6px; background:#eff8fc; padding:5px 10px;
    color:#0a2e67; font:600 12px system-ui; border-block:1px solid #c7e5fa }
  [data-barra] button { background:white; color:#083b80; border:1px solid #b9dcf6; border-radius:6px;
    padding:5px 9px; cursor:pointer; font:inherit }
  [data-barra] [data-action="remove"] {color:#9f1239}
  [data-barra] [data-action="remove"]:hover {background:#9f1239;color:white}
  [data-barra] button:hover, [data-barra] button:focus-visible { background:#083b80; color:white }
  [data-barra] button:disabled { opacity:.4; cursor:default }
  [data-barra] [data-grip] { cursor:grab; user-select:none; touch-action:none; margin-right:auto;
    background:transparent; border-color:transparent; max-width:48%; text-overflow:ellipsis; overflow:hidden; white-space:nowrap }
  [data-barra][data-drop] { box-shadow:inset 0 4px #29abe2; background:#9ed8f5 }
  [data-dragging] { opacity:.48 }
  [data-pagina] > [data-pieza][hidden] {display:none}
  [data-pagina] > [data-pieza] { scroll-margin-top:45px }
  [data-pagina] > [data-pieza]:not([data-original]) { cursor:pointer }
  [data-barra] + [data-pieza]:not([data-original]):hover {outline:2px dashed #29abe2; outline-offset:-3px}
  [data-barra] [data-action="insert"] { white-space:nowrap }
  @media(max-width:460px){[data-barra]{padding:4px;gap:2px}[data-barra] button{padding:5px}}
`;

export type Actions = {
  move: (from: number, to: number) => void;
  insert: (at: number) => void;
  edit: (at: number) => void;
  remove: (at: number) => void;
};

function drawCustom(doc: Document, node: HTMLElement, item: Pieza, index: number) {
  node.dataset.edit = 'orden:' + index;
  node.tabIndex = 0;
  node.className = 'max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8';
  const box = doc.createElement('div');
  box.className = item.tipo === 'aviso' ? estilos.aviso : item.tipo === 'tarjeta' ? estilos.tarjeta : '';
  if ('src' in item) {
    if (item.src) {
      const img = doc.createElement('img');
      img.src = item.src;
      img.alt = item.alt;
      img.className = estilos.foto;
      box.append(img);
    } else {
      const placeholder = doc.createElement('p');
      placeholder.className = estilos.aviso;
      placeholder.textContent = 'Elegí una imagen para este componente';
      box.append(placeholder);
    }
  }
  if ('title' in item) {
    const button = item.tipo === 'boton';
    const title = doc.createElement(button ? 'span' : 'h2');
    title.textContent = item.title || tipos[item.tipo];
    title.className = button ? estilos.boton : estilos.titulo;
    box.append(title);
  }
  if ('texto' in item) {
    const p = doc.createElement('p');
    p.textContent = item.texto || 'Escribí el contenido';
    p.className = estilos.texto;
    box.append(p);
  }
  node.replaceChildren(box);
}

// Conserva los nodos SSR originales, incluidos los formularios y los bloques condicionales.
export function editorOrden(doc: Document, actions: Actions) {
  const root = doc.querySelector<HTMLElement>('[data-pagina]');
  if (!root) return;
  const originals = new Map(Array.from(root.querySelectorAll<HTMLElement>('[data-original]'), el => [el.dataset.pieza!, el] as const));
  const win = doc.defaultView!;
  let last: Pieza[] = [];
  let bars: HTMLElement[] = [];
  let visible: number[] = [];
  let drag: { from: number; to: number; pointer: number; y: number } | undefined;
  let frame = 0;

  function track() {
    if (!drag) return;
    const { y } = drag;
    const speed = y < 50 ? -14 : y > win.innerHeight - 50 ? 14 : 0;
    if (speed) win.scrollBy(0, speed);
    const idx = bars.findIndex((bar,i) => {
      if (i === bars.length - 1) return true;
      const top = bar.getBoundingClientRect().top;
      const bottom = bars[i+1].getBoundingClientRect().top;
      return y < (top + bottom) / 2;
    });
    drag.to = idx;
    bars.forEach((bar,i) => bar.toggleAttribute('data-drop', i === idx));
    frame = win.requestAnimationFrame(track);
  }
  function end(commit: boolean) {
    if (!drag) return;
    win.cancelAnimationFrame(frame);
    const {from,to} = drag;
    drag = undefined;
    bars.forEach(bar => bar.removeAttribute('data-drop'));
    root?.querySelector('[data-dragging]')?.removeAttribute('data-dragging');
    if (!commit || to === from || to === from + 1) return;
    actions.move(visible[from], visible[to > from ? to-1 : to]);
  }
  doc.addEventListener('keydown', e => { if (e.key === 'Escape') end(false); });
  function button(label: string, action: string, title: string, fn: () => void) {
    const el = doc.createElement('button');
    el.type = 'button';
    el.dataset.action = action;
    el.textContent = label;
    el.title = title;
    el.setAttribute('aria-label',title);
    el.onclick = fn;
    return el;
  }
  function toolbar(pos: number, node?: HTMLElement) {
    const bar = doc.createElement('div');
    bar.dataset.barra = '';
    const index = visible[pos] ?? last.length;
    if (node) {
      const item = last[index];
      const nombres: Record<string,string> = { catalogo:'Catálogo', galeria:'Galería', agronomia:'Agronomía', bahia:'Bahía Blanca', neumaticos:'Neumáticos', proximos:'Próximos', categorias:'Categorías', ubicacion:'Ubicación' };
      const label = tipos[item.tipo] || nombres[item.id] || item.id.charAt(0).toUpperCase()+item.id.slice(1);
      let moved = false;
      let startY = 0;
      const grip = button('⠿  ' + label,'drag','Arrastrar ' + label, () => { if (!moved) actions.edit(index); });
      grip.dataset.grip = '';
      grip.onpointerdown = e => {
        if (e.button !== 0 || drag) return;
        e.preventDefault();
        moved = false;
        startY = e.clientY;
        grip.setPointerCapture(e.pointerId);
        node.setAttribute('data-dragging','');
        drag = {from:pos,to:pos,pointer:e.pointerId,y:e.clientY};
        track();
      };
      grip.onpointermove = e => { if (drag?.pointer === e.pointerId) drag.y = e.clientY; };
      grip.onpointerup = e => {
        if (drag?.pointer !== e.pointerId) return;
        moved = Math.abs(e.clientY - startY) > 4;
        drag.y = e.clientY;
        win.cancelAnimationFrame(frame);
        track();
        end(moved);
      };
      grip.onlostpointercapture = grip.onpointercancel = () => end(false);
      const up = button('↑','up','Subir ' + label, () => actions.move(index, visible[pos-1]));
      const down = button('↓','down','Bajar ' + label, () => actions.move(index, visible[pos+1]));
      up.disabled = pos === 0;
      down.disabled = pos === visible.length-1;
      const edit = button('Editar','edit','Editar ' + label, () => actions.edit(index));
      const remove = button('Quitar','remove','Quitar ' + label, () => actions.remove(index));
      bar.append(grip, edit, remove, up, down);
    }
    bar.append(button('+ Insertar','insert',node ? 'Insertar componente antes de este bloque' : 'Insertar componente al final', () => actions.insert(index)));
    bars.push(bar);
    return bar;
  }
  return (items: Pieza[]) => {
    if (last === items) return;
    if (last.length === items.length && last.every((item,i) => items[i].id === item.id && items[i].quitado === item.quitado)) {
      items.forEach((item,i) => {
        if (item !== last[i] && item.tipo !== 'original') {
          const el = root.querySelector<HTMLElement>('[data-edit="orden:' + i + '"]');
          if (el) drawCustom(doc,el,item,i);
        }
      });
      last = items;
      return;
    }
    end(false);
    last = items;
    bars = [];
    visible = items.flatMap((item,i) => item.quitado || (item.tipo === 'original' && (!originals.has(item.id) || originals.get(item.id)?.hidden)) ? [] : [i]);
    const fragment = doc.createDocumentFragment();
    visible.forEach((index,pos) => {
      const item = items[index];
      const node = originals.get(item.id) || doc.createElement('div');
      node.dataset.pieza = item.id;
      if (item.tipo !== 'original') drawCustom(doc,node,item,index);
      fragment.append(toolbar(pos,node),node);
    });
    fragment.append(toolbar(visible.length));
    root.replaceChildren(fragment);
  };
}

// El destino de una tarjeta siempre pertenece a la misma lista y al mismo esquema.
export function habilitarListas(doc: Document, move: (name: string, from: number, to: number) => void) {
  doc.addEventListener('pointerdown', event => {
    const handle = (event.target as HTMLElement).closest<HTMLElement>('[data-mover]');
    const list = handle?.closest<HTMLElement>('[data-list]');
    if (!handle || !list || event.button !== 0 || !event.isPrimary) return;
    event.preventDefault();
    const nodes = Array.from(list.children);
    const from = nodes.indexOf(handle.parentElement!);
    let to = from;
    const win = doc.defaultView!;
    let frame = 0;
    let {clientX:x, clientY:y} = event;
    function update() {
      if (y < 45 || y > win.innerHeight-45) win.scrollBy(0, y < 45 ? -12 : 12);
      const target = doc.elementFromPoint(x,y);
      const index = nodes.findIndex(el => el.contains(target));
      if (index >= 0) to = index;
      nodes.forEach((el,i) => el.toggleAttribute('data-destino', i === to));
      frame = win.requestAnimationFrame(update);
    }
    handle.setPointerCapture(event.pointerId);
    handle.onpointermove = e => { x=e.clientX; y=e.clientY; };
    const cancel = () => {
      win.cancelAnimationFrame(frame);
      nodes.forEach(el => el.removeAttribute('data-destino'));
      handle.onpointermove = handle.onpointerup = handle.onlostpointercapture = null;
      doc.removeEventListener('keydown', escape);
    };
    const escape = (e: KeyboardEvent) => { if (e.key === 'Escape') cancel(); };
    doc.addEventListener('keydown', escape);
    handle.onlostpointercapture = cancel;
    handle.onpointerup = e => {
      const target = doc.elementFromPoint(e.clientX,e.clientY);
      const index = nodes.findIndex(el => el.contains(target));
      cancel();
      if (index >= 0 && index !== from) move(list.dataset.list!,from,index);
    };
    update();
  });
}
