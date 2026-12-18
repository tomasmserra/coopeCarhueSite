import React, { useState, useEffect, useMemo } from 'react';
import {
  Newspaper, Image as ImageIcon,
  Plus,
  Search,
  Pencil,
  Trash2,
  Calendar,
  CheckCircle2,
  AlertCircle,
  X,
  RefreshCw,
  Star,
  Eye,
} from 'lucide-react';

export interface NoticiaItem {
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

export default function NoticiasManager() {
  const [noticias, setNoticias] = useState<NoticiaItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('Todas');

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
    const saved = sessionStorage.getItem('noticia-guardada');
    if (saved) {
      setMessage({type:'success',text:saved});
      sessionStorage.removeItem('noticia-guardada');
    }
    loadNoticias();
  }, []);

  // Auto-dismiss toast
  useEffect(() => {
    if (message) {
      const t = setTimeout(() => setMessage(null), 4000);
      return () => clearTimeout(t);
    }
  }, [message]);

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

        <a
          href="/backoffice/noticias/nueva"
          className="bg-brand-primary hover:bg-brand-deep text-brand-white px-5 py-2.5 rounded-lg text-xs font-bold uppercase tracking-wider transition-all shadow-sm cursor-pointer inline-flex items-center gap-2 active:scale-95 shrink-0"
        >
          <Plus className="w-4 h-4 text-brand-sky" />
          <span>Redactar Noticia</span>
        </a>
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

                        <a
                          href={`/backoffice/noticias/${n._id}`}
                          className="bg-brand-wash hover:bg-brand-pale text-brand-primary font-bold text-xs p-1.5 rounded-lg border border-brand-border inline-flex items-center gap-1 transition-colors cursor-pointer"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                          <span>Editar</span>
                        </a>
                        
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

    </div>
  );
}
