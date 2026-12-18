import SeccionBloques from './SeccionBloques';
import { SECCIONES_EDITABLES, puedeEditarSeccion } from '@/lib/secciones-permisos';
import InsumosContenido from './InsumosContenido';
import React, { useState, useEffect } from 'react';
import {
  Clock,
  AlertTriangle,
  Upload,
  Plus,
  Trash2,
  Save,
  Phone,
  Mail,
  Check,
  ExternalLink,
  Store,
  Layers,
  Sparkles,
} from 'lucide-react';

interface SeccionData {
  slug: string;
  name: string;
  category: 'Producción Agropecuaria' | 'Comercio & Servicios';
  schedule: string;
  phone?: string;
  internal?: string;
  whatsapp?: string;
  email?: string;
  address?: string;
  contactPerson?: string;
  promotions?: string[];
  bannerUrl?: string;
  urgentNotice?: string;
  urgentNoticeActive?: boolean;
  services?: string[];
  active?: boolean;
}

const SECTIONS_CATALOG = SECCIONES_EDITABLES;

export default function SeccionesManager() {
  const [selectedSlug, setSelectedSlug] = useState<string>('');
  const [availableSections, setAvailableSections] = useState<typeof SECCIONES_EDITABLES[number][]>([]);
  const [sections, setSections] = useState<Record<string, SeccionData>>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Form states for the currently selected section
  const [formData, setFormData] = useState<SeccionData>({
    slug: 'autoservicio',
    name: 'Autoservicio & Panadería Propia',
    category: 'Comercio & Servicios',
    schedule: '',
    phone: '',
    internal: '',
    whatsapp: '',
    email: '',
    address: '',
    contactPerson: '',
    promotions: [],
    bannerUrl: '',
    urgentNotice: '',
    urgentNoticeActive: false,
    services: [],
    active: true,
  });

  const [newPromoInput, setNewPromoInput] = useState('');
  const [newServiceInput, setNewServiceInput] = useState('');

  // Cargar todas las secciones de la API
  const loadSections = async () => {
    try {
      setLoading(true);
      const [res, meRes] = await Promise.all([fetch('/api/secciones'), fetch('/api/auth/me')]);
      if (!res.ok || !meRes.ok) throw new Error('Error al cargar las secciones');
      const me = await meRes.json();
      const allowed = SECTIONS_CATALOG.filter(s => ['admin', 'superadmin'].includes(me.user.role) || puedeEditarSeccion(me.user.permissions || [], s.slug));
      setAvailableSections(allowed);
      const data = await res.json();
      if (Array.isArray(data)) {
        const map: Record<string, SeccionData> = {};
        data.forEach((s: SeccionData) => {
          map[s.slug] = s;
        });
        setSections(map);
        const initial = allowed.find(s => s.slug === selectedSlug) || allowed[0];
        if (initial) {
          setSelectedSlug(initial.slug);
          setFormData(map[initial.slug] || { slug: initial.slug, name: initial.name, category: initial.category, schedule: '', promotions: [], services: [], active: true });
        }
      }
    } catch {
      setFeedback({ type: 'error', text: 'Error al cargar la información de secciones' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSections();
  }, []);

  const handleSelectSection = (slug: string) => {
    setSelectedSlug(slug);
    setFeedback(null);
    if (sections[slug]) {
      setFormData(sections[slug]);
    } else {
      // Default fallback
      const cat = SECTIONS_CATALOG.find((s) => s.slug === slug);
      setFormData({
        slug,
        name: cat?.name || slug,
        category: (cat?.category as any) || 'Comercio & Servicios',
        schedule: '',
        promotions: [],
        services: [],
        active: true,
      });
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setSaving(true);
      setFeedback(null);

      const res = await fetch(`/api/secciones/${selectedSlug}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      if (!res.ok) {
        const errorData = await res.json().catch(() => ({}));
        throw new Error(errorData.error || 'Error al guardar los cambios');
      }

      const updated = await res.json();
      setSections((prev) => ({ ...prev, [selectedSlug]: updated }));
      setFormData(updated);
      setFeedback({
        type: 'success',
        text: `¡Cambios de "${formData.name}" guardados exitosamente e impactados en la web pública!`,
      });
    } catch (err: any) {
      setFeedback({ type: 'error', text: err.message });
    } finally {
      setSaving(false);
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      setUploading(true);
      const data = new FormData();
      data.append('file', file);

      const res = await fetch(`/api/secciones/${selectedSlug}/imagen`, {
        method: 'POST',
        body: data,
      });

      if (!res.ok) throw new Error('Error al subir la imagen');
      const result = await res.json();
      if (result.file && result.file.url) {
        setFormData((prev) => ({ ...prev, bannerUrl: result.file.url }));
        setFeedback({ type: 'success', text: 'Imagen de folleto/banner subida exitosamente' });
      }
    } catch (err: any) {
      setFeedback({ type: 'error', text: err.message });
    } finally {
      setUploading(false);
    }
  };

  const handleAddPromo = () => {
    if (!newPromoInput.trim()) return;
    setFormData((prev) => ({
      ...prev,
      promotions: [...(prev.promotions || []), newPromoInput.trim()],
    }));
    setNewPromoInput('');
  };

  const handleRemovePromo = (index: number) => {
    setFormData((prev) => ({
      ...prev,
      promotions: (prev.promotions || []).filter((_, i) => i !== index),
    }));
  };

  const handleAddService = () => {
    if (!newServiceInput.trim()) return;
    setFormData((prev) => ({
      ...prev,
      services: [...(prev.services || []), newServiceInput.trim()],
    }));
    setNewServiceInput('');
  };

  const handleRemoveService = (index: number) => {
    setFormData((prev) => ({
      ...prev,
      services: (prev.services || []).filter((_, i) => i !== index),
    }));
  };

  return (
    <div className="space-y-6">
      
      {/* Encabezado del Módulo */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-brand-white p-6 rounded-xl border border-brand-border shadow-xs">
        <div>
          <div className="flex items-center gap-2 text-brand-sky font-bold text-xs uppercase tracking-wider mb-1">
            <Layers className="w-4 h-4" />
            <span>CMS de Secciones & Servicios</span>
          </div>
          <h1 className="text-2xl font-extrabold text-brand-deep">Secciones y sucursales</h1>
          <p className="text-sm text-brand-slate mt-1 max-w-2xl">
            Elegí una página para editar su contenido, los datos para buscadores y los mensajes de sus formularios.
          </p>
        </div>

        <a
          href={selectedSlug === 'inicio' ? '/' : `/${selectedSlug}`}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 bg-brand-wash hover:bg-brand-pale/40 text-brand-deep border border-brand-border px-4 py-2.5 rounded-lg text-xs font-bold transition-colors shrink-0"
        >
          <span>Ver página pública</span>
          <ExternalLink className="w-4 h-4 text-brand-sky" />
        </a>
      </div>

      {/* Toast Flotante de Feedback */}
      {feedback && (
        <div
          className={`fixed bottom-6 right-6 z-50 p-4 rounded-xl shadow-xl flex items-center gap-3 border text-xs font-bold animate-in slide-in-from-bottom-5 duration-200 ${
            feedback.type === 'success'
              ? 'bg-emerald-900 text-emerald-100 border-emerald-600'
              : 'bg-rose-900 text-rose-100 border-rose-600'
          }`}
          role="status"
        >
          {feedback.type === 'success' ? (
            <Check className="w-5 h-5 text-emerald-400 shrink-0" />
          ) : (
            <AlertTriangle className="w-5 h-5 text-rose-400 shrink-0" />
          )}
          <span>{feedback.text}</span>
          <button
            onClick={() => setFeedback(null)}
            className="ml-2 text-white/60 hover:text-white p-1 cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Selector de Sección y Panel de Edición */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        
        {/* Columna Izquierda: Lista de Secciones */}
        <div className="bg-brand-white rounded-xl border border-brand-border p-4 shadow-xs space-y-2">
          <p className="text-xs font-bold uppercase tracking-wider text-brand-slate px-2 py-1">
            Seleccionar Sección ({availableSections.length})
          </p>
          <div className="flex flex-col gap-1">
            {availableSections.map((item) => {
              const isSelected = selectedSlug === item.slug;
              const hasAlert = sections[item.slug]?.urgentNoticeActive;
              return (
                <button
                  key={item.slug}
                  type="button"
                  onClick={() => handleSelectSection(item.slug)}
                  className={`w-full text-left px-3 py-2.5 rounded-lg text-xs font-bold transition-all flex items-center justify-between ${
                    isSelected
                      ? 'bg-brand-primary text-brand-white shadow-xs'
                      : 'text-brand-deep hover:bg-brand-wash'
                  }`}
                >
                  <span className="truncate">{item.name}</span>
                  {hasAlert && (
                    <span
                      title="Aviso urgente activo"
                      className={`w-2 h-2 rounded-full ${isSelected ? 'bg-amber-300' : 'bg-amber-500'} animate-pulse shrink-0 ml-1`}
                    />
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Columna Derecha: Formulario de la Sección Seleccionada */}
        <div className="lg:col-span-3">
          {selectedSlug === 'insumos' ? <InsumosContenido /> : ['cereales', 'hacienda', 'seguros', 'contacto', 'inicio', 'noticias', 'institucional'].includes(selectedSlug) ? null : selectedSlug ? <form onSubmit={handleSave} className="bg-brand-white rounded-xl border border-brand-border p-6 shadow-xs space-y-6">
            
            {/* Cabecera de la Sección Activa */}
            <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-brand-border">
              <div>
                <span className="text-xs font-bold text-brand-sky uppercase tracking-wider">
                  Editando: /{selectedSlug}
                </span>
                <h2 className="text-xl font-extrabold text-brand-deep">{formData.name}</h2>
              </div>
              <div className="flex items-center gap-3">
                <label className="flex items-center gap-2 text-xs font-bold text-brand-slate cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.active !== false}
                    onChange={(e) => setFormData({ ...formData, active: e.target.checked })}
                    className="rounded border-brand-border text-brand-primary focus:ring-brand-sky"
                  />
                  <span>Sección activa</span>
                </label>
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-2 bg-brand-primary hover:bg-brand-deep text-brand-white px-5 py-2 rounded-lg text-xs font-bold uppercase tracking-wider shadow-sm transition-all disabled:opacity-50"
                >
                  <Save className="w-4 h-4" />
                  <span>{saving ? 'Guardando...' : 'Guardar Cambios'}</span>
                </button>
              </div>
            </div>

            {/* 1. Aviso Especial o Urgente */}
            <div className={`p-4 rounded-xl border transition-colors ${
              formData.urgentNoticeActive ? 'bg-amber-50/70 border-amber-300' : 'bg-brand-wash/60 border-brand-border'
            }`}>
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2 font-bold text-xs uppercase tracking-wider text-amber-900">
                  <AlertTriangle className="w-4 h-4 text-amber-600" />
                  <span>Cartel de Aviso Urgente / Temporal</span>
                </div>
                <label className="flex items-center gap-2 text-xs font-bold cursor-pointer">
                  <input
                    type="checkbox"
                    checked={!!formData.urgentNoticeActive}
                    onChange={(e) => setFormData({ ...formData, urgentNoticeActive: e.target.checked })}
                    className="rounded border-amber-300 text-amber-600 focus:ring-amber-500"
                  />
                  <span className={formData.urgentNoticeActive ? 'text-amber-900 font-bold' : 'text-brand-slate'}>
                    {formData.urgentNoticeActive ? 'AVISO ACTIVO EN LA WEB' : 'Aviso desactivado'}
                  </span>
                </label>
              </div>
              <p className="text-xs text-brand-slate mb-2">
                Ideal para guardias de feriados, cambio de horarios de verano, aviso de inventario o cierres extraordinarios.
              </p>
              <textarea
                rows={2}
                value={formData.urgentNotice || ''}
                onChange={(e) => setFormData({ ...formData, urgentNotice: e.target.value })}
                placeholder="Ej: Este sábado el sector permanecerá cerrado por inventario de fin de mes. Reanudamos atención habitual el lunes."
                className="w-full text-xs p-3 rounded-lg border border-brand-border focus:ring-2 focus:ring-brand-sky focus:outline-none bg-brand-white text-brand-ink"
              />
            </div>

            {/* 2. Horarios de Atención */}
            <div className="space-y-2">
              <label className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-brand-deep">
                <Clock className="w-4 h-4 text-brand-sky" />
                <span>Horarios de Atención al Público</span>
              </label>
              <textarea
                rows={2}
                value={formData.schedule || ''}
                onChange={(e) => setFormData({ ...formData, schedule: e.target.value })}
                placeholder="Ej: Lunes a Viernes de 08:00 a 12:00 y 15:00 a 19:00 hs. Sábados de 08:00 a 12:00 hs."
                className="w-full text-xs p-3 rounded-lg border border-brand-border focus:ring-2 focus:ring-brand-sky focus:outline-none bg-brand-white text-brand-ink"
              />
            </div>

            {/* 3. Folleto / Flyer Promocional Vigente */}
            <div className="space-y-2">
              <label className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-brand-deep">
                <Upload className="w-4 h-4 text-brand-sky" />
                <span>Folleto o Flyer Vigente del Mes (Imagen)</span>
              </label>
              <div className="flex flex-col sm:flex-row items-center gap-3">
                <input
                  type="text"
                  value={formData.bannerUrl || ''}
                  onChange={(e) => setFormData({ ...formData, bannerUrl: e.target.value })}
                  placeholder="URL de la imagen o subir archivo directo ->"
                  className="flex-1 text-xs p-2.5 rounded-lg border border-brand-border focus:ring-2 focus:ring-brand-sky focus:outline-none bg-brand-white text-brand-ink"
                />
                <label className="inline-flex items-center gap-2 bg-brand-wash hover:bg-brand-pale/50 text-brand-deep border border-brand-border px-4 py-2.5 rounded-lg text-xs font-bold cursor-pointer transition-colors shrink-0">
                  <Upload className="w-4 h-4 text-brand-sky" />
                  <span>{uploading ? 'Subiendo...' : 'Subir Imagen'}</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleFileUpload}
                    disabled={uploading}
                    className="hidden"
                  />
                </label>
                {formData.bannerUrl && (
                  <button
                    type="button"
                    onClick={() => setFormData({ ...formData, bannerUrl: '' })}
                    className="p-2 text-rose-600 hover:bg-rose-50 rounded"
                    title="Eliminar folleto"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
              {formData.bannerUrl && (
                <div className="mt-2 p-2 bg-brand-wash rounded-lg border border-brand-border inline-block">
                  <p className="text-[11px] text-brand-slate font-semibold mb-1">Vista previa del banner:</p>
                  <img
                    src={formData.bannerUrl}
                    alt="Preview folleto"
                    className="h-28 w-auto object-cover rounded border border-brand-border"
                  />
                </div>
              )}
            </div>

            {/* 4. Promociones & Beneficios Vigentes */}
            <div className="space-y-3">
              <label className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-brand-deep">
                <Sparkles className="w-4 h-4 text-brand-sky" />
                <span>Promociones & Financiación Vigentes</span>
              </label>
              
              <div className="flex gap-2">
                <input
                  type="text"
                  value={newPromoInput}
                  onChange={(e) => setNewPromoInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleAddPromo();
                    }
                  }}
                  placeholder="Agregar nueva promoción (ej: Cuota Simple en 3 cuotas fijas)"
                  className="flex-1 text-xs p-2.5 rounded-lg border border-brand-border focus:ring-2 focus:ring-brand-sky focus:outline-none"
                />
                <button
                  type="button"
                  onClick={handleAddPromo}
                  className="inline-flex items-center gap-1.5 bg-brand-wash hover:bg-brand-pale text-brand-deep border border-brand-border px-4 py-2 rounded-lg text-xs font-bold transition-colors"
                >
                  <Plus className="w-4 h-4" />
                  <span>Agregar</span>
                </button>
              </div>

              <div className="flex flex-col gap-1.5">
                {(formData.promotions || []).map((promo, idx) => (
                  <div
                    key={idx}
                    className="flex items-center justify-between p-2.5 rounded-lg bg-brand-wash border border-brand-border text-xs text-brand-ink"
                  >
                    <div className="flex items-center gap-2">
                      <Check className="w-3.5 h-3.5 text-brand-sky shrink-0" />
                      <span>{promo}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleRemovePromo(idx)}
                      className="text-rose-600 hover:text-rose-800 p-1"
                      title="Eliminar promoción"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
                {(formData.promotions || []).length === 0 && (
                  <p className="text-xs text-brand-slate italic">Sin promociones activas registradas.</p>
                )}
              </div>
            </div>

            {/* 5. Canales de Contacto Directo */}
            <div className="space-y-3 pt-2 border-t border-brand-border">
              <label className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-brand-deep">
                <Phone className="w-4 h-4 text-brand-sky" />
                <span>Canales de Contacto & Encargados</span>
              </label>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                <div>
                  <label className="text-[11px] font-bold text-brand-slate uppercase block mb-1">
                    Conmutador / Teléfono
                  </label>
                  <input
                    type="text"
                    value={formData.phone || ''}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    placeholder="(02936) 430480"
                    className="w-full text-xs p-2 rounded-lg border border-brand-border focus:ring-2 focus:ring-brand-sky focus:outline-none"
                  />
                </div>

                <div>
                  <label className="text-[11px] font-bold text-brand-slate uppercase block mb-1">
                    Número de Interno
                  </label>
                  <input
                    type="text"
                    value={formData.internal || ''}
                    onChange={(e) => setFormData({ ...formData, internal: e.target.value })}
                    placeholder="Int. 116"
                    className="w-full text-xs p-2 rounded-lg border border-brand-border focus:ring-2 focus:ring-brand-sky focus:outline-none"
                  />
                </div>

                <div>
                  <label className="text-[11px] font-bold text-brand-slate uppercase block mb-1">
                    Celular / WhatsApp
                  </label>
                  <input
                    type="text"
                    value={formData.whatsapp || ''}
                    onChange={(e) => setFormData({ ...formData, whatsapp: e.target.value })}
                    placeholder="02936-15418127"
                    className="w-full text-xs p-2 rounded-lg border border-brand-border focus:ring-2 focus:ring-brand-sky focus:outline-none"
                  />
                </div>

                <div>
                  <label className="text-[11px] font-bold text-brand-slate uppercase block mb-1">
                    Correo Electrónico
                  </label>
                  <input
                    type="email"
                    value={formData.email || ''}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    placeholder="seccion@cooperativacarhue.com.ar"
                    className="w-full text-xs p-2 rounded-lg border border-brand-border focus:ring-2 focus:ring-brand-sky focus:outline-none"
                  />
                </div>

                <div>
                  <label className="text-[11px] font-bold text-brand-slate uppercase block mb-1">
                    Dirección / Ubicación
                  </label>
                  <input
                    type="text"
                    value={formData.address || ''}
                    onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                    placeholder="San Martín 1000, Carhué"
                    className="w-full text-xs p-2 rounded-lg border border-brand-border focus:ring-2 focus:ring-brand-sky focus:outline-none"
                  />
                </div>

                <div>
                  <label className="text-[11px] font-bold text-brand-slate uppercase block mb-1">
                    Encargado / Responsable
                  </label>
                  <input
                    type="text"
                    value={formData.contactPerson || ''}
                    onChange={(e) => setFormData({ ...formData, contactPerson: e.target.value })}
                    placeholder="Nombre del responsable"
                    className="w-full text-xs p-2 rounded-lg border border-brand-border focus:ring-2 focus:ring-brand-sky focus:outline-none"
                  />
                </div>
              </div>
            </div>

            {/* 6. Servicios Ofrecidos */}
            <div className="space-y-3 pt-2 border-t border-brand-border">
              <label className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-brand-deep">
                <Store className="w-4 h-4 text-brand-sky" />
                <span>Servicios y Rubros Destacados</span>
              </label>

              <div className="flex gap-2">
                <input
                  type="text"
                  value={newServiceInput}
                  onChange={(e) => setNewServiceInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleAddService();
                    }
                  }}
                  placeholder="Agregar servicio destacado"
                  className="flex-1 text-xs p-2.5 rounded-lg border border-brand-border focus:ring-2 focus:ring-brand-sky focus:outline-none"
                />
                <button
                  type="button"
                  onClick={handleAddService}
                  className="inline-flex items-center gap-1.5 bg-brand-wash hover:bg-brand-pale text-brand-deep border border-brand-border px-4 py-2 rounded-lg text-xs font-bold transition-colors"
                >
                  <Plus className="w-4 h-4" />
                  <span>Agregar</span>
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {(formData.services || []).map((serv, idx) => (
                  <div
                    key={idx}
                    className="flex items-center justify-between p-2 rounded-lg bg-brand-wash border border-brand-border text-xs text-brand-ink"
                  >
                    <span className="truncate pr-2">{serv}</span>
                    <button
                      type="button"
                      onClick={() => handleRemoveService(idx)}
                      className="text-rose-600 hover:text-rose-800 p-1 shrink-0"
                      title="Eliminar servicio"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Botón de Guardado Inferior */}
            <div className="pt-4 border-t border-brand-border flex justify-end">
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-2 bg-brand-primary hover:bg-brand-deep text-brand-white px-6 py-2.5 rounded-lg text-xs font-bold uppercase tracking-wider shadow-sm transition-all disabled:opacity-50"
              >
                <Save className="w-4 h-4" />
                <span>{saving ? 'Guardando...' : 'Guardar Todos los Cambios'}</span>
              </button>
            </div>

          </form> : <p>No tenés secciones asignadas.</p>}
          {selectedSlug && <SeccionBloques key={selectedSlug} slug={selectedSlug} />}
        </div>

      </div>

    </div>
  );
}
