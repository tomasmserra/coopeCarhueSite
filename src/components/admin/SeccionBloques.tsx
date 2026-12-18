import { validarIntegrantes, integrantesDe, type Integrante } from '@/lib/integrantes';
import { textosBotonesPanel, estilosPortada, esEstiloPortada, opcionesPortada, paleta, contrasteBotones, posiciones, esPosicion, botonesDe, validarBotones, maxBotones, type Boton } from '@/lib/portada';
import { tipos, campos, mover, validarOrden } from '@/lib/orden-secciones';
import React, { useEffect, useState } from 'react';
import { variablesDe } from '@/lib/mensajes-formulario';
import defaults from '@/data/secciones-bloques.json';

import VistaSeccion, { type Groups } from './VistaSeccion';
import InsumosManager from './InsumosManager';
import { Pencil, X, Save, Plus } from 'lucide-react';

type Item = Record<string, string>;
const etiquetas: Record<string, string> = {
  botonesPanel: 'Botones del panel derecho', fondo: 'Panel derecho · Fondo y estilos', diapositivas: 'Carrusel de portada',
  titulo: 'Título para buscadores y redes', descripcion: 'Descripción para buscadores y redes',
  recepcion: 'Recepción automática de envíos filtrados', faltantes: 'Datos obligatorios incompletos',
  error: 'Error al enviar', confirmacion: 'Confirmación de envío', opcional: 'Frase opcional si se completó el dato',
  referencia: 'Antes del número de gestión', seguimiento: 'Después del número de gestión',
  otraConsulta: 'Botón para enviar otra consulta',
  textos: 'Textos de la página', texto: 'Texto', enlaces: 'Enlaces de la página', destino: 'Destino del enlace', imagenes: 'Imágenes de la página', src: 'Archivo', alt: 'Descripción de la imagen', ventajas: 'Servicios y beneficios', servicios: 'Servicios', rubros: 'Rubros', lineas: 'Líneas de productos', especialidades: 'Especialidades', promos: 'Promociones', categories: 'Categorías', pilares: 'Información y servicios', areas: 'Áreas y contactos', serviciosSocio: 'Servicios para socios', title: 'Título', name: 'Nombre', desc: 'Descripción', badge: 'Destacado', contact: 'Responsable', internal: 'Interno', email: 'Correo', icon: 'Ícono' };
const field = 'w-full rounded-lg border border-brand-border bg-white p-2 text-sm';
Object.assign(etiquetas, {
  consejo: 'Consejo de Administración', consejerosSuplentes: 'Consejeros suplentes', cargo: 'Cargo',
  horarios: 'Horarios de atención', area: 'Área', days: 'Días', hours: 'Horario', note: 'Nota o sábados',
  directorio: 'Directorio', section: 'Sección', tel: 'Teléfono', cel: 'Celular', address: 'Dirección',
  insertar: 'Insertar componente', orden: 'Componente',
  contactos: 'Contactos de Agronomía', tarjetas: 'Tarjetas con imágenes', catalogo: 'Catálogo de insumos y semillas',
  metadatos: 'Buscadores y redes sociales', mensajes: 'Mensajes del formulario', datos: 'Datos de sucursal',
  nombre: 'Nombre', telefono: 'Teléfono', imagen: 'Imagen', serviciosSocio: 'Servicios para socios',
});
const extra: Record<string, Item> = {
  contactos: { nombre:'', cargo:'', telefono:'', email:'' },
  tarjetas: { titulo:'', descripcion:'', imagen:'', alt:'' },
};
const fixed = ['botonesPanel','fondo','textos','imagenes','enlaces','metadatos','mensajes'];
const button = 'rounded-lg border border-brand-border bg-white px-3 py-2 text-xs font-bold text-brand-primary hover:bg-brand-wash';
type Props = {
  slug: string;
  catalogOnly: boolean;
  version: number;
  branch: object;
  children: React.ReactNode;
  onDirty: (value: boolean) => void;
};

export default function SeccionBloques({ slug, catalogOnly, version, branch, children, onDirty }: Props) {
  const base = '/api/secciones/' + slug;
  const content = '/api/insumos/contenido';
  const templates = (defaults as Record<string, Groups>)[slug];
  const [data, setData] = useState<Groups>({});
  const [saved, setSaved] = useState<Groups>({});
  const [revision, setRevision] = useState(0);
  const [blockKeys, setBlockKeys] = useState<string[]>([]);
  const [selection, setSelection] = useState<{key: string; id?: string; link?: string}>({key:''});
  const [group, rawIndex] = selection.key.split(':');
  const index = Number(rawIndex || 0);
  const member = group === 'consejo' || group === 'consejerosSuplentes';
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [status, setStatus] = useState('');
  const [search, setSearch] = useState('');
  const panelRoot = React.useRef<HTMLElement>(null);
  const panel = React.useRef<HTMLDivElement>(null);
  const previousBranch = React.useRef(branch);
  const branchDirty = branch !== previousBranch.current;
  const changed = Object.keys(data).filter(k => data[k] !== saved[k]);
  const dirty = changed.length > 0;
  const wide = group === 'catalogo';
  const lists = Object.keys(data).filter(k => k !== 'orden' && !fixed.includes(k));
  useEffect(() => {
    previousBranch.current = branch;
    setRevision(v => v + 1);
  }, [version]);
  useEffect(() => {
    onDirty(dirty || busy || branchDirty);
    if (!dirty && !busy && !branchDirty) return;
    const warn = (e: BeforeUnloadEvent) => { e.preventDefault(); e.returnValue = ''; };
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [dirty, busy, branchDirty]);
  useEffect(() => {
    if (catalogOnly) return;
    const controller = new AbortController();
    async function get(url: string) {
      const res = await fetch(url, { signal: controller.signal });
      if (!res.ok) throw new Error('No se pudo cargar el contenido. Volvé a ingresar al panel.');
      return res.json();
    }
    Promise.all([get(base + '/bloques'), slug === 'insumos' ? get(content) : {}]).then(([blocks, cards]) => {
      const groups = { ...blocks, ...cards };
      setSaved(groups); setData(groups);
    }).catch(e => { if (e.name !== 'AbortError') setError(e.message); });
    return () => controller.abort();
  }, [slug, catalogOnly]);
  useEffect(() => {
    if (!panel.current || !group || search) return;
    panel.current.scrollTop = 0;
    if (window.innerWidth < 1024) panel.current.scrollIntoView({block:'nearest'});
    if (group === 'datos' && rawIndex) panel.current.querySelector<HTMLElement>('[data-branch="' + rawIndex + '"]')?.focus();
    else if (!wide) panel.current.querySelector<HTMLElement>('textarea, input:not([type=search])')?.focus({preventScroll:true});
  }, [selection]);

  function select(key: string, link?: string) {
    if (busy) return;
    const [name, id] = key.split(':');
    if (catalogOnly && name && name !== 'catalogo') return;
    setSelection({key, id, link: link !== key ? link : undefined});
    setSearch(''); setStatus('');
  }
  function replace(name: string, items: Item[]) {
    setData(current => ({...current, [name]:items}));
    setError(''); setStatus('');
  }
  function edit(at: number, keys: string[]) {
    if (busy || catalogOnly) return;
    const item = data.orden[at];
    if (item.tipo !== 'original') return select('orden:' + at);
    setBlockKeys(keys);
    select('original:' + item.id);
  }
  function remove(at: number) {
    if (busy || catalogOnly) return;
    const item = data.orden[at];
    const original = item.tipo === 'original';
    const label = original ? item.id : tipos[item.tipo];
    if (!confirm('¿Quitar «' + label + '» de la página? Se aplicará al guardar.')) return;
    replace('orden', original
      ? data.orden.map((row,i) => i === at ? {...row, quitado:'si'} : row)
      : data.orden.filter((_,i) => i !== at));
    select('');
  }
  function restore(id: string) {
    replace('orden', data.orden.map(row => row.id === id ? {id, tipo:'original'} : row));
    select('');
  }
  function insert(at: number) {
    select('insertar:' + at);
  }
  function create(tipo: string) {
    if (!Object.hasOwn(campos, tipo)) return;
    const item: Item = { id: 'nuevo-' + crypto.randomUUID(), tipo };
    for (const key of campos[tipo]) item[key] = '';
    const next = [...data.orden];
    next.splice(index, 0, item);
    replace('orden', next);
    select('orden:' + index);
  }
  function moveItem(name: string, from: number, to: number) {
    if (busy || catalogOnly || !lists.includes(name) || !data[name][to]) return;
    replace(name, mover(data[name],from,to));
    select(name + ':' + to);
  }
  function move(from: number, to: number) {
    if (busy || catalogOnly || !data.orden[to] || from === to) return;
    const next = mover(data.orden, from, to);
    replace('orden', next);
    const item = next[to];
    if (group === 'orden') select('orden:' + next.indexOf(data.orden[index]));
    if (group === 'insertar') select('');
    requestAnimationFrame(() => {
      const doc = panelRoot.current?.querySelector('iframe')?.contentDocument;
      doc?.querySelector('[data-pieza="' + item.id + '"]')?.scrollIntoView({block:'start'});
    });
  }
  function add(name: string) {
    if (busy) return;
    if (name === 'catalogo') return select('catalogo:nuevo');
    if (!data[name]) return;
    const template = extra[name] || templates[name][0];
    const item = Object.fromEntries(Object.entries(template).map(([k,v]) => [k, (k === 'icon' || k === 'opacidad' || esPosicion(k) || esEstiloPortada(k)) ? v : ['botones','integrantes'].includes(k) ? '[]' : '']));
    select(name + ':' + data[name].length);
    replace(name, [...data[name], item]);
  }
  function change(name: string, i: number, key: string, value: string) {
    replace(name, data[name].map((item,n) => i === n ? {...item, [key]:value} : item));
  }
  async function upload(name: string, i: number, key: string, file?: File) {
    if (!file) return;
    setBusy(true); setError(''); setStatus('');
    try {
      const body = new FormData(); body.append('file', file);
      const res = await fetch(base + '/imagen', { method:'POST', body });
      const result = await res.json();
      if (!res.ok) throw new Error(result.error);
      change(name, i, key, result.file.url);
    } catch (e) { setError(e instanceof Error ? e.message : 'Error al cargar la imagen.'); }
    finally { setBusy(false); }
  }
  async function save() {
    for (const [i, tarjeta] of (data.directorio || []).entries()) {
      try { validarIntegrantes(tarjeta.integrantes); }
      catch {
        select('directorio:' + i);
        setError('Revisá nombre, cargo, teléfono y correo de los integrantes de la sección.');
        return;
      }
    }
    for (const [i, slide] of (data.diapositivas || []).entries()) {
      try {
        if (!slide.src) throw new Error();
        validarBotones(slide.botones);
      } catch {
        select('diapositivas:' + i);
        setError('Diapositiva ' + (i+1) + '. Elegí una imagen y completá el texto y el enlace de cada botón.');
        return;
      }
    }
    for (const name of ['consejo', 'consejerosSuplentes']) {
      const incomplete = data[name]?.findIndex(row => !row.nombre.trim() || !row.cargo.trim());
      if (incomplete >= 0) {
        select(name + ':' + incomplete);
        setError('Completá el nombre y el cargo de cada integrante.');
        return;
      }
    }
    setBusy(true); setError(''); setStatus('');
    try { validarOrden(slug, data.orden); }
    catch {
      setError('Completá todos los campos de los componentes nuevos. Revisá la imagen, su descripción y el destino de los botones.');
      setBusy(false);
      return;
    }
    let partial = false;
    try {
      for (const cards of [true, false]) {
        const keys = Object.keys(data).filter(k => Object.hasOwn(extra, k) === cards);
        if (!keys.some(k => changed.includes(k))) continue;
        const payload = Object.fromEntries(keys.map(k => [k,data[k]]));
        const res = await fetch(cards ? content : base + '/bloques', {
          method:'PUT', headers:{'Content-Type':'application/json'}, body:JSON.stringify(payload)
        });
        if (!res.ok) throw new Error(cards ? 'Revisá los datos de los contactos y completá las tarjetas con su imagen.' : 'Revisá los campos, enlaces y variables de la página.');
        partial = true;
        setSaved(prev => ({...prev, ...payload}));
      }
      setStatus('Cambios guardados.');
    } catch (e) {
      setError((partial ? 'Contactos y tarjetas guardados. ' : '') + (e instanceof Error ? e.message : 'Error al guardar.'));
    } finally { setBusy(false); }
  }

  function fields(name: string, i: number) {
    const item = data[name]?.[i];
    if (!item) return null;
    return Object.entries(item).map(([key,value]) => {
      if (['icon','id','tipo'].includes(key)) return null;
      const update = (v: string) => change(name,i,key,v);
      if (esEstiloPortada(key)) {
        const options = opcionesPortada(key);
        const color = options === paleta;
        const individual = name === 'botonesPanel';
        const panelStyle = name === 'fondo' || individual;
        const changeStyle = (next: string) => {
          const patch = (styles: Item) => replace(name, data[name].map((row,n) => n === i ? {...row,...styles} : row));
          if (panelStyle && (key === 'fondoBotones' || key === 'colorBotones')) {
            if (next === 'Original' || next === 'Panel') return patch({fondoBotones:next, colorBotones:next});
            if (key === 'colorBotones' && !paleta[item.fondoBotones]) {
              const fondoBotones = contrasteBotones('Blanco', next) ? 'Blanco' : 'Tinta';
              return patch({fondoBotones, colorBotones:next});
            }
          }
          if (key !== 'fondoBotones' || contrasteBotones(next, item.colorBotones)) return update(next);
          patch({fondoBotones:next, colorBotones: contrasteBotones(next, 'Blanco') ? 'Blanco' : 'Tinta'});
        };
        return <div key={key} className="space-y-1">
          <label className="block text-sm font-bold text-brand-deep">{individual ? estilosPortada[key].replace('de los botones','del botón') : estilosPortada[key]}
            <span className="mt-1 flex items-center gap-2">
              {color && <span aria-hidden="true" className="h-7 w-7 shrink-0 rounded-full border border-brand-border" style={{backgroundColor:paleta[value]}}/>}
              <select className={field} value={value} onChange={e => changeStyle(e.target.value)}>
                {individual && <option value="Panel">Usar estilo del panel</option>}
                {panelStyle && color && <option value="Original">Original</option>}
                {Object.keys(options).map(opt => <option key={opt} value={opt}
                  disabled={key === 'colorBotones' && !!paleta[item.fondoBotones] && !contrasteBotones(item.fondoBotones, opt)}>{opt}</option>)}
              </select>
            </span>
          </label>
          {key === 'colorBotones' && <p className="text-xs text-brand-slate">El editor mantiene el contraste entre el fondo y el texto.{name === 'fondo' && ' Los botones con colores propios conservan su personalización.'}</p>}
          {key === 'colorBotones' && <button type="button" className={button} onClick={() => {
            const defaults = Object.fromEntries(Object.entries(templates[name][0]).filter(([k]) => esEstiloPortada(k)));
            replace(name, data[name].map((row,n) => n === i ? {...row, ...defaults} : row));
          }}>{individual ? 'Volver al estilo del panel' : 'Restablecer tamaños y colores'}</button>
          }
          {key === 'colorBotones' && name === 'fondo' && <button className={button} type="button" onClick={() => select('botonesPanel:0')}>Personalizar cada botón</button>}
        </div>;
      }
      if (esPosicion(key)) return <fieldset key={key} className="space-y-2">
        <legend className="text-sm font-bold text-brand-deep">{key === 'posTexto' ? 'Posición del título' : 'Posición de los botones'}</legend>
        <div className="grid grid-cols-3 gap-1 rounded-lg bg-brand-wash p-1">
          {posiciones.map(pos => <label key={pos} className="cursor-pointer" title={pos.replace('-', ' · ')}>
            <input type="radio" className="peer sr-only" name={key} aria-label={pos.replace('-', ' ')}
              checked={value === pos} onChange={() => update(pos)} />
            <span className="flex h-9 items-center justify-center rounded border border-brand-border bg-white text-brand-primary peer-checked:bg-brand-primary peer-checked:text-white peer-focus-visible:ring-2 peer-focus-visible:ring-brand-sky">
              <span className="h-2 w-2 rounded-full bg-current" />
            </span>
          </label>)}
        </div>
        <p className="text-xs capitalize text-brand-slate">{value.replace('-', ' · ')}</p>
      </fieldset>;
      if (key === 'opacidad') return <div key={key} className="space-y-2">
        <label className="block text-sm font-bold text-brand-deep">
          <span className="flex justify-between">Opacidad de la imagen <span aria-hidden="true">{value} %</span></span>
          <input className="w-full accent-brand-primary" type="range" min="0" max="100" step="1"
            value={value} aria-valuetext={value + ' %'} onChange={e => update(e.target.value)} />
        </label>
        <div className="flex justify-between text-xs text-brand-slate"><span>0 % · Transparente</span><span>100 % · Opaca</span></div>
        <button type="button" className={button} disabled={value === templates[name][0].opacidad}
          onClick={() => update(templates[name][0].opacidad)}>Restablecer al {templates[name][0].opacidad} %</button>
      </div>;
      if (key === 'codigo') return null;
      if (item.codigo && ['contact','cel','email'].includes(key)) return null;
      if (key === 'integrantes') {
        if (item.codigo === 'agronomia') return <p key={key} className="text-sm">Editá este equipo desde Insumos → Contactos de Agronomía.</p>;
        const personas = integrantesDe(value);
        const guardar = (lista: Integrante[]) => update(JSON.stringify(lista));
        return <div key={key} className="space-y-3">
          {personas.map((p,n) => <fieldset key={n} className="space-y-2 border border-brand-border rounded-lg p-3">
            <legend className="text-sm font-bold">Integrante {n+1}</legend>
            {(['nombre','cargo','telefono','email'] as const).map(k => <label key={k} className="block text-xs font-bold">
              {etiquetas[k]}{k === 'email' && ' (opcional)'}
              <input className={field} type={k === 'email' ? 'email' : 'text'} value={p[k]} maxLength={k === 'telefono' ? 40 : 150}
                onChange={e => guardar(personas.map((a,j) => j === n ? {...a,[k]:e.target.value} : a))} />
            </label>)}
            <button type="button" className={button} onClick={() => guardar(personas.filter((_,j) => j !== n))}>Quitar integrante</button>
          </fieldset>)}
          {personas.length < 30 && <button type="button" className={button}
            onClick={() => guardar([...personas,{nombre:'',cargo:'',telefono:'',email:''}])}>+ Agregar integrante</button>}
        </div>;
      }
      if (key === 'botones') {
        const buttons = botonesDe(value);
        const setButtons = (next: Boton[]) => update(JSON.stringify(next));
        return <div key={key} className="space-y-3">
          {buttons.map((b,n) => <div key={n} className="space-y-2 rounded-lg border border-brand-border p-3">
            <label className="block text-xs font-bold">Texto del botón {n+1}
              <input className={field} maxLength={45} value={b.texto}
                onChange={e => setButtons(buttons.map((a,j) => j === n ? {...a,texto:e.target.value} : a))}/>
            </label>
            <label className="block text-xs font-bold">Enlace
              <input className={field} maxLength={500} placeholder="/insumos o https://…" value={b.destino}
                onChange={e => setButtons(buttons.map((a,j) => j === n ? {...a,destino:e.target.value} : a))}/>
            </label>
            <button className={button} onClick={() => setButtons(buttons.filter((_,j) => j !== n))}>Quitar botón</button>
          </div>)}
          {buttons.length < maxBotones && <button className={button} onClick={() => setButtons([...buttons,{texto:'',destino:''}])}>+ Agregar botón</button>}
        </div>;
      }
      if (key === 'src' || key === 'imagen') return <div key={key} className="space-y-2">
        {name === 'fondo' && <p className="text-sm text-brand-slate">Ajustá cuánto se ve la foto detrás de «Juntos, más cerca». Revisá que el texto se lea bien antes de guardar.</p>}
        {value && <img src={value} alt={item.alt || 'Vista previa'} className="w-full max-h-40 rounded-lg object-contain bg-brand-wash"/>}
        <label className="block text-sm font-bold">{value ? 'Cambiar imagen' : 'Elegir imagen'} (hasta 5 MB)
          <input className="mt-2 w-full text-xs" type="file" accept="image/jpeg,image/png,image/webp,image/gif"
            onChange={e => { void upload(name,i,key,e.target.files?.[0]); e.target.value = ''; }}/>
        </label>
        {name === 'fondo' && value && <button className={button} onClick={() => update('')}>Quitar fondo</button>}
        {name === 'metadatos' && <button className={button} onClick={() => update(templates.metadatos[0].src)}>Restaurar logo</button>}
      </div>;
      const tokens = variablesDe(templates[name]?.[0]?.[key] || '');
      const label = name === 'tarjetas' && key === 'titulo' ? 'Título' : name === 'tarjetas' && key === 'descripcion' ? 'Descripción' : etiquetas[key] || key;
      const long = ['texto','desc','descripcion'].includes(key) || name === 'mensajes';
      return <label key={key} className="block text-xs font-bold text-brand-deep">{label}
        {long ? <textarea rows={value.length > 110 ? 6 : 3} className={field} value={value}
          maxLength={name === 'tarjetas' ? 1000 : name === 'metadatos' ? 300 : 5000} onChange={e => update(e.target.value)}/>
        : <input className={field} type={key === 'email' && name !== 'directorio' ? 'email' : 'text'} value={value}
          maxLength={key === 'telefono' ? 40 : key === 'alt' ? 200 : extra[name] ? 150 : 300} onChange={e => update(e.target.value)}/>}
        {tokens.length > 0 && <span className="font-normal text-brand-slate">Podés incluir {tokens.join(', ')}.</span>}
      </label>;
    });
  }
  return <section ref={panelRoot} className="rounded-xl border border-brand-border bg-white shadow-sm">
    <div className="flex flex-wrap items-center gap-2 border-b border-brand-border p-3">
      <span className="mr-auto flex items-center gap-2 text-sm font-bold text-brand-deep"><Pencil size={16}/> Modo edición</span>
      {data.orden && <button className={button} disabled={busy} onClick={() => insert(data.orden.length)}>+ Componente</button>}
      <select aria-label="Editar componente" value={group} disabled={busy} className={button + ' max-w-full'} onChange={e => select(e.target.value)}>
        <option value="">Elegí un componente</option>
        {['orden','insertar','original'].includes(group) && <option value={group} disabled>{group === 'original' ? 'Editar ' + rawIndex : etiquetas[group]}</option>}
        {slug === 'insumos' && <option value="catalogo">{etiquetas.catalogo}</option>}
        {children && <option value="datos">Datos de sucursal</option>}
        {[...lists, ...fixed].filter(k => data[k]).map(k => <option key={k} value={k}>{etiquetas[k]}</option>)}
      </select>
      {slug === 'insumos' && <button disabled={busy} className={button} onClick={() => select('catalogo')}>Catálogo</button>}
      {(lists.length > 0 || slug === 'insumos') && <select aria-label="Agregar a una lista" className={button} value="" disabled={busy} onChange={e => add(e.target.value)}>
        <option value="">+ En lista</option>
        {slug === 'insumos' && <option value="catalogo">Insumo</option>}
        {lists.map(k => <option key={k} value={k}>{etiquetas[k]}</option>)}
      </select>}
      {data.orden?.some(item => item.quitado) && <select value="" disabled={busy} aria-label="Restaurar componente" className={button} onChange={e => restore(e.target.value)}>
        <option value="">Restaurar componente</option>
        {data.orden.filter(item => item.quitado).map(item => <option key={item.id} value={item.id}>{item.id}</option>)}
      </select>}
      {dirty && <button className={button} disabled={busy} onClick={() => {
        if (confirm('¿Descartar las ediciones de la página?')) { setData(saved); setError(''); select(''); }
      }}>Descartar</button>}
      {!catalogOnly && <button onClick={save} disabled={!dirty || busy} className="flex items-center gap-2 rounded-lg bg-brand-primary px-4 py-2 text-xs font-bold text-white disabled:opacity-50"><Save size={15}/>{busy ? 'Procesando…' : 'Guardar página'}</button>}
    </div>
    {branchDirty && group !== 'datos' && <button className={button} onClick={() => select('datos')}>Hay datos de sucursal sin guardar. Volver a la sucursal</button>}
    {error && <p role="alert" className="p-3 text-sm text-rose-800">{error}</p>}
    {status && <p role="status" className="p-3 text-sm text-emerald-800">{status}</p>}
    <div className="relative flex flex-col lg:flex-row">
      {(catalogOnly || data.metadatos) && <VistaSeccion key={revision} slug={slug} data={data} branch={branch}
        edit={edit} remove={remove} moveItem={moveItem} move={move} insert={insert} selected={selection.key} catalogOnly={catalogOnly} onSelect={select} onAdd={add}/>}
      {group && <div ref={panel} className={'border-l border-brand-border bg-white overflow-auto ' +
        (wide ? 'absolute inset-0 z-10' : 'w-full lg:w-[38%] lg:max-h-[calc(100dvh-245px)] lg:min-h-[440px] max-h-[45dvh]')}>
        <div className="sticky top-0 z-10 flex justify-between items-center bg-brand-wash px-4 py-2 text-sm font-bold text-brand-deep">
          {group === 'original' ? 'Editar ' + rawIndex : group === 'orden' ? tipos[data.orden[index]?.tipo] : etiquetas[group]}
          <button className="p-2" aria-label="Cerrar panel" onClick={() => select('')}><X size={17}/></button>
        </div>
        {group === 'original' ? <fieldset disabled={busy} className="min-w-0 space-y-3 p-4">
          <button className={button + ' text-rose-800'} onClick={() => remove(data.orden.findIndex(row => row.id === rawIndex))}>Quitar componente</button>
          {blockKeys.length === 0 && <p className="text-sm">Este bloque usa datos de otro módulo.</p>}
          {blockKeys.map(key => {
            const [name,n] = key.split(':');
            const i = Number(n);
            if (name === 'botonesPanel') return null;
            if (lists.includes(name) || name === 'catalogo' || name === 'datos') {
              if (n !== undefined && name !== 'diapositivas' && name !== 'datos' && name !== 'catalogo') return null;
              if (['catalogo','datos','diapositivas'].includes(name) && key !== blockKeys.find(k => k.startsWith(name + ':'))) return null;
              return <div key={key} className="space-y-2 border-t border-brand-border pt-3">
                <button className={button} onClick={() => select(name)}>Editar {etiquetas[name]}</button>
                {lists.includes(name) && <button className={button} onClick={() => add(name)}>+ Agregar</button>}
              </div>;
            }
            if (!data[name]?.[i]) return null;
            return <div key={key} className="space-y-2 border-t border-brand-border pt-3">{fields(name,i)}</div>;
          })}
        </fieldset> : group === 'insertar' ? <div className="space-y-3 p-4">
          <p className="text-sm text-brand-slate">{index === data.orden.length ? 'Al final de la página' : 'Antes de ' + (data.orden[index]?.title || tipos[data.orden[index]?.tipo] || data.orden[index]?.id)}</p>
          {Object.entries(tipos).map(([type,label]) => <button key={type} className={button + ' flex items-center gap-2 w-full'} onClick={() => create(type)}><Plus size={16}/>{label}</button>)}
        </div> : group === 'datos' ? children : group === 'catalogo' ?
          <InsumosManager selection={selection} refresh={() => setRevision(v => v+1)}/> :
          <fieldset disabled={busy} className="min-w-0 space-y-4 p-4">
            {group === 'textos' && <input type="search" aria-label="Buscar un texto" placeholder="Buscar un texto" className={field} value={search} onChange={e => {
              const query = e.target.value;
              setSearch(query);
              const match = data.textos.findIndex((item, i) =>
                !(slug === 'seguros' && i >= 29 && i <= 32) && item.texto.toLowerCase().includes(query.toLowerCase()));
              if (query && match >= 0) setSelection({key:'textos:' + match});
            }}/>}
            {group !== 'orden' && data[group]?.length > 1 && <select className={field} aria-label={group === 'botonesPanel' ? 'Botón del panel' : 'Elemento'} value={index} onChange={e => select(group + ':' + e.target.value)}>
              {data[group].map((item,i) => {
                if (slug === 'seguros' && group === 'textos' && i >= 29 && i <= 32) return null;
                const title = group === 'botonesPanel' ? data.textos[textosBotonesPanel[i]].texto || 'Botón' : member ? [item.nombre, item.cargo].filter(Boolean).join(' · ') || 'Nuevo integrante' : item.area || item.section || item.texto || item.titulo || item.nombre || item.title || item.name || item.alt || item.destino || 'Sin título';
                if (search && i !== index && !title.toLowerCase().includes(search.toLowerCase())) return null;
                return <option key={i} value={i}>{i+1}. {title.slice(0,60)}</option>;
              })}
            </select>}
            {group === 'botonesPanel' && fields('textos', textosBotonesPanel[index])}
            {fields(group,index)}
            {group === 'orden' && <button className={button + ' text-rose-800'} onClick={() => remove(index)}>Quitar componente</button>}
            {lists.includes(group) && data[group].length > 1 && <div className="flex gap-2">
              {[-1,1].map(step => <button key={step} className={button} disabled={!data[group][index+step]} onClick={() => {
                moveItem(group, index, index+step);
              }}>{step < 0 ? 'Subir' : 'Bajar'}</button>)}
            </div>}
            {selection.link && fields('enlaces',Number(selection.link.split(':')[1]))}
            {lists.includes(group) && <div className="flex flex-wrap gap-2">
              <button className={button} onClick={() => add(group)}><Plus size={15} className="inline"/> {group === 'diapositivas' ? 'Agregar diapositiva' : member ? 'Agregar integrante' : 'Agregar bloque'}</button>
              {data[group]?.[index] && (group !== 'diapositivas' || data[group].length > 1) && <button className={button + ' text-rose-800'} onClick={() => {
                if (confirm(member ? '¿Quitar a ' + (data[group][index].nombre || 'este integrante') + ' al guardar?' : '¿Quitar este elemento al guardar?')) {
                  replace(group,data[group].filter((_,i) => i !== index)); select(group);
                }
              }}>{group === 'diapositivas' ? 'Quitar diapositiva' : member ? 'Quitar integrante' : 'Quitar'}</button>}
            </div>}
          </fieldset>}
      </div>}
    </div>
  </section>;
}
