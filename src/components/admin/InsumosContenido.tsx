import React, { useEffect, useState } from 'react';
import type { ContenidoInsumos, ContactoInsumos, TarjetaInsumos } from '@/lib/insumos-contenido';

const input = 'w-full rounded-lg border border-brand-border bg-white px-3 py-2 text-sm text-brand-ink';
const button = 'rounded-lg bg-brand-primary px-4 py-2 text-sm font-bold text-white disabled:opacity-50';
const secondary = 'rounded-lg border border-brand-border px-3 py-2 text-sm font-semibold text-brand-deep';

export default function InsumosContenido() {
  const [data, setData] = useState<ContenidoInsumos | null>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    fetch('/api/insumos/contenido').then(async r => {
      if (!r.ok) throw new Error('No se pudo cargar el contenido de la página.');
      setData(await r.json());
    }).catch(e => setError(e.message));
  }, []);

  function changeContact(index: number, key: keyof ContactoInsumos, value: string) {
    setData(current => current && { ...current, contactos: current.contactos.map((c, i) => i === index ? { ...c, [key]: value } : c) });
  }
  function changeCard(index: number, key: keyof TarjetaInsumos, value: string) {
    setData(current => current && { ...current, tarjetas: current.tarjetas.map((c, i) => i === index ? { ...c, [key]: value } : c) });
  }
  async function upload(index: number, file?: File) {
    if (!file) return;
    setBusy(true); setError(''); setMessage('');
    try {
      const body = new FormData(); body.append('file', file);
      const res = await fetch('/api/insumos/contenido/imagen', { method: 'POST', body });
      const result = await res.json();
      if (!res.ok) throw new Error(result.error || 'No se pudo subir la imagen.');
      changeCard(index, 'imagen', result.file.url);
      setMessage('Imagen cargada. Guardá los cambios para publicarla.');
    } catch (e) { setError(e instanceof Error ? e.message : 'No se pudo subir la imagen.'); }
    finally { setBusy(false); }
  }
  async function save(e: React.FormEvent) {
    e.preventDefault(); if (!data) return;
    setBusy(true); setError(''); setMessage('');
    try {
      const res = await fetch('/api/insumos/contenido', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) });
      const result = await res.json();
      if (!res.ok) throw new Error(result.error || 'No se pudo guardar.');
      setMessage('Cambios guardados y publicados en la página de Insumos.');
    } catch (e) { setError(e instanceof Error ? e.message : 'No se pudo guardar.'); }
    finally { setBusy(false); }
  }

  return <section className="mt-8 rounded-xl border border-brand-border bg-brand-white p-5 sm:p-7 space-y-5">
    <div><h2 className="text-xl font-extrabold text-brand-deep">Contenido de la página de Insumos</h2><p className="text-sm text-brand-slate mt-1">Editá los contactos y las tarjetas que aparecen en el sitio. Los cambios se publican al guardarlos.</p></div>
    {error && <p role="alert" className="text-sm font-bold text-rose-800">{error}</p>}
    {message && <p role="status" className="text-sm font-bold text-emerald-800">{message}</p>}
    {!data ? <p className="text-sm">{error ? 'Recargá la página para intentar nuevamente.' : 'Cargando contenido...'}</p> :
    <form onSubmit={save} className="space-y-8">
      <fieldset disabled={busy} className="space-y-8 disabled:opacity-60">
        <section className="space-y-4"><div className="flex flex-wrap items-center justify-between gap-3"><h3 className="font-bold text-brand-deep">Contactos de Agronomía</h3><button type="button" className={secondary} onClick={() => setData({ ...data, contactos: [...data.contactos, { nombre: '', telefono: '', email: '' }] })}>Agregar contacto</button></div>
          {data.contactos.map((c, i) => <div key={i} className="grid gap-3 rounded-lg border border-brand-border p-4 md:grid-cols-3">
            <label className="text-sm font-semibold">Nombre<input className={input} required maxLength={150} value={c.nombre} onChange={e => changeContact(i, 'nombre', e.target.value)} /></label>
            <label className="text-sm font-semibold">Teléfono<input className={input} type="tel" required maxLength={40} value={c.telefono} onChange={e => changeContact(i, 'telefono', e.target.value)} /></label>
            <label className="text-sm font-semibold">Correo<input className={input} type="email" required maxLength={150} value={c.email} onChange={e => changeContact(i, 'email', e.target.value)} /></label>
            <button type="button" className={`${secondary} md:col-span-3 justify-self-start`} onClick={() => { if (window.confirm('¿Quitar este contacto? Se aplicará al guardar.')) setData({ ...data, contactos: data.contactos.filter((_, n) => n !== i) }); }}>Quitar contacto</button>
          </div>)}
        </section>
        <section className="space-y-4"><div className="flex flex-wrap items-center justify-between gap-3"><h3 className="font-bold text-brand-deep">Tarjetas con imágenes</h3><button type="button" className={secondary} onClick={() => setData({ ...data, tarjetas: [...data.tarjetas, { titulo: '', descripcion: '', imagen: '', alt: '' }] })}>Agregar tarjeta</button></div>
          {data.tarjetas.map((c, i) => <div key={i} className="grid gap-3 rounded-lg border border-brand-border p-4 md:grid-cols-2">
            <label className="text-sm font-semibold">Título<input className={input} required maxLength={150} value={c.titulo} onChange={e => changeCard(i, 'titulo', e.target.value)} /></label>
            <label className="text-sm font-semibold">Descripción de la imagen<input className={input} required maxLength={200} value={c.alt} onChange={e => changeCard(i, 'alt', e.target.value)} /></label>
            <label className="text-sm font-semibold md:col-span-2">Texto de la tarjeta<textarea className={input} required maxLength={1000} rows={3} value={c.descripcion} onChange={e => changeCard(i, 'descripcion', e.target.value)} /></label>
            <div className="md:col-span-2 flex flex-wrap items-center gap-4">{c.imagen && <img src={c.imagen} alt={c.alt} className="h-24 w-32 rounded object-cover" />}<label className="text-sm font-semibold">{c.imagen ? 'Cambiar imagen' : 'Elegir imagen'}<input type="file" accept="image/jpeg,image/png,image/webp,image/gif" required={!c.imagen} className="block mt-1 text-sm" onChange={e => { void upload(i, e.target.files?.[0]); e.target.value = ''; }} /></label></div>
            <button type="button" className={`${secondary} md:col-span-2 justify-self-start`} onClick={() => { if (window.confirm('¿Quitar esta tarjeta? Se aplicará al guardar.')) setData({ ...data, tarjetas: data.tarjetas.filter((_, n) => n !== i) }); }}>Quitar tarjeta</button>
          </div>)}
        </section>
        <button type="submit" className={button}>{busy ? 'Procesando...' : 'Guardar y publicar cambios'}</button>
      </fieldset>
    </form>}
  </section>;
}
