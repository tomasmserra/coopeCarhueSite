import React, { useState, useEffect, useRef } from 'react';
import { Upload, Trash2, Star, Image as ImageIcon, ArrowLeft } from 'lucide-react';
import type { NoticiaItem } from './NoticiasManager';
import EditorArticulo, { subirImagen } from './EditorArticulo';
import { validarArticulo } from '@/lib/articulo';

function slugify(text: string): string {
  return text
    .toString()
    .toLowerCase()
    .trim()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '') // remove accents
    .replace(/\s+/g, '-') // replace spaces with -
    .replace(/[^\w\-]+/g, '') // remove all non-word chars
    .replace(/\-\-+/g, '-'); // replace multiple - with single -
}

export default function RedactarNoticia({ inicial }: { inicial?: NoticiaItem }) {
  const editingId = inicial?._id;
  const [saving,setSaving] = useState(false);
  const [uploading,setUploading] = useState(false);
  const [error,setError] = useState('');
  const saved = useRef(false);
  const [formData,setFormData] = useState<NoticiaItem>(() => inicial ? {
    ...inicial, publishedAt: new Date(inicial.publishedAt).toLocaleDateString('sv-SE',{timeZone:'America/Argentina/Buenos_Aires'})
  } : {
    title:'', slug:'', excerpt:'', content:'', category:'Institucional', featured:false,
    publishedAt:new Date().toLocaleDateString('sv-SE',{timeZone:'America/Argentina/Buenos_Aires'})
  });
  const first = useRef(formData);
  useEffect(() => {
    const warn = (e:BeforeUnloadEvent) => {
      if (!saved.current && formData !== first.current) { e.preventDefault(); e.returnValue = ''; }
    };
    window.addEventListener('beforeunload',warn);
    return () => window.removeEventListener('beforeunload',warn);
  },[formData]);
  async function handleImageUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file=e.target.files?.[0];
    if (!file) return;
    e.target.value='';
    setUploading(true); setError('');
    try {
      const coverImageUrl = await subirImagen(file);
      setFormData(prev => ({...prev,coverImageUrl}));
    } catch (err) { setError((err as Error).message); }
    finally { setUploading(false); }
  }
  const handleTitleChange = (val: string) => {
    setFormData((prev) => {
      if (!editingId && (!prev.slug || prev.slug === slugify(prev.title))) {
        return { ...prev, title: val, slug: slugify(val) };
      }
      return { ...prev, title: val };
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (uploading || saving) return;
    setError('');
    try {
      validarArticulo(formData.content);
      if (!formData.title.trim() || !formData.excerpt.trim()) throw new Error('Completá el título y la bajada.');
      setSaving(true);
      const url = editingId ? `/api/noticias/${editingId}` : '/api/noticias';
      const method = editingId ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...formData,
          publishedAt: inicial && formData.publishedAt === first.current.publishedAt
            ? inicial.publishedAt : formData.publishedAt + 'T12:00:00-03:00',
          slug: formData.slug || slugify(formData.title),
        }),
      });
      if (!res.ok) throw new Error('No se pudo guardar. Revisá los datos y que la URL no esté en uso.');
      saved.current=true;
      sessionStorage.setItem('noticia-guardada',editingId ? 'Noticia actualizada' : 'Noticia publicada');
      window.location.assign('/backoffice/noticias');
    } catch (err) { setError((err as Error).message); setSaving(false); }
  };
  return <div className="mx-auto max-w-5xl space-y-5">
    <a href="/backoffice/noticias" className="inline-flex items-center gap-2 text-sm font-semibold text-brand-primary"><ArrowLeft size={16}/> Volver a noticias</a>
    <h1 className="text-3xl font-extrabold tracking-tight text-brand-deep">{editingId ? 'Editar noticia' : 'Redactar noticia'}</h1>
    {error && <p role="alert" className="sticky top-1 z-30 rounded-lg bg-rose-50 p-3 text-sm text-rose-900">{error}</p>}
    <form onSubmit={handleSubmit} className="space-y-6 rounded-xl border border-brand-border bg-white p-4 sm:p-7">
      <div>
        <label htmlFor="noticia-title" className="block text-xs font-bold text-brand-deep mb-1">Título de la Noticia *</label>
        <input id="noticia-title" maxLength={250}
          type="text"
          required
          value={formData.title}
          onChange={(e) => handleTitleChange(e.target.value)}
          className="w-full px-3 py-2 border border-brand-border rounded-lg text-sm bg-slate-50 font-bold focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-sky"
          placeholder="Ej: Convocatoria a Asamblea General Ordinaria 2026"
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div>
          <label htmlFor="noticia-category" className="block text-xs font-bold text-brand-deep mb-1">Categoría *</label>
          <select id="noticia-category"
            value={formData.category}
            onChange={(e) => setFormData({ ...formData, category: e.target.value as NoticiaItem['category'] })}
            className="w-full px-3 py-2 border border-brand-border rounded-lg text-xs bg-slate-50 font-bold focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-sky"
          >
            <option value="Institucional">Institucional</option>
            <option value="Cereales">Cereales</option>
            <option value="Hacienda">Hacienda</option>
            <option value="Comunidad">Comunidad</option>
            <option value="Avisos y Servicios">Avisos y Servicios</option>
          </select>
        </div>

        <div>
          <label htmlFor="noticia-publishedAt" className="block text-xs font-bold text-brand-deep mb-1">Fecha de Emisión *</label>
          <input id="noticia-publishedAt"
            type="date"
            required
            value={formData.publishedAt}
            onChange={(e) => setFormData({ ...formData, publishedAt: e.target.value })}
            className="w-full px-3 py-2 border border-brand-border rounded-lg text-xs bg-slate-50 font-bold focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-sky"
          />
        </div>

        <div>
          <label htmlFor="noticia-slug" className="block text-xs font-bold text-brand-deep mb-1">Identificador URL (Slug)</label>
          <input id="noticia-slug" maxLength={250}
            type="text"
            value={formData.slug}
            onChange={(e) => setFormData({ ...formData, slug: slugify(e.target.value) })}
            className="w-full px-3 py-2 border border-brand-border rounded-lg text-xs bg-slate-50 font-mono focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-sky"
            placeholder="asamblea-general-2026"
          />
        </div>
      </div>

      <div>
        <label htmlFor="noticia-excerpt" className="block text-xs font-bold text-brand-deep mb-1">
          Bajada / Resumen (Aparece en portada y redes sociales) *
        </label>
        <textarea id="noticia-excerpt"
          rows={2}
          required
          value={formData.excerpt}
          onChange={(e) => setFormData({ ...formData, excerpt: e.target.value })}
          className="w-full px-3 py-2 border border-brand-border rounded-lg text-xs bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-sky"
          placeholder="Síntesis breve de 140 a 180 caracteres que anticipa el contenido..."
        ></textarea>
      </div>

      <EditorArticulo initial={first.current.content} busy={uploading} onBusy={setUploading}
        onError={setError} onChange={content => setFormData(prev => ({...prev,content}))}/>
      {/* Imagen de Portada con Preview */}
      <div className="p-4 bg-slate-50 rounded-xl border border-brand-border space-y-2">
        <label className="block text-xs font-bold text-brand-deep flex items-center gap-1.5">
          <ImageIcon className="w-3.5 h-3.5 text-brand-primary" />
          <span>Imagen de Portada (Opcional - JPG, PNG, WEBP)</span>
        </label>
        <div className="flex flex-col sm:flex-row items-center gap-3">
          <input
            type="text"
            value={formData.coverImageUrl || ''}
            onChange={(e) => setFormData({ ...formData, coverImageUrl: e.target.value })}
            placeholder="URL de la imagen o subir archivo directo ->"
            className="flex-1 text-xs p-2.5 rounded-lg border border-brand-border focus:ring-2 focus:ring-brand-sky focus:outline-none bg-brand-white text-brand-ink"
          />
          <label className="inline-flex items-center gap-2 bg-brand-primary hover:bg-brand-deep text-white px-3.5 py-2.5 rounded-lg text-xs font-bold cursor-pointer transition-colors shrink-0">
            <Upload className="w-3.5 h-3.5" />
            <span>{uploading ? 'Subiendo...' : 'Subir Archivo'}</span>
            <input
              type="file"
              accept="image/*"
              onChange={handleImageUpload}
              disabled={uploading || saving}
              className="hidden"
            />
          </label>
          {formData.coverImageUrl && (
            <button
              type="button"
              onClick={() => setFormData({ ...formData, coverImageUrl: '' })}
              className="p-2 text-rose-600 hover:bg-rose-50 rounded transition-colors"
              title="Quitar imagen"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          )}
        </div>
        {formData.coverImageUrl && (
          <div className="mt-2 p-2 bg-brand-wash rounded-lg border border-brand-border inline-flex items-center gap-3">
            <img
              src={formData.coverImageUrl}
              alt="Vista previa"
              className="h-16 w-24 object-cover rounded border border-brand-border"
            />
            <div className="text-[11px] text-brand-slate">
              <p className="font-bold text-brand-deep">Vista previa cargada</p>
              <p className="truncate max-w-[200px]">{formData.coverImageUrl}</p>
            </div>
          </div>
        )}
      </div>

      {/* Destacar Noticia */}
      <div className="flex items-center gap-2 pt-1">
        <input
          type="checkbox"
          id="featured-checkbox"
          checked={formData.featured}
          onChange={(e) => setFormData({ ...formData, featured: e.target.checked })}
          className="h-4 w-4 rounded text-brand-primary cursor-pointer"
        />
        <label htmlFor="featured-checkbox" className="text-xs font-bold text-brand-deep cursor-pointer flex items-center gap-1.5">
          <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-400" />
          <span>Destacar en Portada Principal</span>
        </label>
      </div>

      <div className="flex justify-end gap-2 pt-4 border-t border-brand-border">
        <button
          type="button"
          onClick={() => window.location.assign('/backoffice/noticias')}
          className="px-4 py-2 border border-brand-border rounded-lg text-xs font-bold text-brand-slate hover:bg-slate-100 transition-colors"
        >
          Cancelar
        </button>
        <button
          type="submit"
          disabled={uploading || saving}
          className="px-6 py-2 bg-brand-primary text-brand-white rounded-lg text-xs font-bold hover:bg-brand-deep transition-colors shadow-sm disabled:opacity-50"
        >
          {saving ? 'Guardando…' : uploading ? 'Subiendo imagen...' : editingId ? 'Guardar Cambios' : 'Publicar Noticia'}
        </button>
      </div>
    </form>
  </div>;
}
