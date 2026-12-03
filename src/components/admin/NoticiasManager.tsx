import React, { useState, useEffect, useMemo } from 'react';
import {
  Newspaper,
  Plus,
  Search,
  Pencil,
  Trash2,
  Calendar,
  ExternalLink,
  Upload,
  CheckCircle2,
  AlertCircle,
  X,
  RefreshCw,
  Star,
  Eye,
  Image as ImageIcon,
} from 'lucide-react';

interface NoticiaItem {
  _id?: string;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  category: 'Institucional' | 'Cereales' | 'Hacienda' | 'Comunidad' | 'Avisos y Servicios';
  coverImageUrl?: string;
  featured: boolean;
  publishedAt: string;
}

const CATEGORIES = ['Todas', 'Institucional', 'Cereales', 'Hacienda', 'Comunidad', 'Avisos y Servicios'];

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

export default function NoticiasManager() {
  const [noticias, setNoticias] = useState<NoticiaItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('Todas');

  const [formData, setFormData] = useState<NoticiaItem>({
    title: '',
    slug: '',
    excerpt: '',
    content: '',
    category: 'Institucional',
    coverImageUrl: '',
    featured: false,
    publishedAt: new Date().toISOString(),
  });

  const loadNoticias = async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/noticias');
      const data = await res.json();
      if (Array.isArray(data)) {
        setNoticias(data);
      }
    } catch {
      setMessage({ type: 'error', text: 'Error al conectar con la base de noticias' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadNoticias();
  }, []);

  // Auto-dismiss toast
  useEffect(() => {
    if (message) {
      const t = setTimeout(() => setMessage(null), 4000);
      return () => clearTimeout(t);
    }
  }, [message]);

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    const body = new FormData();
    body.append('file', file);

    try {
      const res = await fetch('/api/upload', {
        method: 'POST',
        body,
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Error al subir imagen');

      setFormData((prev) => ({ ...prev, coverImageUrl: data.file.url }));
      setMessage({ type: 'success', text: `Imagen cargada con éxito: ${file.name}` });
    } catch (err: any) {
      setMessage({ type: 'error', text: err.message });
    } finally {
      setUploading(false);
    }
  };

  const handleOpenCreate = () => {
    setEditingId(null);
    setFormData({
      title: '',
      slug: '',
      excerpt: '',
      content: '',
      category: 'Institucional',
      coverImageUrl: '',
      featured: false,
      publishedAt: new Date().toISOString().split('T')[0],
    });
    setShowModal(true);
  };

  const handleOpenEdit = (n: NoticiaItem) => {
    setEditingId(n._id || null);
    setFormData({
      ...n,
      publishedAt: new Date(n.publishedAt).toISOString().split('T')[0],
    });
    setShowModal(true);
  };

  const handleTitleChange = (val: string) => {
    setFormData((prev) => {
      // If creating new and slug was auto-generated or empty, keep it synced
      if (!editingId && (!prev.slug || prev.slug === slugify(prev.title))) {
        return { ...prev, title: val, slug: slugify(val) };
      }
      return { ...prev, title: val };
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.title.trim()) return;

    try {
      const url = editingId ? `/api/noticias/${editingId}` : '/api/noticias';
      const method = editingId ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...formData,
          slug: formData.slug || slugify(formData.title),
        }),
      });

      if (!res.ok) throw new Error('Error al guardar la noticia en el servidor');

      setShowModal(false);
      loadNoticias();
      setMessage({
        type: 'success',
        text: editingId ? 'Noticia actualizada correctamente' : '¡Nueva noticia publicada en el portal!',
      });
    } catch (err: any) {
      setMessage({ type: 'error', text: err.message });
    }
  };

  const handleDelete = async (id?: string) => {
    if (!id) return;
    if (!window.confirm('¿Está seguro de eliminar este artículo? Esta acción no se puede deshacer.')) return;

    try {
      const res = await fetch(`/api/noticias/${id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Error al eliminar');
      loadNoticias();
      setMessage({ type: 'success', text: 'Publicación eliminada' });
    } catch (err: any) {
      setMessage({ type: 'error', text: err.message });
    }
  };

  // Filtered list
  const filteredNoticias = useMemo(() => {
    return noticias.filter((n) => {
      const matchesSearch =
        n.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        n.excerpt.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesCategory = selectedCategory === 'Todas' || n.category === selectedCategory;
      return matchesSearch && matchesCategory;
    });
  }, [noticias, searchQuery, selectedCategory]);

  return (
    <div className="space-y-6">
      
      {/* Toast Flotante */}
      {message && (
        <div
          className={`fixed bottom-6 right-6 z-50 p-4 rounded-xl shadow-xl flex items-center gap-3 border text-xs font-bold animate-in slide-in-from-bottom-5 duration-200 ${
            message.type === 'success'
              ? 'bg-emerald-900 text-emerald-100 border-emerald-600'
              : 'bg-rose-900 text-rose-100 border-rose-600'
          }`}
          role="status"
        >
          {message.type === 'success' ? (
            <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
          ) : (
            <AlertCircle className="w-5 h-5 text-rose-400 shrink-0" />
          )}
          <span>{message.text}</span>
          <button onClick={() => setMessage(null)} className="ml-2 text-white/60 hover:text-white p-1">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Header Superior */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-brand-white p-6 rounded-xl border border-brand-border shadow-xs">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <div className="w-7 h-7 rounded-lg bg-sky-50 text-brand-sky flex items-center justify-center">
              <Newspaper className="w-4 h-4" />
            </div>
            <h1 className="text-xl sm:text-2xl font-black text-brand-deep tracking-tight">
              Noticias & Comunicados Oficiales
            </h1>
          </div>
          <p className="text-xs text-brand-slate">
            Redactá circulares institucionales, avisos a asociados y artículos agropecuarios publicados en <code className="bg-brand-wash px-1.5 py-0.5 rounded text-[11px] font-mono text-brand-primary">/noticias</code>.
          </p>
        </div>

        <button
          onClick={handleOpenCreate}
          className="bg-brand-primary hover:bg-brand-deep text-brand-white px-5 py-2.5 rounded-lg text-xs font-bold uppercase tracking-wider transition-all shadow-sm cursor-pointer inline-flex items-center gap-2 active:scale-95 shrink-0"
        >
          <Plus className="w-4 h-4 text-brand-sky" />
          <span>Redactar Noticia</span>
        </button>
      </div>

      {/* Barra de Filtros y Búsqueda */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-brand-white p-4 rounded-xl border border-brand-border shadow-xs">
        <div className="relative flex-grow max-w-md">
          <Search className="w-4 h-4 text-brand-slate absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Buscar por título, contenido o resumen..."
            className="w-full pl-9 pr-3 py-2 text-xs bg-slate-50 border border-brand-border rounded-lg text-brand-ink focus:outline-none focus:ring-2 focus:ring-brand-sky focus:bg-white transition-all font-medium"
          />
          {searchQuery && (
            <button onClick={() => setSearchQuery('')} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-brand-slate hover:text-brand-ink">
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Categorías */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
                selectedCategory === cat
                  ? 'bg-brand-primary text-brand-white shadow-2xs'
                  : 'bg-slate-100 text-brand-slate hover:bg-brand-wash hover:text-brand-deep'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Tabla Enriquecida de Noticias */}
      <div className="bg-brand-white rounded-xl border border-brand-border shadow-xs overflow-hidden">
        {loading ? (
          <div className="p-16 text-center text-xs text-brand-slate flex flex-col items-center justify-center gap-2">
            <RefreshCw className="w-5 h-5 text-brand-sky animate-spin" />
            <span>Cargando noticias y comunicados...</span>
          </div>
        ) : filteredNoticias.length === 0 ? (
          <div className="p-12 text-center text-xs text-brand-slate space-y-2">
            <p className="font-semibold">No se encontraron artículos con los filtros aplicados.</p>
            <button
              onClick={() => { setSearchQuery(''); setSelectedCategory('Todas'); }}
              className="text-brand-primary font-bold underline hover:no-underline"
            >
              Mostrar todas las noticias
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-brand-deep uppercase text-[11px] font-extrabold tracking-wider border-b border-brand-border">
                <tr>
                  <th className="py-3.5 px-4">Artículo / Portada</th>
                  <th className="py-3.5 px-4">Categoría</th>
                  <th className="py-3.5 px-4">Fecha Publicación</th>
                  <th className="py-3.5 px-4 text-center">Destacada</th>
                  <th className="py-3.5 px-4 text-center">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-brand-border/60">
                {filteredNoticias.map((n) => (
                  <tr key={n._id} className="hover:bg-brand-wash/40 transition-colors">
                    
                    {/* Artículo con Miniatura */}
                    <td className="py-3 px-4 max-w-md">
                      <div className="flex items-center gap-3">
                        {n.coverImageUrl ? (
                          <img
                            src={n.coverImageUrl}
                            alt=""
                            className="w-12 h-10 object-cover rounded-lg border border-brand-border shrink-0"
                          />
                        ) : (
                          <div className="w-12 h-10 rounded-lg bg-slate-100 border border-brand-border flex items-center justify-center text-brand-slate shrink-0">
                            <ImageIcon className="w-4 h-4 text-brand-slate/60" />
                          </div>
                        )}
                        <div className="truncate">
                          <strong className="font-extrabold text-sm text-brand-ink block truncate">
                            {n.title}
                          </strong>
                          <span className="text-[11px] text-brand-slate truncate block font-normal">
                            {n.excerpt || 'Sin resumen'}
                          </span>
                        </div>
                      </div>
                    </td>

                    <td className="py-3 px-4">
                      <span className="bg-brand-wash text-brand-primary font-bold px-2.5 py-1 rounded-md text-[10px] uppercase tracking-wider border border-brand-border/60">
                        {n.category}
                      </span>
                    </td>

                    <td className="py-3 px-4 whitespace-nowrap">
                      <div className="flex items-center gap-1.5 text-brand-slate font-medium">
                        <Calendar className="w-3.5 h-3.5 text-brand-sky shrink-0" />
                        <span>{new Date(n.publishedAt).toLocaleDateString('es-AR', { day: '2-digit', month: 'short', year: 'numeric' })}</span>
                      </div>
                    </td>

                    <td className="py-3 px-4 text-center">
                      {n.featured ? (
                        <span className="inline-flex items-center gap-1 text-[11px] font-black text-amber-700 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded-full">
                          <Star className="w-3 h-3 fill-amber-400" />
                          <span>Sí</span>
                        </span>
                      ) : (
                        <span className="text-slate-300 text-[11px]">—</span>
                      )}
                    </td>

                    <td className="py-3 px-4 text-center">
                      <div className="flex items-center justify-center gap-1.5">
                        <a
                          href={`/noticias/${n.slug}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="bg-slate-100 hover:bg-slate-200 text-brand-deep p-1.5 rounded-lg border border-brand-border inline-flex items-center transition-colors"
                          title="Ver en vivo en el sitio público"
                        >
                          <Eye className="w-3.5 h-3.5" />
                        </a>

                        <button
                          onClick={() => handleOpenEdit(n)}
                          className="bg-brand-wash hover:bg-brand-pale text-brand-primary font-bold text-xs p-1.5 rounded-lg border border-brand-border inline-flex items-center gap-1 transition-colors cursor-pointer"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                          <span>Editar</span>
                        </button>
                        
                        <button
                          onClick={() => handleDelete(n._id)}
                          className="text-rose-600 hover:text-rose-800 hover:bg-rose-50 p-1.5 rounded-lg transition-colors cursor-pointer"
                          title="Eliminar noticia"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <div className="p-3 bg-slate-50 border-t border-brand-border flex items-center justify-between text-[11px] text-brand-slate font-medium">
          <span>Mostrando {filteredNoticias.length} de {noticias.length} publicaciones</span>
          <span className="text-brand-primary font-semibold">Publicación inmediata sin build requerido</span>
        </div>
      </div>

      {/* Modal Crear / Editar Noticia */}
      {showModal && (
        <div className="fixed inset-0 z-50 bg-brand-deep/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-brand-white rounded-2xl p-6 sm:p-8 max-w-3xl w-full shadow-2xl border border-brand-border space-y-5 my-8 animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between border-b border-brand-border pb-3">
              <h2 className="text-lg font-extrabold text-brand-deep flex items-center gap-2">
                <Newspaper className="w-5 h-5 text-brand-primary" />
                <span>{editingId ? 'Editar Noticia / Comunicado' : 'Redactar Nueva Publicación'}</span>
              </h2>
              <button onClick={() => setShowModal(false)} className="p-1 rounded-lg text-brand-slate hover:text-brand-deep">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-brand-deep mb-1">Título de la Noticia *</label>
                <input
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
                  <label className="block text-xs font-bold text-brand-deep mb-1">Categoría *</label>
                  <select
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value as any })}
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
                  <label className="block text-xs font-bold text-brand-deep mb-1">Fecha de Emisión *</label>
                  <input
                    type="date"
                    required
                    value={formData.publishedAt}
                    onChange={(e) => setFormData({ ...formData, publishedAt: e.target.value })}
                    className="w-full px-3 py-2 border border-brand-border rounded-lg text-xs bg-slate-50 font-bold focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-sky"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-brand-deep mb-1">Identificador URL (Slug)</label>
                  <input
                    type="text"
                    value={formData.slug}
                    onChange={(e) => setFormData({ ...formData, slug: slugify(e.target.value) })}
                    className="w-full px-3 py-2 border border-brand-border rounded-lg text-xs bg-slate-50 font-mono focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-sky"
                    placeholder="asamblea-general-2026"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-brand-deep mb-1">
                  Bajada / Resumen (Aparece en portada y redes sociales) *
                </label>
                <textarea
                  rows={2}
                  required
                  value={formData.excerpt}
                  onChange={(e) => setFormData({ ...formData, excerpt: e.target.value })}
                  className="w-full px-3 py-2 border border-brand-border rounded-lg text-xs bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-sky"
                  placeholder="Síntesis breve de 140 a 180 caracteres que anticipa el contenido..."
                ></textarea>
              </div>

              <div>
                <label className="block text-xs font-bold text-brand-deep mb-1 flex items-center justify-between">
                  <span>Cuerpo del Artículo *</span>
                  <span className="text-[11px] text-brand-slate font-normal">Separar párrafos con doble salto de línea</span>
                </label>
                <textarea
                  rows={8}
                  required
                  value={formData.content}
                  onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                  className="w-full px-3 py-2.5 border border-brand-border rounded-lg text-xs bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-sky leading-relaxed font-sans"
                  placeholder="Escriba aquí el comunicado completo..."
                ></textarea>
              </div>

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
                      disabled={uploading}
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
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2 border border-brand-border rounded-lg text-xs font-bold text-brand-slate hover:bg-slate-100 transition-colors"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={uploading}
                  className="px-6 py-2 bg-brand-primary text-brand-white rounded-lg text-xs font-bold hover:bg-brand-deep transition-colors shadow-sm disabled:opacity-50"
                >
                  {uploading ? 'Subiendo imagen...' : editingId ? 'Guardar Cambios' : 'Publicar Noticia'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
