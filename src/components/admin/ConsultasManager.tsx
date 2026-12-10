import React, { useState, useEffect, useMemo } from 'react';
import {
  Headphones,
  Search,
  RefreshCw,
  Trash2,
  Phone,
  Mail,
  Clock,
  CheckCircle2,
  AlertCircle,
  X,
  MessageSquare,
  Beef,
  Sprout,
  ShieldCheck,
  Inbox,
  Hash,
} from 'lucide-react';

interface ConsultaItem {
  id: string;
  tipo: 'contacto' | 'hacienda' | 'insumos' | 'seguros' | string;
  datos: Record<string, string>;
  created_at: string;
}

const FIELD_LABELS: Record<string, string> = {
  nombre: 'Nombre',
  productor: 'Productor',
  telefono: 'Teléfono',
  email: 'Correo electrónico',
  area: 'Área / Destino',
  mensaje: 'Mensaje',
  insumo_interes: 'Insumo de interés',
  hectareas: 'Hectáreas',
  remate: 'Remate',
  categoria: 'Categoría',
  cabezas: 'Cantidad de cabezas',
  ramo: 'Ramo / Tipo de seguro',
  detalle: 'Detalle',
};

const TYPE_META: Record<
  string,
  { label: string; badgeClass: string; borderAccent: string; Icon: React.ElementType }
> = {
  contacto: {
    label: 'Contacto',
    badgeClass: 'bg-sky-50 text-brand-primary border-sky-200',
    borderAccent: 'border-l-brand-sky',
    Icon: MessageSquare,
  },
  hacienda: {
    label: 'Hacienda',
    badgeClass: 'bg-amber-50 text-amber-800 border-amber-200',
    borderAccent: 'border-l-amber-500',
    Icon: Beef,
  },
  insumos: {
    label: 'Insumos',
    badgeClass: 'bg-emerald-50 text-emerald-800 border-emerald-200',
    borderAccent: 'border-l-emerald-500',
    Icon: Sprout,
  },
  seguros: {
    label: 'Seguros',
    badgeClass: 'bg-indigo-50 text-indigo-800 border-indigo-200',
    borderAccent: 'border-l-indigo-500',
    Icon: ShieldCheck,
  },
};

const FILTER_TYPES = ['todas', 'contacto', 'hacienda', 'insumos', 'seguros'] as const;

function formatFecha(iso: string): string {
  try {
    return new Date(iso).toLocaleString('es-AR', {
      timeZone: 'America/Argentina/Buenos_Aires',
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return iso;
  }
}

function getWhatsAppUrl(phone: string): string | null {
  const digits = phone.replace(/\D/g, '');
  if (digits.length < 8) return null;
  const normalized = digits.startsWith('54') ? digits : `549${digits.replace(/^0/, '')}`;
  return `https://wa.me/${normalized}`;
}

export default function ConsultasManager() {
  const [consultas, setConsultas] = useState<ConsultaItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedType, setSelectedType] = useState<string>('todas');
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const loadConsultas = async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/consultas', { cache: 'no-store' });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.error || 'No se pudieron cargar las consultas');
      }
      if (Array.isArray(data)) {
        setConsultas(data);
      }
    } catch (err: any) {
      setMessage({ type: 'error', text: err?.message || 'Error al cargar las consultas' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadConsultas();
  }, []);

  useEffect(() => {
    if (!message) return;
    const timer = setTimeout(() => setMessage(null), 4000);
    return () => clearTimeout(timer);
  }, [message]);

  const handleDelete = async (id: string) => {
    if (!window.confirm('¿Seguro que querés eliminar esta consulta? Esta acción no se puede deshacer.')) {
      return;
    }

    try {
      setDeletingId(id);
      const res = await fetch(`/api/consultas/${id}`, { method: 'DELETE' });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.error || 'No se pudo eliminar la consulta');
      }
      setConsultas((prev) => prev.filter((item) => item.id !== id));
      setMessage({ type: 'success', text: 'Consulta eliminada correctamente' });
    } catch (err: any) {
      setMessage({ type: 'error', text: err?.message || 'Error al eliminar la consulta' });
    } finally {
      setDeletingId(null);
    }
  };

  const countsByType = useMemo(() => {
    const counts: Record<string, number> = {
      todas: consultas.length,
      contacto: 0,
      hacienda: 0,
      insumos: 0,
      seguros: 0,
    };
    for (const c of consultas) {
      counts[c.tipo] = (counts[c.tipo] || 0) + 1;
    }
    return counts;
  }, [consultas]);

  const filteredConsultas = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return consultas.filter((c) => {
      const matchesType = selectedType === 'todas' || c.tipo === selectedType;
      if (!matchesType) return false;
      if (!q) return true;

      const valuesText = Object.values(c.datos || {})
        .join(' ')
        .toLowerCase();
      return (
        c.id.toLowerCase().includes(q) ||
        c.tipo.toLowerCase().includes(q) ||
        valuesText.includes(q)
      );
    });
  }, [consultas, searchQuery, selectedType]);

  return (
    <div className="space-y-6">
      {/* Toast flotante */}
      {message && (
        <div
          className={`fixed bottom-6 right-6 z-50 p-4 rounded-xl shadow-xl flex items-center gap-3 border text-xs font-bold ${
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
          <button
            onClick={() => setMessage(null)}
            className="ml-2 text-white/60 hover:text-white p-1 cursor-pointer"
            aria-label="Cerrar notificación"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Header Superior */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-brand-white p-6 rounded-xl border border-brand-border shadow-xs">
        <div>
          <div className="flex items-center gap-2.5 mb-1">
            <div className="w-8 h-8 rounded-lg bg-sky-50 text-brand-sky flex items-center justify-center border border-sky-100">
              <Headphones className="w-4 h-4" />
            </div>
            <h1 className="text-xl sm:text-2xl font-black text-brand-deep tracking-tight">
              Consultas &amp; Solicitudes Recibidas
            </h1>
          </div>
          <p className="text-xs text-brand-slate">
            Últimas 200 consultas enviadas desde los formularios públicos de{' '}
            <code className="bg-brand-wash px-1.5 py-0.5 rounded text-[11px] font-mono text-brand-primary">
              /contacto
            </code>
            ,{' '}
            <code className="bg-brand-wash px-1.5 py-0.5 rounded text-[11px] font-mono text-brand-primary">
              /hacienda
            </code>
            ,{' '}
            <code className="bg-brand-wash px-1.5 py-0.5 rounded text-[11px] font-mono text-brand-primary">
              /insumos
            </code>{' '}
            y{' '}
            <code className="bg-brand-wash px-1.5 py-0.5 rounded text-[11px] font-mono text-brand-primary">
              /seguros
            </code>
            .
          </p>
        </div>

        <button
          onClick={loadConsultas}
          disabled={loading}
          className="bg-brand-primary hover:bg-brand-deep disabled:opacity-60 text-brand-white px-4 py-2.5 rounded-lg text-xs font-bold uppercase tracking-wider transition-all shadow-sm cursor-pointer inline-flex items-center gap-2 shrink-0"
        >
          <RefreshCw className={`w-4 h-4 text-brand-sky ${loading ? 'animate-spin' : ''}`} />
          <span>Actualizar</span>
        </button>
      </div>

      {/* Tarjetas de resumen por origen */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
        {FILTER_TYPES.map((typeKey) => {
          const isAll = typeKey === 'todas';
          const meta = TYPE_META[typeKey];
          const Icon = isAll ? Inbox : meta.Icon;
          const active = selectedType === typeKey;

          return (
            <button
              key={typeKey}
              onClick={() => setSelectedType(typeKey)}
              className={`text-left p-4 rounded-xl border transition-all cursor-pointer ${
                active
                  ? 'bg-brand-deep text-brand-white border-brand-deep shadow-sm'
                  : 'bg-brand-white text-brand-ink border-brand-border hover:border-brand-sky/60 hover:bg-brand-wash/40'
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <span
                  className={`text-[11px] font-bold uppercase tracking-wider ${
                    active ? 'text-brand-pale' : 'text-brand-slate'
                  }`}
                >
                  {isAll ? 'Total' : meta.label}
                </span>
                <Icon className={`w-4 h-4 ${active ? 'text-brand-sky' : 'text-brand-slate'}`} />
              </div>
              <p className="text-2xl font-black leading-none">{countsByType[typeKey] ?? 0}</p>
            </button>
          );
        })}
      </div>

      {/* Barra de Búsqueda */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-brand-white p-4 rounded-xl border border-brand-border shadow-xs">
        <div className="relative flex-grow max-w-lg">
          <Search className="w-4 h-4 text-brand-slate absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Buscar por nombre, productor, teléfono, correo, área o mensaje..."
            className="w-full pl-9 pr-8 py-2 text-xs bg-slate-50 border border-brand-border rounded-lg text-brand-ink focus:outline-none focus:ring-2 focus:ring-brand-sky focus:bg-white transition-all font-medium"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-brand-slate hover:text-brand-ink cursor-pointer"
              aria-label="Limpiar búsqueda"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        <p className="text-xs text-brand-slate font-medium">
          Mostrando <strong className="text-brand-deep">{filteredConsultas.length}</strong> de{' '}
          <strong className="text-brand-deep">{consultas.length}</strong> consultas
        </p>
      </div>

      {/* Listado de Consultas */}
      {loading ? (
        <div className="bg-brand-white rounded-xl border border-brand-border p-12 text-center">
          <RefreshCw className="w-6 h-6 text-brand-sky animate-spin mx-auto mb-3" />
          <p className="text-sm font-semibold text-brand-slate">Cargando consultas recibidas...</p>
        </div>
      ) : filteredConsultas.length === 0 ? (
        <div className="bg-brand-white rounded-xl border border-brand-border p-12 text-center">
          <div className="w-12 h-12 rounded-2xl bg-brand-wash text-brand-sky flex items-center justify-center mx-auto mb-3">
            <Inbox className="w-6 h-6" />
          </div>
          <h2 className="text-base font-extrabold text-brand-deep mb-1">
            {consultas.length === 0
              ? 'Aún no hay consultas registradas'
              : 'Sin resultados para este filtro'}
          </h2>
          <p className="text-xs text-brand-slate max-w-md mx-auto">
            {consultas.length === 0
              ? 'Cuando un productor o vecino envíe un formulario desde el sitio público, aparecerá aquí.'
              : 'Probá limpiando el buscador o seleccionando otra categoría.'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {filteredConsultas.map((c) => {
            const meta = TYPE_META[c.tipo] || {
              label: c.tipo,
              badgeClass: 'bg-slate-100 text-slate-700 border-slate-200',
              borderAccent: 'border-l-slate-400',
              Icon: MessageSquare,
            };
            const TypeIcon = meta.Icon;
            const datos = c.datos || {};
            const sender = datos.nombre || datos.productor || 'Consulta sin nombre';
            const subtitle =
              datos.area || datos.remate || datos.ramo || datos.insumo_interes || '';
            const phone = datos.telefono || '';
            const email = datos.email || '';
            const waUrl = phone ? getWhatsAppUrl(phone) : null;

            const longTextKeys = new Set(['mensaje', 'detalle']);
            const detailEntries = Object.entries(datos).filter(([, v]) => Boolean(v));

            return (
              <article
                key={c.id}
                className={`bg-brand-white rounded-xl border border-brand-border border-l-4 ${meta.borderAccent} shadow-xs overflow-hidden`}
              >
                {/* Cabecera de la consulta */}
                <div className="px-5 py-4 bg-slate-50/70 border-b border-brand-border/70 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[11px] font-bold uppercase tracking-wider border ${meta.badgeClass}`}
                    >
                      <TypeIcon className="w-3.5 h-3.5" />
                      {meta.label}
                    </span>

                    <h2 className="text-sm sm:text-base font-extrabold text-brand-deep">
                      {sender}
                    </h2>

                    {subtitle && (
                      <span className="text-xs font-semibold text-brand-slate bg-brand-white px-2.5 py-0.5 rounded-full border border-brand-border">
                        {subtitle}
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-3 text-[11px] text-brand-slate font-medium">
                    <span className="inline-flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5 text-brand-sky" />
                      <time dateTime={new Date(c.created_at).toISOString()}>
                        {formatFecha(c.created_at)}
                      </time>
                    </span>
                    <span
                      className="inline-flex items-center gap-1 font-mono bg-brand-white px-2 py-0.5 rounded border border-brand-border"
                      title={c.id}
                    >
                      <Hash className="w-3 h-3 text-brand-slate" />
                      {c.id.slice(0, 8)}
                    </span>
                  </div>
                </div>

                {/* Cuerpo de datos */}
                <div className="p-5">
                  <dl className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-3">
                    {detailEntries.map(([key, value]) => {
                      const isLong = longTextKeys.has(key) || value.length > 80;
                      return (
                        <div key={key} className={isLong ? 'sm:col-span-2 lg:col-span-3' : ''}>
                          <dt className="text-[11px] font-bold uppercase tracking-wider text-brand-slate mb-0.5">
                            {FIELD_LABELS[key] || key}
                          </dt>
                          <dd
                            className={`text-sm text-brand-ink ${
                              isLong
                                ? 'bg-brand-wash/60 border border-brand-border/70 rounded-lg p-3 whitespace-pre-wrap leading-relaxed'
                                : 'font-semibold'
                            }`}
                            style={{ overflowWrap: 'anywhere' }}
                          >
                            {value}
                          </dd>
                        </div>
                      );
                    })}
                  </dl>

                  {/* Acciones rápidas */}
                  <div className="mt-4 pt-4 border-t border-brand-border/70 flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      {phone && (
                        <a
                          href={`tel:${phone.replace(/\s+/g, '')}`}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold bg-brand-wash text-brand-primary hover:bg-brand-primary hover:text-brand-white transition-colors border border-brand-border"
                        >
                          <Phone className="w-3.5 h-3.5" />
                          <span>{phone}</span>
                        </a>
                      )}
                      {waUrl && (
                        <a
                          href={waUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold bg-emerald-50 text-emerald-800 hover:bg-emerald-600 hover:text-white transition-colors border border-emerald-200"
                        >
                          <MessageSquare className="w-3.5 h-3.5" />
                          <span>WhatsApp</span>
                        </a>
                      )}
                      {email && (
                        <a
                          href={`mailto:${email}`}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold bg-slate-100 text-brand-ink hover:bg-brand-deep hover:text-brand-white transition-colors border border-brand-border"
                        >
                          <Mail className="w-3.5 h-3.5" />
                          <span>{email}</span>
                        </a>
                      )}
                    </div>

                    <button
                      onClick={() => handleDelete(c.id)}
                      disabled={deletingId === c.id}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold text-rose-700 bg-rose-50 hover:bg-rose-600 hover:text-white border border-rose-200 transition-colors cursor-pointer disabled:opacity-50"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>{deletingId === c.id ? 'Eliminando...' : 'Eliminar'}</span>
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
