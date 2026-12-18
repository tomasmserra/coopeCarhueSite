import React, { useEffect, useState } from 'react';
import { variablesDe } from '@/lib/mensajes-formulario';
import defaults from '@/data/secciones-bloques.json';

type Item = Record<string, string>;
type Groups = Record<string, Item[]>;
const etiquetas: Record<string, string> = {
  titulo: 'Título para buscadores y redes', descripcion: 'Descripción para buscadores y redes',
  recepcion: 'Recepción automática de envíos filtrados', faltantes: 'Datos obligatorios incompletos',
  error: 'Error al enviar', confirmacion: 'Confirmación de envío', opcional: 'Frase opcional si se completó el dato',
  referencia: 'Antes del número de gestión', seguimiento: 'Después del número de gestión',
  otraConsulta: 'Botón para enviar otra consulta',
  textos: 'Textos de la página', texto: 'Texto', enlaces: 'Enlaces de la página', destino: 'Destino del enlace', imagenes: 'Imágenes de la página', src: 'Archivo', alt: 'Descripción de la imagen', ventajas: 'Servicios y beneficios', servicios: 'Servicios', rubros: 'Rubros', lineas: 'Líneas de productos', especialidades: 'Especialidades', promos: 'Promociones', categories: 'Categorías', pilares: 'Información y servicios', areas: 'Áreas y contactos', serviciosSocio: 'Servicios para socios', title: 'Título', name: 'Nombre', desc: 'Descripción', badge: 'Destacado', contact: 'Responsable', internal: 'Interno', email: 'Correo', icon: 'Ícono' };
const field = 'w-full rounded-lg border border-brand-border bg-white p-2 text-sm';
export default function SeccionBloques({ slug }: { slug: string }) {
  const [data, setData] = useState<Groups | null>(null);
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState('');
  const [error, setError] = useState('');
  const [busqueda, setBusqueda] = useState('');
  useEffect(() => {
    const controller = new AbortController();
    fetch(`/api/secciones/${slug}/bloques`, { signal: controller.signal }).then(async r => {
      if (!r.ok) throw new Error('No se pudieron cargar los bloques.');
      setData(await r.json());
    }).catch(e => { if (e.name !== 'AbortError') setError(e.message); });
    return () => controller.abort();
  }, [slug]);
  async function guardar(e: React.FormEvent) {
    e.preventDefault(); setBusy(true); setStatus(''); setError('');
    try {
      const res = await fetch(`/api/secciones/${slug}/bloques`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) });
      if (!res.ok) throw new Error('No se pudieron guardar los bloques. Revisá los campos.');
      setStatus('Bloques guardados y publicados.');
    } catch (e) { setError(e instanceof Error ? e.message : 'Error al guardar.'); }
    finally { setBusy(false); }
  }
  async function subirImagen(index: number, file?: File, group = 'imagenes') {
    if (!file || !data) return;
    setBusy(true); setError(''); setStatus('');
    try {
      const body = new FormData(); body.append('file', file);
      const res = await fetch(`/api/secciones/${slug}/imagen`, { method: 'POST', body });
      const result = await res.json();
      if (!res.ok) throw new Error(result.error || 'No se pudo subir la imagen.');
      setData({ ...data, [group]: data[group].map((item, i) => i === index ? { ...item, src: result.file.url } : item) });
      setStatus('Imagen cargada. Guardá los bloques para publicarla.');
    } catch (e) { setError(e instanceof Error ? e.message : 'No se pudo subir la imagen.'); }
    finally { setBusy(false); }
  }
  return <section className="mt-6 rounded-xl border border-brand-border bg-brand-white p-6 space-y-4">
    <h2 className="text-xl font-bold text-brand-deep">Información y servicios de la página</h2>
    {error && <p role="alert" className="text-sm text-rose-800">{error}</p>}{status && <p role="status" className="text-sm text-emerald-800">{status}</p>}
    {data && <form onSubmit={guardar} className="space-y-6"><fieldset disabled={busy} className="space-y-6">
      {['metadatos', 'mensajes'].map(group => {
        const item = data[group]?.[0];
        if (!item) return null;
        const template = (defaults as Record<string, Groups>)[slug][group][0];
        const change = (key: string, value: string) =>
          setData({ ...data, [group]: [{ ...item, [key]: value }] });
        return <details key={group} className="rounded-lg border border-brand-border p-4" open>
          <summary className="cursor-pointer font-bold text-brand-deep">
            {group === 'mensajes' ? 'Mensajes del formulario' : 'Buscadores y redes sociales'}
          </summary>
          <div className="mt-4 space-y-4">
            {Object.entries(item).map(([key, value]) => {
              if (key === 'src') return <div key={key} className="flex flex-wrap items-center gap-4">
                <img className="h-20 w-32 object-contain" src={value} alt="Vista previa para redes" />
                <label className="text-sm font-semibold">Imagen al compartir (hasta 5 MB)
                  <input className="block max-w-full" type="file" accept="image/jpeg,image/png,image/webp,image/gif"
                    onChange={e => { void subirImagen(0, e.target.files?.[0], group); e.target.value = ''; }} />
                </label>
                <button type="button" className="text-sm text-brand-primary underline" onClick={() => change(key, template.src)}>Restaurar logo</button>
              </div>;
              const tokens = variablesDe(template[key]);
              return <label key={key} className="block text-sm font-semibold">{etiquetas[key]}
                <textarea className={field} rows={value.length > 110 ? 3 : 2} required
                  maxLength={group === 'mensajes' ? 5000 : 300} value={value}
                  onChange={e => change(key, e.target.value)} />
                {tokens.length > 0 && <span className="text-xs font-normal text-brand-slate">Podés incluir {tokens.join(', ')}.</span>}
              </label>;
            })}
          </div>
        </details>;
      })}
      <button type="submit" className="rounded bg-brand-primary px-4 py-2 text-sm font-bold text-brand-white">Guardar cambios de la página</button>
      {Object.entries(data).filter(([group]) => !['metadatos', 'mensajes'].includes(group)).map(([group, items]) => <div key={group} className="space-y-3"><div className="flex flex-wrap justify-between gap-2"><h3 className="font-bold text-brand-deep">{etiquetas[group] || group}</h3>{!['imagenes', 'textos', 'enlaces'].includes(group) && <button type="button" className="rounded border border-brand-border px-3 py-2 text-sm" onClick={() => { const template = ((defaults as Record<string, Groups>)[slug]?.[group] || [])[0]; if (template) setData({ ...data, [group]: [...items, Object.fromEntries(Object.entries(template).map(([key, value]) => [key, key === 'icon' ? value : '']))] }); }}>Agregar bloque</button>}</div>
        {group === 'textos' && <label className="block text-sm font-semibold">Buscar un texto<input className={field} value={busqueda} onChange={e => setBusqueda(e.target.value)} placeholder="Escribí una palabra del contenido" /></label>}
        {items.map((item, index) => group === 'textos' && ((slug === 'seguros' && index >= 29 && index <= 32) || (busqueda.trim() && !item.texto.toLocaleLowerCase('es').includes(busqueda.trim().toLocaleLowerCase('es')))) ? null : <div key={index} className="grid gap-3 rounded-lg border border-brand-border p-4 sm:grid-cols-2">
          {group === 'imagenes' && <div><img src={item.src} alt={item.alt} className="h-24 w-32 rounded object-cover" /><label className="text-sm font-semibold">Cambiar imagen<input className="block mt-1 text-sm" type="file" accept="image/jpeg,image/png,image/webp,image/gif" onChange={e => { void subirImagen(index, e.target.files?.[0]); e.target.value = ''; }} /></label></div>}
          {Object.entries(item).filter(([key]) => key !== 'icon' && key !== 'src').map(([key, value]) => <label key={key} className={`text-sm font-semibold ${key === 'desc' ? 'sm:col-span-2' : ''}`}>{etiquetas[key] || key}
            {key === 'desc' || key === 'texto' ? <textarea className={field} rows={3} maxLength={5000} value={value} onChange={e => setData({ ...data, [group]: items.map((v, i) => i === index ? { ...v, [key]: e.target.value } : v) })} /> : <input className={field} maxLength={300} type={key === 'email' ? 'email' : 'text'} value={value} onChange={e => setData({ ...data, [group]: items.map((v, i) => i === index ? { ...v, [key]: e.target.value } : v) })} />}
          </label>)}
          {!['imagenes', 'textos', 'enlaces'].includes(group) && <button type="button" className="justify-self-start rounded border border-brand-border px-3 py-2 text-sm" onClick={() => { if (window.confirm('¿Quitar este bloque? Se aplicará al guardar.')) setData({ ...data, [group]: items.filter((_, i) => i !== index) }); }}>Quitar bloque</button>}
        </div>)}
      </div>)}
      <button type="submit" className="rounded bg-brand-primary px-4 py-2 text-sm font-bold text-white">{busy ? 'Guardando...' : 'Guardar y publicar bloques'}</button>
    </fieldset></form>}
  </section>;
}
