import React, { useState, useEffect, useMemo } from 'react';
import {
  Sprout,
  Plus,
  Search,
  Pencil,
  Trash2,
  Star,
  CheckCircle2,
  AlertCircle,
  X,
  RefreshCw,
  Tag,
  Sparkles,
  ExternalLink,
} from 'lucide-react';

interface InsumoItem {
  _id?: string;
  title: string;
  category: 'Semillas' | 'Fertilizantes' | 'Fitosanitarios' | 'Nutrición Animal' | 'Combustibles y Lubricantes';
  brand: string;
  description: string;
  promotionText?: string;
  featured: boolean;
  contactPerson?: string;
}

const CATEGORIES = [
  'Todas',
  'Semillas',
  'Fertilizantes',
  'Fitosanitarios',
  'Nutrición Animal',
  'Combustibles y Lubricantes',
];

export default function InsumosManager({ selection, refresh }: { selection: { id?: string }; refresh: () => void }) {
  const [insumos, setInsumos] = useState<InsumoItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('Todas');

  const [formData, setFormData] = useState<InsumoItem>({
    title: '',
    category: 'Semillas',
    brand: '',
    description: '',
    promotionText: '',
    featured: false,
    contactPerson: 'Ingeniería Agronómica Cooperativa Carhué',
  });

  const loadInsumos = async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/insumos');
      const data = await res.json();
      if (Array.isArray(data)) {
        setInsumos(data);
      }
    } catch {
      setMessage({ type: 'error', text: 'Error al conectar con el catálogo de insumos' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadInsumos();
  }, []);

  // Auto-dismiss toast
  useEffect(() => {
    if (message) {
      const t = setTimeout(() => setMessage(null), 4000);
      return () => clearTimeout(t);
    }
  }, [message]);

  const handleOpenCreate = () => {
    setEditingId(null);
    setFormData({
      title: '',
      category: 'Semillas',
      brand: '',
      description: '',
      promotionText: '',
      featured: false,
      contactPerson: 'Ingeniería Agronómica Cooperativa Carhué',
    });
    setShowModal(true);
  };

  const opened = React.useRef<typeof selection | null>(null);
  useEffect(() => {
    if (opened.current === selection || loading) return;
    opened.current = selection;
    if (selection.id === 'nuevo') handleOpenCreate();
    else if (selection.id) {
      const item = insumos.find(i => i._id === selection.id);
      if (item) handleOpenEdit(item);
    }
  }, [selection, insumos, loading]);

  const handleOpenEdit = (item: InsumoItem) => {
    setEditingId(item._id || null);
    setFormData(item);
    setShowModal(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.title.trim()) return;

    try {
      const url = editingId ? `/api/insumos/${editingId}` : '/api/insumos';
      const method = editingId ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      if (!res.ok) throw new Error('Error al guardar el insumo');

      setShowModal(false);
      refresh();
      loadInsumos();
      setMessage({
        type: 'success',
        text: editingId ? 'Insumo actualizado exitosamente' : '¡Nuevo insumo agregado al catálogo!',
      });
    } catch (err: any) {
      setMessage({ type: 'error', text: err.message });
    }
  };

  const handleDelete = async (id?: string) => {
    if (!id) return;
    if (!window.confirm('¿Está seguro de eliminar este producto del catálogo?')) return;

    try {
      const res = await fetch(`/api/insumos/${id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Error al eliminar');
      refresh();
      loadInsumos();
      setMessage({ type: 'success', text: 'Insumo eliminado del catálogo' });
    } catch (err: any) {
      setMessage({ type: 'error', text: err.message });
    }
  };

  // Filtered list
  const filteredInsumos = useMemo(() => {
    return insumos.filter((item) => {
      const matchesSearch =
        item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.brand.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (item.promotionText && item.promotionText.toLowerCase().includes(searchQuery.toLowerCase()));
      const matchesCategory = selectedCategory === 'Todas' || item.category === selectedCategory;
      return matchesSearch && matchesCategory;
    });
  }, [insumos, searchQuery, selectedCategory]);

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
            <div className="w-7 h-7 rounded-lg bg-lime-50 text-lime-800 flex items-center justify-center">
              <Sprout className="w-4 h-4" />
            </div>
            <h1 className="text-xl sm:text-2xl font-black text-brand-deep tracking-tight">
              Catálogo de insumos y semillas
            </h1>
          </div>
          <p className="text-xs text-brand-slate">
            Catálogo de semillas, agroquímicos, fertilizantes, combustibles y planes canje publicados en <code className="bg-brand-wash px-1.5 py-0.5 rounded text-[11px] font-mono text-brand-primary">/insumos</code>.
          </p>
        </div>

        <button
          onClick={handleOpenCreate}
          className="bg-brand-primary hover:bg-brand-deep text-brand-white px-5 py-2.5 rounded-lg text-xs font-bold uppercase tracking-wider transition-all shadow-sm cursor-pointer inline-flex items-center gap-2 active:scale-95 shrink-0"
        >
          <Plus className="w-4 h-4 text-brand-sky" />
          <span>Agregar Insumo</span>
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
            placeholder="Buscar por producto, marca o beneficio canje..."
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

      {/* Tabla de Insumos */}
      <div className="bg-brand-white rounded-xl border border-brand-border shadow-xs overflow-hidden">
        {loading ? (
          <div className="p-16 text-center text-xs text-brand-slate flex flex-col items-center justify-center gap-2">
            <RefreshCw className="w-5 h-5 text-brand-sky animate-spin" />
            <span>Cargando catálogo de insumos...</span>
          </div>
        ) : filteredInsumos.length === 0 ? (
          <div className="p-12 text-center text-xs text-brand-slate space-y-2">
            <p className="font-semibold">No se encontraron insumos con los filtros actuales.</p>
            <button
              onClick={() => { setSearchQuery(''); setSelectedCategory('Todas'); }}
              className="text-brand-primary font-bold underline hover:no-underline"
            >
              Mostrar todo el catálogo
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-brand-deep uppercase text-[11px] font-extrabold tracking-wider border-b border-brand-border">
                <tr>
                  <th className="py-3.5 px-4">Categoría</th>
                  <th className="py-3.5 px-4">Producto / Línea</th>
                  <th className="py-3.5 px-4">Marca / Alianza</th>
                  <th className="py-3.5 px-4">Promoción / Canje</th>
                  <th className="py-3.5 px-4 text-center">Destacado</th>
                  <th className="py-3.5 px-4 text-center">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-brand-border/60">
                {filteredInsumos.map((item) => (
                  <tr key={item._id} className="hover:bg-brand-wash/40 transition-colors">
                    <td className="py-3 px-4">
                      <span className="bg-brand-wash text-brand-primary font-bold px-2 py-0.5 rounded text-[10px] uppercase border border-brand-border/60">
                        {item.category}
                      </span>
                    </td>

                    <td className="py-3 px-4">
                      <strong className="font-extrabold text-sm text-brand-ink block">
                        {item.title}
                      </strong>
                      <span className="text-[11px] text-brand-slate line-clamp-1 font-normal">
                        {item.description || 'Sin descripción detallada'}
                      </span>
                    </td>

                    <td className="py-3 px-4 font-semibold text-brand-slate">
                      <span className="bg-slate-100 text-brand-deep px-2 py-0.5 rounded text-[11px] border border-brand-border/60">
                        {item.brand || 'Cooperativa'}
                      </span>
                    </td>

                    <td className="py-3 px-4">
                      {item.promotionText ? (
                        <span className="inline-flex items-center gap-1 text-[11px] font-bold text-amber-800 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded">
                          <Tag className="w-3 h-3 text-amber-600" />
                          <span>{item.promotionText}</span>
                        </span>
                      ) : (
                        <span className="text-slate-300 text-[11px]">—</span>
                      )}
                    </td>

                    <td className="py-3 px-4 text-center">
                      {item.featured ? (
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
                        <button
                          onClick={() => handleOpenEdit(item)}
                          className="bg-brand-wash hover:bg-brand-pale text-brand-primary font-bold text-xs p-1.5 rounded-lg border border-brand-border inline-flex items-center gap-1 transition-colors cursor-pointer"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                          <span>Editar</span>
                        </button>
                        <button
                          onClick={() => handleDelete(item._id)}
                          className="text-rose-600 hover:text-rose-800 hover:bg-rose-50 p-1.5 rounded-lg transition-colors cursor-pointer"
                          title="Eliminar insumo"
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
          <span>Mostrando {filteredInsumos.length} de {insumos.length} líneas de insumos</span>
          <span className="text-brand-primary font-semibold">Integrado con Calculadora Canje Cereal</span>
        </div>
      </div>

      {/* Modal Crear / Editar Insumo */}
      {showModal && (
        <div className="fixed inset-0 z-50 bg-brand-deep/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-brand-white rounded-2xl p-6 sm:p-8 max-w-xl w-full shadow-2xl border border-brand-border space-y-4 my-8 animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between border-b border-brand-border pb-3">
              <h2 className="text-lg font-extrabold text-brand-deep flex items-center gap-2">
                <Sprout className="w-5 h-5 text-brand-primary" />
                <span>{editingId ? 'Editar Insumo del Catálogo' : 'Agregar Insumo al Catálogo'}</span>
              </h2>
              <button onClick={() => setShowModal(false)} className="p-1 rounded-lg text-brand-slate hover:text-brand-deep">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-brand-deep mb-1">Nombre del Producto / Línea *</label>
                <input
                  type="text"
                  required
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  className="w-full px-3 py-2 border border-brand-border rounded-lg text-xs bg-slate-50 font-bold focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-sky"
                  placeholder="Ej: Semillas de Maíz y Girasol - Campaña 2026/2027"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-brand-deep mb-1">Categoría *</label>
                  <select
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value as any })}
                    className="w-full px-3 py-2 border border-brand-border rounded-lg text-xs bg-slate-50 font-bold focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-sky"
                  >
                    <option value="Semillas">Semillas</option>
                    <option value="Fertilizantes">Fertilizantes</option>
                    <option value="Fitosanitarios">Fitosanitarios</option>
                    <option value="Nutrición Animal">Nutrición Animal</option>
                    <option value="Combustibles y Lubricantes">Combustibles y Lubricantes</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-brand-deep mb-1">Marca / Proveedor</label>
                  <input
                    type="text"
                    value={formData.brand}
                    onChange={(e) => setFormData({ ...formData, brand: e.target.value })}
                    className="w-full px-3 py-2 border border-brand-border rounded-lg text-xs bg-slate-50 font-semibold focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-sky"
                    placeholder="Ej: Nidera / ACA / Yara / Puma"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-brand-deep mb-1">Promoción o Beneficio Canje</label>
                <input
                  type="text"
                  value={formData.promotionText || ''}
                  onChange={(e) => setFormData({ ...formData, promotionText: e.target.value })}
                  className="w-full px-3 py-2 border border-brand-border rounded-lg text-xs bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-sky"
                  placeholder="Ej: Plan Canje Cereal disponible con entrega a cosecha"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-brand-deep mb-1">Contacto o Asesor Técnico</label>
                <input
                  type="text"
                  value={formData.contactPerson || ''}
                  onChange={(e) => setFormData({ ...formData, contactPerson: e.target.value })}
                  className="w-full px-3 py-2 border border-brand-border rounded-lg text-xs bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-sky"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-brand-deep mb-1">Descripción y Detalles Agronómicos</label>
                <textarea
                  rows={3}
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="w-full px-3 py-2 border border-brand-border rounded-lg text-xs bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-sky leading-relaxed"
                  placeholder="Variedades, formulaciones químicas, dosis recomendadas..."
                ></textarea>
              </div>

              <div className="flex items-center gap-2 pt-1">
                <input
                  type="checkbox"
                  id="featured-insumo"
                  checked={formData.featured}
                  onChange={(e) => setFormData({ ...formData, featured: e.target.checked })}
                  className="h-4 w-4 rounded text-brand-primary cursor-pointer"
                />
                <label htmlFor="featured-insumo" className="text-xs font-bold text-brand-deep cursor-pointer flex items-center gap-1.5">
                  <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-400" />
                  <span>Destacar en Catálogo Principal</span>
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
                  className="px-5 py-2 bg-brand-primary text-brand-white rounded-lg text-xs font-bold hover:bg-brand-deep transition-colors shadow-sm"
                >
                  {editingId ? 'Guardar Cambios' : 'Registrar Insumo'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
