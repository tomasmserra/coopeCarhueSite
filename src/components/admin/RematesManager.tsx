import React, { useState, useEffect, useMemo } from 'react';
import {
  Beef,
  Plus,
  Search,
  Filter,
  Image as ImageIcon,
  FileText,
  Pencil,
  Trash2,
  Calendar,
  Clock,
  MapPin,
  ExternalLink,
  Upload,
  CheckCircle2,
  AlertCircle,
  X,
  RefreshCw,
  Eye,
} from 'lucide-react';

interface RemateItem {
  _id?: string;
  title: string;
  date: string;
  time: string;
  location: string;
  auctioneer: string;
  category: 'Invernada y Cría' | 'Gordo' | 'Reproductores' | 'Especial';
  headsEstimated: number;
  flyerUrl?: string;
  catalogPdfUrl?: string;
  status: 'proximo' | 'en_curso' | 'finalizado' | 'suspendido';
  observations?: string;
}

export default function RematesManager() {
  const [remates, setRemates] = useState<RemateItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'proximo' | 'en_curso' | 'finalizado' | 'suspendido'>('all');

  const [formData, setFormData] = useState<RemateItem>({
    title: '',
    date: new Date().toISOString().split('T')[0],
    time: '14:30 hs',
    location: 'Predio Ferial Carhué',
    auctioneer: 'Cooperativa Agrícola Ganadera de Carhué',
    category: 'Invernada y Cría',
    headsEstimated: 1000,
    status: 'proximo',
    observations: '',
    flyerUrl: '',
    catalogPdfUrl: '',
  });

  const loadRemates = async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/remates?status=all');
      const data = await res.json();
      if (Array.isArray(data)) {
        setRemates(data);
      }
    } catch {
      setMessage({ type: 'error', text: 'Error al conectar con el servidor de remates' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadRemates();
  }, []);

  // Auto-dismiss toast
  useEffect(() => {
    if (message) {
      const t = setTimeout(() => setMessage(null), 4000);
      return () => clearTimeout(t);
    }
  }, [message]);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>, field: 'flyerUrl' | 'catalogPdfUrl') => {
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
      if (!res.ok) throw new Error(data.error || 'Error al subir archivo');

      setFormData((prev) => ({ ...prev, [field]: data.file.url }));
      setMessage({ type: 'success', text: `Archivo cargado exitosamente: ${file.name}` });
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
      date: new Date().toISOString().split('T')[0],
      time: '14:30 hs',
      location: 'Predio Ferial Carhué',
      auctioneer: 'Cooperativa Agrícola Ganadera de Carhué',
      category: 'Invernada y Cría',
      headsEstimated: 1000,
      status: 'proximo',
      observations: '',
      flyerUrl: '',
      catalogPdfUrl: '',
    });
    setShowModal(true);
  };

  const handleOpenEdit = (remate: RemateItem) => {
    setEditingId(remate._id || null);
    setFormData({
      ...remate,
      date: new Date(remate.date).toISOString().split('T')[0],
    });
    setShowModal(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const url = editingId ? `/api/remates/${editingId}` : '/api/remates';
      const method = editingId ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      if (!res.ok) throw new Error('Error al guardar el remate feria');

      setShowModal(false);
      loadRemates();
      setMessage({ type: 'success', text: editingId ? '¡Remate actualizado correctamente!' : '¡Nuevo remate publicado en el portal!' });
    } catch (err: any) {
      setMessage({ type: 'error', text: err.message });
    }
  };

  const handleDelete = async (id?: string) => {
    if (!id) return;
    if (!window.confirm('¿Está seguro de eliminar este remate feria?')) return;

    try {
      const res = await fetch(`/api/remates/${id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Error al eliminar');
      loadRemates();
      setMessage({ type: 'success', text: 'Remate eliminado con éxito' });
    } catch (err: any) {
      setMessage({ type: 'error', text: err.message });
    }
  };

  // Filtered list
  const filteredRemates = useMemo(() => {
    return remates.filter((r) => {
      const matchesSearch =
        r.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        r.location.toLowerCase().includes(searchQuery.toLowerCase()) ||
        r.category.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesStatus = statusFilter === 'all' || r.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [remates, searchQuery, statusFilter]);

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
            <div className="w-7 h-7 rounded-lg bg-emerald-50 text-emerald-700 flex items-center justify-center">
              <Beef className="w-4 h-4" />
            </div>
            <h1 className="text-xl sm:text-2xl font-black text-brand-deep tracking-tight">
              Hacienda & Remates Feria
            </h1>
          </div>
          <p className="text-xs text-brand-slate">
            Administrá las fechas de remates presenciales y televisados, catálogos PDF y cantidad de cabezas inscriptas.
          </p>
        </div>

        <button
          onClick={handleOpenCreate}
          className="bg-brand-primary hover:bg-brand-deep text-brand-white px-5 py-2.5 rounded-lg text-xs font-bold uppercase tracking-wider transition-all shadow-sm cursor-pointer inline-flex items-center gap-2 active:scale-95 shrink-0"
        >
          <Plus className="w-4 h-4 text-brand-sky" />
          <span>Publicar Nuevo Remate</span>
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
            placeholder="Buscar por título, predio o categoría..."
            className="w-full pl-9 pr-3 py-2 text-xs bg-slate-50 border border-brand-border rounded-lg text-brand-ink focus:outline-none focus:ring-2 focus:ring-brand-sky focus:bg-white transition-all font-medium"
          />
          {searchQuery && (
            <button onClick={() => setSearchQuery('')} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-brand-slate hover:text-brand-ink">
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Pestañas de Estado */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
          {(['all', 'proximo', 'en_curso', 'finalizado', 'suspendido'] as const).map((st) => (
            <button
              key={st}
              onClick={() => setStatusFilter(st)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer whitespace-nowrap capitalize ${
                statusFilter === st
                  ? 'bg-brand-primary text-brand-white shadow-2xs'
                  : 'bg-slate-100 text-brand-slate hover:bg-brand-wash hover:text-brand-deep'
              }`}
            >
              {st === 'all' ? 'Todos' : st === 'proximo' ? 'Próximos' : st === 'en_curso' ? 'En Curso' : st === 'finalizado' ? 'Finalizados' : 'Suspendidos'}
            </button>
          ))}
        </div>
      </div>

      {/* Listado de Remates en Tabla Enriquecida */}
      <div className="bg-brand-white rounded-xl border border-brand-border shadow-xs overflow-hidden">
        {loading ? (
          <div className="p-16 text-center text-xs text-brand-slate flex flex-col items-center justify-center gap-2">
            <RefreshCw className="w-5 h-5 text-brand-sky animate-spin" />
            <span>Cargando registro de remates feria...</span>
          </div>
        ) : filteredRemates.length === 0 ? (
          <div className="p-12 text-center text-xs text-brand-slate space-y-2">
            <p className="font-semibold">No se encontraron remates con los filtros seleccionados.</p>
            <button
              onClick={() => { setSearchQuery(''); setStatusFilter('all'); }}
              className="text-brand-primary font-bold underline hover:no-underline"
            >
              Restablecer filtros
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-brand-deep uppercase text-[11px] font-extrabold tracking-wider border-b border-brand-border">
                <tr>
                  <th className="py-3.5 px-4">Fecha & Hora</th>
                  <th className="py-3.5 px-4">Remate / Ubicación</th>
                  <th className="py-3.5 px-4">Categoría</th>
                  <th className="py-3.5 px-4 text-center">Cabezas</th>
                  <th className="py-3.5 px-4 text-center">Estado</th>
                  <th className="py-3.5 px-4 text-center">Material</th>
                  <th className="py-3.5 px-4 text-center">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-brand-border/60">
                {filteredRemates.map((r) => (
                  <tr key={r._id} className="hover:bg-brand-wash/40 transition-colors">
                    <td className="py-3 px-4 whitespace-nowrap">
                      <div className="flex items-center gap-2 font-bold text-brand-deep">
                        <Calendar className="w-3.5 h-3.5 text-brand-sky shrink-0" />
                        <span>{new Date(r.date).toLocaleDateString('es-AR', { day: '2-digit', month: 'short', year: 'numeric' })}</span>
                      </div>
                      <span className="text-[11px] text-brand-slate font-medium block pl-5 mt-0.5">
                        {r.time || '14:30 hs'}
                      </span>
                    </td>

                    <td className="py-3 px-4">
                      <strong className="font-extrabold text-sm text-brand-ink block">
                        {r.title}
                      </strong>
                      <span className="text-[11px] text-brand-slate inline-flex items-center gap-1 mt-0.5 font-medium">
                        <MapPin className="w-3 h-3 text-brand-primary" />
                        <span>{r.location || 'Predio Ferial Carhué'}</span>
                      </span>
                    </td>

                    <td className="py-3 px-4">
                      <span className="bg-slate-100 text-brand-deep px-2 py-0.5 rounded font-semibold text-[11px] border border-brand-border/60">
                        {r.category}
                      </span>
                    </td>

                    <td className="py-3 px-4 text-center">
                      <strong className="text-brand-primary font-black text-sm block">
                        {r.headsEstimated ? `${r.headsEstimated}` : '—'}
                      </strong>
                      <span className="text-[10px] text-brand-slate uppercase font-semibold">vacunos</span>
                    </td>

                    <td className="py-3 px-4 text-center">
                      <span
                        className={`px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wider inline-flex items-center gap-1 ${
                          r.status === 'proximo'
                            ? 'bg-emerald-50 text-emerald-800 border border-emerald-300'
                            : r.status === 'en_curso'
                            ? 'bg-sky-50 text-sky-800 border border-sky-300'
                            : r.status === 'finalizado'
                            ? 'bg-slate-100 text-slate-700 border border-slate-300'
                            : 'bg-rose-50 text-rose-800 border border-rose-300'
                        }`}
                      >
                        {r.status === 'proximo' && <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>}
                        <span>{r.status}</span>
                      </span>
                    </td>

                    <td className="py-3 px-4 text-center">
                      <div className="flex items-center justify-center gap-1.5">
                        {r.flyerUrl ? (
                          <a
                            href={r.flyerUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="p-1 rounded bg-brand-wash hover:bg-brand-pale text-brand-primary border border-brand-border inline-flex items-center gap-1 text-[11px] font-bold"
                            title="Ver Flyer del remate"
                          >
                            <ImageIcon className="w-3.5 h-3.5" />
                            <span>Flyer</span>
                          </a>
                        ) : (
                          <span className="text-slate-300 text-[11px]">—</span>
                        )}

                        {r.catalogPdfUrl ? (
                          <a
                            href={r.catalogPdfUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="p-1 rounded bg-brand-wash hover:bg-brand-pale text-brand-primary border border-brand-border inline-flex items-center gap-1 text-[11px] font-bold"
                            title="Ver Catálogo / Orden de Venta PDF"
                          >
                            <FileText className="w-3.5 h-3.5" />
                            <span>PDF</span>
                          </a>
                        ) : null}
                      </div>
                    </td>

                    <td className="py-3 px-4 text-center">
                      <div className="flex items-center justify-center gap-1.5">
                        <button
                          onClick={() => handleOpenEdit(r)}
                          className="bg-brand-wash hover:bg-brand-pale text-brand-primary font-bold text-xs p-1.5 rounded-lg border border-brand-border inline-flex items-center gap-1 transition-colors cursor-pointer"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                          <span>Editar</span>
                        </button>
                        <button
                          onClick={() => handleDelete(r._id)}
                          className="text-rose-600 hover:text-rose-800 hover:bg-rose-50 p-1.5 rounded-lg transition-colors cursor-pointer"
                          title="Eliminar remate"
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
          <span>Mostrando {filteredRemates.length} de {remates.length} remates registrados</span>
          <span className="text-brand-primary font-semibold">Predio Ferial Carhué · Asociada a A.C.A.</span>
        </div>
      </div>

      {/* Modal Crear / Editar Remate */}
      {showModal && (
        <div className="fixed inset-0 z-50 bg-brand-deep/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-brand-white rounded-2xl p-6 sm:p-8 max-w-2xl w-full shadow-2xl border border-brand-border space-y-5 my-8 animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between border-b border-brand-border pb-3">
              <h2 className="text-lg font-extrabold text-brand-deep flex items-center gap-2">
                <Beef className="w-5 h-5 text-brand-primary" />
                <span>{editingId ? 'Editar Remate Feria' : 'Publicar Nuevo Remate Feria'}</span>
              </h2>
              <button onClick={() => setShowModal(false)} className="p-1 rounded-lg text-brand-slate hover:text-brand-deep">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-brand-deep mb-1">Título del Evento Ferial *</label>
                <input
                  type="text"
                  required
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  className="w-full px-3 py-2 border border-brand-border rounded-lg text-xs bg-slate-50 font-bold focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-sky"
                  placeholder="Ej: Remate Mensual de Invernada & Cría - Carhué"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-bold text-brand-deep mb-1">Fecha *</label>
                  <input
                    type="date"
                    required
                    value={formData.date}
                    onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                    className="w-full px-3 py-2 border border-brand-border rounded-lg text-xs bg-slate-50 font-bold focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-sky"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-brand-deep mb-1">Horario *</label>
                  <input
                    type="text"
                    required
                    value={formData.time}
                    onChange={(e) => setFormData({ ...formData, time: e.target.value })}
                    className="w-full px-3 py-2 border border-brand-border rounded-lg text-xs bg-slate-50 font-semibold focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-sky"
                    placeholder="14:30 hs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-brand-deep mb-1">Estado de la Subasta *</label>
                  <select
                    value={formData.status}
                    onChange={(e) => setFormData({ ...formData, status: e.target.value as any })}
                    className="w-full px-3 py-2 border border-brand-border rounded-lg text-xs bg-slate-50 font-bold focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-sky"
                  >
                    <option value="proximo">Próximo (Abierto)</option>
                    <option value="en_curso">En Curso (Hoy)</option>
                    <option value="finalizado">Finalizado</option>
                    <option value="suspendido">Suspendido</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-bold text-brand-deep mb-1">Categoría Principal *</label>
                  <select
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value as any })}
                    className="w-full px-3 py-2 border border-brand-border rounded-lg text-xs bg-slate-50 font-bold focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-sky"
                  >
                    <option value="Invernada y Cría">Invernada y Cría</option>
                    <option value="Gordo">Gordo</option>
                    <option value="Reproductores">Reproductores</option>
                    <option value="Especial">Especial de Cabaña</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-brand-deep mb-1">Cabezas Estimadas</label>
                  <input
                    type="number"
                    value={formData.headsEstimated || ''}
                    onChange={(e) => setFormData({ ...formData, headsEstimated: parseInt(e.target.value) || 0 })}
                    className="w-full px-3 py-2 border border-brand-border rounded-lg text-xs bg-slate-50 font-bold focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-sky"
                    placeholder="1200"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-brand-deep mb-1">Lugar / Predio</label>
                  <input
                    type="text"
                    value={formData.location}
                    onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                    className="w-full px-3 py-2 border border-brand-border rounded-lg text-xs bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-sky"
                  />
                </div>
              </div>

              {/* Carga de Archivos: Flyer y Catálogo */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 bg-slate-50 rounded-xl border border-brand-border">
                <div>
                  <label className="block text-xs font-bold text-brand-deep mb-1.5 flex items-center gap-1.5">
                    <ImageIcon className="w-3.5 h-3.5 text-brand-primary" />
                    <span>Flyer Promocional (JPG / PNG)</span>
                  </label>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => handleFileUpload(e, 'flyerUrl')}
                    className="w-full text-xs text-brand-slate file:mr-2 file:py-1 file:px-2.5 file:rounded-md file:border-0 file:text-xs file:font-bold file:bg-brand-primary file:text-white cursor-pointer"
                  />
                  {formData.flyerUrl && (
                    <div className="mt-2 flex items-center gap-2 text-[11px] text-emerald-700 font-bold">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <a href={formData.flyerUrl} target="_blank" rel="noopener noreferrer" className="underline truncate max-w-xs">
                        Ver Flyer cargado
                      </a>
                    </div>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-bold text-brand-deep mb-1.5 flex items-center gap-1.5">
                    <FileText className="w-3.5 h-3.5 text-brand-primary" />
                    <span>Catálogo de Lotes / Orden (PDF)</span>
                  </label>
                  <input
                    type="file"
                    accept=".pdf"
                    onChange={(e) => handleFileUpload(e, 'catalogPdfUrl')}
                    className="w-full text-xs text-brand-slate file:mr-2 file:py-1 file:px-2.5 file:rounded-md file:border-0 file:text-xs file:font-bold file:bg-brand-primary file:text-white cursor-pointer"
                  />
                  {formData.catalogPdfUrl && (
                    <div className="mt-2 flex items-center gap-2 text-[11px] text-emerald-700 font-bold">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <a href={formData.catalogPdfUrl} target="_blank" rel="noopener noreferrer" className="underline truncate max-w-xs">
                        Ver PDF cargado
                      </a>
                    </div>
                  )}
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-brand-deep mb-1">
                  Observaciones, Condiciones de Pago y Fletes
                </label>
                <textarea
                  rows={3}
                  value={formData.observations}
                  onChange={(e) => setFormData({ ...formData, observations: e.target.value })}
                  className="w-full px-3 py-2 border border-brand-border rounded-lg text-xs bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-sky leading-relaxed"
                  placeholder="Plazos de pago (30, 60, 90 días), flete bonificado para socios, condiciones sanitarias..."
                ></textarea>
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
                  {uploading ? 'Subiendo archivos...' : editingId ? 'Guardar Cambios' : 'Publicar Remate'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
