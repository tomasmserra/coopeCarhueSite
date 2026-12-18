import { fechaPizarra } from '@/lib/cereales/pizarra';
import React, { useState, useEffect, useMemo } from 'react';
import {
  Save,
  Trash2,
  Plus,
  Search,
  Filter,
  Wheat,
  TrendingUp,
  TrendingDown,
  Minus,
  CheckCircle2,
  AlertCircle,
  X,
  RefreshCw,
  Settings,
  Globe,
  Clock,
  Sparkles,
  ExternalLink,
  ShieldCheck,
  Check,
} from 'lucide-react';

interface CerealItem {
  _id?: string;
  id?: string;
  crop: string;
  pizarraPrice: number;
  currency: 'ARS' | 'USD';
  destination: string;
  condition: 'Disponible' | 'Futuro';
  futureMonth?: string;
  variation: number;
  source?: string;
  sourceUrl?: string;
  date?: string;
  lastSyncAt?: string;
  isAutomated?: boolean;
}

interface StagedQuoteItem {
  cerealId?: string;
  crop: string;
  destination: string;
  condition: 'Disponible' | 'Futuro';
  currency: 'ARS' | 'USD';
  previousPrice: number;
  newPrice: number;
  difference: number;
  differencePercent: number;
  variation: number;
  source: string;
  date: string;
}

interface PizarraConfigState {
  syncEnabled: boolean;
  syncMode?: 'interval' | 'daily';
  syncIntervalHours: number;
  syncIntervalMinutes?: number;
  syncScheduleTime?: string;
  syncWindowEnabled?: boolean;
  syncWindowStart?: string;
  syncWindowEnd?: string;
  autoPublish: boolean;
  selectedSources: string[];
  defaultDestination: string;
  lastSyncAt?: string | null;
  lastSyncStatus?: 'idle' | 'success' | 'warning' | 'error';
  lastSyncMessage?: string | null;
  stagedQuotes?: StagedQuoteItem[];
  cronSecret?: string;
}

const COMMON_PRESETS = [
  { crop: 'Trigo Pan', destination: 'Bahía Blanca', currency: 'USD' as const, condition: 'Disponible' as const },
  { crop: 'Cebada', destination: 'Bahía Blanca', currency: 'USD' as const, condition: 'Disponible' as const },
  { crop: 'Maíz', destination: 'Bahía Blanca', currency: 'USD' as const, condition: 'Disponible' as const },
  { crop: 'Girasol', destination: 'Bahía Blanca', currency: 'ARS' as const, condition: 'Disponible' as const },
  { crop: 'Soja', destination: 'Bahía Blanca', currency: 'ARS' as const, condition: 'Disponible' as const },
  { crop: 'Sorgo', destination: 'Bahía Blanca', currency: 'ARS' as const, condition: 'Disponible' as const },
];

const MANAGED_SOURCES = new Set([
  'BCP Bahía Blanca - Pizarra',
  'CAC Rosario - Pizarra',
  'BCP Quequén & Dársena - Pizarra',
]);

const AVAILABLE_SOURCES = [
  {
    id: 'CAC Bahía Blanca',
    name: 'Bolsa de Cereales y Productos de Bahía Blanca (BCP)',
    description: 'Fuente oficial de precios de cámara por día para Bahía Blanca (precios-camara.asp).',
    tag: 'Bahía Blanca',
  },
  {
    id: 'BCR Rosario',
    name: 'Cámara Arbitral de Cereales de Rosario (BCR)',
    description: 'Pizarra oficial diaria de Rosario en ARS y USD (cac.bcr.com.ar).',
    tag: 'Rosario',
  },
  {
    id: 'Quequén / Dársena',
    name: 'Quequén (Necochea) y Dársena (Buenos Aires)',
    description: 'Precios diarios de cámara para Quequén y Dársena (precios-camara.asp).',
    tag: 'Quequén / Dársena',
  },
];

export default function CerealesManager() {
  const [cereales, setCereales] = useState<CerealItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [applyingStaged, setApplyingStaged] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error' | 'warning'; text: string } | null>(null);

  // Automation config state
  const [config, setConfig] = useState<PizarraConfigState>({
    syncEnabled: false,
    syncMode: 'interval',
    syncIntervalHours: 1,
    syncIntervalMinutes: 60,
    syncScheduleTime: '18:30',
    syncWindowEnabled: false,
    syncWindowStart: '09:00',
    syncWindowEnd: '19:00',
    autoPublish: true,
    selectedSources: ['CAC Bahía Blanca'],
    defaultDestination: 'Bahía Blanca',
    lastSyncStatus: 'idle',
    lastSyncMessage: null,
    stagedQuotes: [],
  });
  const [showConfigModal, setShowConfigModal] = useState(false);

  // Filters & Search
  const [searchQuery, setSearchQuery] = useState('');
  const [destinationFilter, setDestinationFilter] = useState('Todos');

  // New item modal
  const [showAddModal, setShowAddModal] = useState(false);
  const [newItem, setNewItem] = useState<CerealItem>({
    crop: '',
    pizarraPrice: 0,
    currency: 'ARS',
    destination: 'Bahía Blanca',
    condition: 'Disponible',
    variation: 0,
  });

  const loadCereales = async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/cereales');
      const data = await res.json();
      if (Array.isArray(data)) {
        setCereales(data);
      }
    } catch {
      setMessage({ type: 'error', text: 'Error al cargar las cotizaciones de la base de datos' });
    } finally {
      setLoading(false);
    }
  };

  const loadConfig = async () => {
    try {
      const res = await fetch('/api/cereales/config');
      if (res.ok) {
        const data = await res.json();
        if (data.config) {
          setConfig(data.config);
        }
      }
    } catch (err) {
      console.warn('Error al cargar configuración de pizarra:', err);
    }
  };

  useEffect(() => {
    loadCereales();
    loadConfig();
  }, []);

  // Auto-dismiss message after 4s
  useEffect(() => {
    if (message) {
      const t = setTimeout(() => setMessage(null), 4500);
      return () => clearTimeout(t);
    }
  }, [message]);

  // Keyboard shortcut: Cmd+S / Ctrl+S to save
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 's') {
        e.preventDefault();
        handleSaveAll();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [cereales]);

  const handlePriceChange = (index: number, val: number) => {
    const updated = [...cereales];
    updated[index].pizarraPrice = val;
    // Si se modifica manualmente, indicamos que fue editado
    updated[index].isAutomated = false;
    setCereales(updated);
  };

  const handleVariationChange = (index: number, val: number) => {
    const updated = [...cereales];
    updated[index].variation = val;
    setCereales(updated);
  };

  const handleSaveAll = async () => {
    setSaving(true);
    setMessage(null);
    try {
      const manualCereales = cereales.filter((c) => !c.source || !MANAGED_SOURCES.has(c.source));
      const res = await fetch('/api/cereales', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(manualCereales),
      });

      if (!res.ok) throw new Error('Error al guardar cambios en el servidor');
      setMessage({ type: 'success', text: '¡Pizarra de cereales actualizada y sincronizada en el portal público!' });
    } catch (err: any) {
      setMessage({ type: 'error', text: err.message || 'Error al guardar los cambios' });
    } finally {
      setSaving(false);
    }
  };

  const handleCreateNew = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newItem.crop.trim() || !newItem.pizarraPrice) return;

    setSaving(true);
    try {
      const res = await fetch('/api/cereales', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...newItem,
          source: newItem.source || 'Cámara Arbitral de Bahía Blanca',
          isAutomated: false,
        }),
      });

      if (!res.ok) throw new Error('Error al registrar el nuevo cereal');
      setShowAddModal(false);
      setNewItem({
        crop: '',
        pizarraPrice: 0,
        currency: 'ARS',
        destination: 'Bahía Blanca',
        condition: 'Disponible',
        variation: 0,
      });
      loadCereales();
      setMessage({ type: 'success', text: 'Nueva cotización incorporada con éxito' });
    } catch (err: any) {
      setMessage({ type: 'error', text: err.message });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id?: string) => {
    if (!id) return;
    if (!window.confirm('¿Está seguro de eliminar esta cotización de la pizarra?')) return;

    try {
      const res = await fetch(`/api/cereales/${id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Error al eliminar');
      loadCereales();
      setMessage({ type: 'success', text: 'Cotización eliminada de la pizarra' });
    } catch (err: any) {
      setMessage({ type: 'error', text: err.message });
    }
  };

  // Disparar sincronización inmediata desde fuentes
  const handleTriggerSync = async () => {
    setSyncing(true);
    setMessage(null);
    try {
      const res = await fetch('/api/cereales/sync', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
      });
      const data = await res.json();

      if (!res.ok && !data.success) {
        await loadConfig();
        throw new Error(data.message || data.error || 'Error al ejecutar sincronización');
      }

      await loadCereales();
      await loadConfig();

      if (data.mode === 'staged') {
        setMessage({
          type: 'warning',
          text: `Se descargaron ${data.stagedQuotes?.length || 0} cotizaciones. Requieren aprobación en el panel.`,
        });
      } else {
        setMessage({
          type: 'success',
          text: `¡Sincronización exitosa! ${data.message}`,
        });
      }
    } catch (err: any) {
      setMessage({ type: 'error', text: err.message || 'Error al conectar con las fuentes de datos' });
    } finally {
      setSyncing(false);
    }
  };

  // Aplicar cotizaciones preparadas (Modo Asistido)
  const handleApplyStaged = async () => {
    setApplyingStaged(true);
    try {
      const res = await fetch('/api/cereales/apply-staged', {
        method: 'POST',
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Error al aplicar cotizaciones');

      await loadCereales();
      await loadConfig();
      setMessage({ type: 'success', text: data.message || 'Cotizaciones aplicadas a la pizarra oficial' });
    } catch (err: any) {
      setMessage({ type: 'error', text: err.message });
    } finally {
      setApplyingStaged(false);
    }
  };

  // Guardar configuración de automatización
  const handleSaveConfig = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/cereales/config', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(config),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Error al guardar la configuración');

      setShowConfigModal(false);
      setMessage({ type: 'success', text: 'Configuración de automatización guardada correctamente' });
      await loadConfig();
    } catch (err: any) {
      setMessage({ type: 'error', text: err.message });
    }
  };

  const toggleSourceSelection = (sourceId: string) => {
    const current = config.selectedSources || [];
    if (current.includes(sourceId)) {
      if (current.length === 1) {
        alert('Debe mantener al menos una fuente de datos seleccionada');
        return;
      }
      setConfig({ ...config, selectedSources: current.filter((s) => s !== sourceId) });
    } else {
      setConfig({ ...config, selectedSources: [...current, sourceId] });
    }
  };

  // Filtered list
  const filteredCereales = useMemo(() => {
    return cereales.map((c, originalIndex) => ({ ...c, originalIndex })).filter((c) => {
      const matchesSearch =
        c.crop.toLowerCase().includes(searchQuery.toLowerCase()) ||
        c.destination.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (c.source && c.source.toLowerCase().includes(searchQuery.toLowerCase()));
      const matchesDest =
        destinationFilter === 'Todos' || c.destination.toLowerCase().includes(destinationFilter.toLowerCase());
      return matchesSearch && matchesDest;
    });
  }, [cereales, searchQuery, destinationFilter]);

  const uniqueDestinations = useMemo(() => {
    const set = new Set<string>();
    cereales.forEach((c) => {
      const dest = c.destination.split(' ')[0] || c.destination;
      if (dest) set.add(dest);
    });
    return ['Todos', 'Bahía Blanca', 'Rosario', 'Buenos Aires', 'Necochea'];
  }, [cereales]);

  const fechasPublicadas = useMemo(() => {
    const fechas = new Map<string, Set<string>>();
    for (const row of cereales) {
      const fecha = fechaPizarra(row.date);
      if (!fecha) continue;
      const destino = row.destination || 'Sin destino';
      if (!fechas.has(destino)) fechas.set(destino, new Set());
      fechas.get(destino)!.add(fecha);
    }
    return Array.from(fechas, ([destino, dias]) => destino + ' · ' + [...dias].join(', '));
  }, [cereales]);

  // Formato de última sincronización
  const lastSyncFormatted = useMemo(() => {
    if (!config.lastSyncAt) return 'Sin registros recientes';
    try {
      const d = new Date(config.lastSyncAt);
      return d.toLocaleString('es-AR', {
        timeZone: 'America/Argentina/Buenos_Aires',
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch {
      return 'Fecha inválida';
    }
  }, [config.lastSyncAt]);

  const scheduleSummary = useMemo(() => {
    if (!config.syncEnabled) return 'Manual';
    if (config.syncMode === 'daily') return `Diaria ${config.syncScheduleTime || '18:30'} hs`;
    const mins = config.syncIntervalMinutes || config.syncIntervalHours * 60 || 60;
    const base = mins < 60 ? `c/${mins} min` : `c/${Math.round(mins / 60)}h`;
    return config.syncWindowEnabled
      ? `${base} (${config.syncWindowStart || '09:00'}-${config.syncWindowEnd || '19:00'})`
      : `${base} (24 hs)`;
  }, [config.syncEnabled, config.syncMode, config.syncScheduleTime, config.syncIntervalMinutes, config.syncIntervalHours, config.syncWindowEnabled, config.syncWindowStart, config.syncWindowEnd]);

  const stagedCount = config.stagedQuotes?.length || 0;

  return (
    <div className="space-y-6">
      
      {/* Toast de Feedback Flotante */}
      {message && (
        <div
          className={`fixed bottom-6 right-6 z-50 p-4 rounded-xl shadow-xl flex items-center gap-3 border text-xs font-bold animate-in slide-in-from-bottom-5 duration-200 ${
            message.type === 'success'
              ? 'bg-emerald-900 text-emerald-100 border-emerald-600'
              : message.type === 'warning'
              ? 'bg-amber-900 text-amber-100 border-amber-600'
              : 'bg-rose-900 text-rose-100 border-rose-600'
          }`}
          role="status"
        >
          {message.type === 'success' ? (
            <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
          ) : message.type === 'warning' ? (
            <AlertCircle className="w-5 h-5 text-amber-400 shrink-0" />
          ) : (
            <AlertCircle className="w-5 h-5 text-rose-400 shrink-0" />
          )}
          <span>{message.text}</span>
          <button
            onClick={() => setMessage(null)}
            className="ml-2 text-white/60 hover:text-white p-1 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Encabezado Superior con Acciones Principales */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-brand-white p-6 rounded-xl border border-brand-border shadow-xs">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <div className="w-7 h-7 rounded-lg bg-amber-50 text-amber-700 flex items-center justify-center">
              <Wheat className="w-4 h-4" />
            </div>
            <h1 className="text-xl sm:text-2xl font-black text-brand-deep tracking-tight">
              Pizarra de Granos & Cotizaciones
            </h1>
          </div>
          <p className="text-xs text-brand-slate">
            Podés seleccionar las fuentes oficiales activas (Bahía Blanca, Rosario, Quequén / Dársena) y programar la actualización automática.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            onClick={() => setShowAddModal(true)}
            className="bg-brand-wash hover:bg-brand-pale/50 text-brand-deep border border-brand-border px-3.5 py-2.5 rounded-lg text-xs font-bold transition-all inline-flex items-center gap-1.5 cursor-pointer shadow-2xs"
          >
            <Plus className="w-4 h-4 text-brand-primary" />
            <span>Nuevo Cereal</span>
          </button>

          <button
            onClick={() => setShowConfigModal(true)}
            className="bg-brand-wash hover:bg-brand-pale/50 text-brand-deep border border-brand-border px-3.5 py-2.5 rounded-lg text-xs font-bold transition-all inline-flex items-center gap-1.5 cursor-pointer shadow-2xs"
          >
            <Settings className="w-4 h-4 text-brand-primary" />
            <span>Automatización ({scheduleSummary})</span>
          </button>

          <button
            onClick={handleTriggerSync}
            disabled={syncing}
            className="bg-brand-sky/20 hover:bg-brand-sky/30 text-brand-deep border border-brand-sky/40 px-3.5 py-2.5 rounded-lg text-xs font-bold transition-all inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
          >
            <RefreshCw className={`w-4 h-4 text-brand-primary ${syncing ? 'animate-spin' : ''}`} />
            <span>{syncing ? 'Sincronizando...' : 'Sincronizar Pizarra'}</span>
          </button>

          <a href="/backoffice/cereales/fuente" className="bg-brand-primary text-brand-white px-3.5 py-2.5 rounded-lg text-xs font-bold inline-flex items-center gap-1.5">Consultar Bolsa de Bahía Blanca</a>

          <button
            onClick={handleSaveAll}
            disabled={saving}
            className="bg-brand-primary hover:bg-brand-deep text-brand-white px-5 py-2.5 rounded-lg text-xs font-bold uppercase tracking-wider transition-all shadow-sm disabled:opacity-50 cursor-pointer inline-flex items-center gap-2 active:scale-95"
            title="Guardar todos los cambios (Atajo: Ctrl+S o Cmd+S)"
          >
            {saving ? (
              <RefreshCw className="w-4 h-4 animate-spin text-brand-sky" />
            ) : (
              <Save className="w-4 h-4 text-brand-sky" />
            )}
            <span>{saving ? 'Guardando...' : 'Guardar Pizarra'}</span>
          </button>
        </div>
      </div>

      <div className="bg-brand-wash border border-brand-border p-4 rounded-xl text-xs text-brand-ink flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <span>
          <strong>Estado de automatización ({(config.selectedSources || ['CAC Bahía Blanca']).join(', ')}):</strong>{' '}
          {config.syncEnabled
            ? config.syncMode === 'daily'
              ? `Activa · todos los días a las ${config.syncScheduleTime || '18:30'} hs (publicación automática).`
              : `Activa · ${scheduleSummary} (publicación automática).`
            : 'Desactivada (solo carga manual o revisión en Bolsa).'}
        </span>
        <div className="shrink-0 max-w-full space-y-1 text-brand-slate">
          <p>Última consulta <strong>{lastSyncFormatted}</strong></p>
          <p className="font-bold text-brand-deep">Fechas de cotización publicadas</p>
          {fechasPublicadas.length ? fechasPublicadas.map(line => <p key={line}>{line}</p>) : <p>Sin cotizaciones fechadas</p>}
        </div>
      </div>

      {/* Barra de Filtros y Búsqueda */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-brand-white p-4 rounded-xl border border-brand-border shadow-xs">
        <div className="relative flex-grow max-w-md">
          <Search className="w-4 h-4 text-brand-slate absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Buscar por grano, puerto o fuente (ej: Trigo, Bahía, Rosario)..."
            className="w-full pl-9 pr-3 py-2 text-xs bg-slate-50 border border-brand-border rounded-lg text-brand-ink focus:outline-none focus:ring-2 focus:ring-brand-sky focus:bg-white transition-all font-medium"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-brand-slate hover:text-brand-ink cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Destinos */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
          <span className="text-[11px] font-bold text-brand-slate uppercase tracking-wider mr-1 hidden md:inline">
            Puerto:
          </span>
          {uniqueDestinations.map((dest) => (
            <button
              key={dest}
              onClick={() => setDestinationFilter(dest)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
                destinationFilter === dest
                  ? 'bg-brand-primary text-brand-white shadow-2xs'
                  : 'bg-slate-100 text-brand-slate hover:bg-brand-wash hover:text-brand-deep'
              }`}
            >
              {dest}
            </button>
          ))}
        </div>
      </div>

      {/* Tabla Editable de Alta Densidad */}
      <div className="bg-brand-white rounded-xl border border-brand-border shadow-xs overflow-hidden">
        {loading ? (
          <div className="p-16 text-center text-xs text-brand-slate flex flex-col items-center justify-center gap-2">
            <RefreshCw className="w-5 h-5 text-brand-sky animate-spin" />
            <span>Cargando cotizaciones de la pizarra...</span>
          </div>
        ) : filteredCereales.length === 0 ? (
          <div className="p-12 text-center text-xs text-brand-slate space-y-2">
            <p className="font-semibold">No se encontraron cotizaciones con los filtros actuales.</p>
            <button
              onClick={() => { setSearchQuery(''); setDestinationFilter('Todos'); }}
              className="text-brand-primary font-bold underline hover:no-underline cursor-pointer"
            >
              Limpiar búsqueda
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-brand-deep uppercase text-[11px] font-extrabold tracking-wider border-b border-brand-border">
                <tr>
                  <th className="py-3.5 px-4">Cereal / Grano</th>
                  <th className="py-3.5 px-4">Condición</th>
                  <th className="py-3.5 px-4">Puerto Destino</th>
                  <th className="py-3.5 px-4">Fuente de Datos</th>
                  <th className="py-3.5 px-4 text-center">Moneda</th>
                  <th className="py-3.5 px-4 text-right">Precio Pizarra</th>
                  <th className="py-3.5 px-4 text-center">Variación</th>
                  <th className="py-3.5 px-4 text-center">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-brand-border/60">
                {filteredCereales.map((c) => {
                  const origIdx = c.originalIndex;
                  const isBcpReadOnly = Boolean(c.source && MANAGED_SOURCES.has(c.source));
                  const isPositive = (c.variation ?? 0) > 0;
                  const isNegative = (c.variation ?? 0) < 0;

                  return (
                    <tr key={c._id || c.id || origIdx} className="hover:bg-brand-wash/40 transition-colors">
                      <td className="py-3 px-4">
                        <strong className="font-bold text-sm text-brand-deep block">
                          {c.crop}
                        </strong>
                      </td>
                      
                      <td className="py-3 px-4">
                        <span
                          className={`text-[10px] font-bold px-2 py-0.5 rounded uppercase tracking-wider ${
                            c.condition === 'Disponible'
                              ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                              : 'bg-sky-50 text-sky-800 border border-sky-200'
                          }`}
                        >
                          {c.condition}
                        </span>
                      </td>

                      <td className="py-3 px-4 text-brand-slate font-medium">
                        {c.destination}
                      </td>

                      {/* FUENTE DE DATOS */}
                      <td className="py-3 px-4">
                        <span className={`inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded border ${
                          c.source?.includes('Bahía')
                            ? 'bg-blue-50 text-blue-800 border-blue-200'
                            : c.source?.includes('Rosario')
                            ? 'bg-indigo-50 text-indigo-800 border-indigo-200'
                            : c.source?.includes('Buenos Aires') || c.source?.includes('Quequén')
                            ? 'bg-cyan-50 text-cyan-800 border-cyan-200'
                            : 'bg-slate-100 text-slate-700 border-slate-200'
                        }`}>
                          <Globe className="w-3 h-3 opacity-70" />
                          <span>{c.source || 'CAC Bahía Blanca'}</span>
                        </span>
                      </td>

                      <td className="py-3 px-4 text-center">
                        <span className="font-mono text-xs font-bold px-2 py-0.5 rounded bg-slate-100 text-brand-ink">
                          {c.currency}
                        </span>
                      </td>

                      <td className="py-3 px-4 text-right">
                        <div className="inline-flex items-center gap-1.5 justify-end">
                          <span className="text-xs font-bold text-brand-slate">
                            {c.currency === 'USD' ? 'US$' : '$'}
                          </span>
                          <input
                            type="number"
                            step="any"
                            value={c.pizarraPrice}
                            disabled={isBcpReadOnly}
                            onChange={(e) => handlePriceChange(origIdx, parseFloat(e.target.value) || 0)}
                            className="w-32 px-2.5 py-1.5 border border-brand-border rounded-lg font-black text-sm text-right text-brand-ink bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-sky transition-all disabled:opacity-70 disabled:cursor-not-allowed"
                          />
                        </div>
                      </td>

                      <td className="py-3 px-4 text-center">
                        <div className="inline-flex items-center gap-1.5 justify-center">
                          <input
                            type="number"
                            step="0.1"
                            value={c.variation ?? 0}
                            disabled={isBcpReadOnly}
                            onChange={(e) => handleVariationChange(origIdx, parseFloat(e.target.value) || 0)}
                            className="w-20 px-2 py-1.5 border border-brand-border rounded-lg font-bold text-xs text-center text-brand-ink bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-sky transition-all disabled:opacity-70 disabled:cursor-not-allowed"
                          />
                          <span
                            className={`text-[11px] font-extrabold px-1.5 py-0.5 rounded inline-flex items-center gap-0.5 ${
                              isPositive
                                ? 'text-emerald-700 bg-emerald-50'
                                : isNegative
                                ? 'text-rose-700 bg-rose-50'
                                : 'text-slate-600 bg-slate-100'
                            }`}
                          >
                            {isPositive && <TrendingUp className="w-3 h-3 text-emerald-600" />}
                            {isNegative && <TrendingDown className="w-3 h-3 text-rose-600" />}
                            {!isPositive && !isNegative && <Minus className="w-3 h-3 text-slate-400" />}
                            <span>{c.variation ?? 0}%</span>
                          </span>
                        </div>
                      </td>

                      <td className="py-3 px-4 text-center">
                        {isBcpReadOnly ? (
                          <a
                            href="/backoffice/cereales/fuente"
                            className="text-[11px] font-bold text-brand-primary hover:underline"
                            title="Gestionado desde Consultar Bolsa de Bahía Blanca"
                          >
                            Ver fuente
                          </a>
                        ) : (
                          <button
                            onClick={() => handleDelete(c._id || c.id)}
                            className="text-rose-600 hover:text-rose-800 hover:bg-rose-50 p-1.5 rounded-md transition-colors cursor-pointer inline-flex items-center justify-center"
                            title="Eliminar esta cotización de la pizarra"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        <div className="p-3 bg-slate-50 border-t border-brand-border flex flex-col sm:flex-row items-center justify-between gap-2 text-[11px] text-brand-slate font-medium">
          <span>Mostrando {filteredCereales.length} de {cereales.length} cotizaciones</span>
          <span className="text-brand-primary font-semibold">Atajo: Presione Ctrl+S para guardar cambios manuales</span>
        </div>
      </div>

      {/* MODAL CONFIGURACIÓN DE AUTOMATIZACIÓN & FUENTES */}
      {showConfigModal && (
        <div className="fixed inset-0 z-50 bg-brand-deep/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-brand-white rounded-2xl p-6 max-w-xl w-full shadow-2xl border border-brand-border space-y-5 animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between border-b border-brand-border pb-3">
              <div className="flex items-center gap-2">
                <Settings className="w-5 h-5 text-brand-primary" />
                <h2 className="text-lg font-extrabold text-brand-deep">
                  Configuración de Automatización & Fuentes
                </h2>
              </div>
              <button
                onClick={() => setShowConfigModal(false)}
                className="p-1 rounded-lg text-brand-slate hover:text-brand-deep cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveConfig} className="space-y-4">
              
              {/* Interruptor de Sincronización Automática */}
              <div className="flex items-center justify-between p-3.5 bg-brand-wash rounded-xl border border-brand-border">
                <div>
                  <h4 className="font-extrabold text-xs text-brand-deep">Sincronización Periódica Automática</h4>
                  <p className="text-[11px] text-brand-slate">
                    Consulta las cámaras arbitrales en segundo plano según la frecuencia fijada.
                  </p>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={config.syncEnabled}
                    onChange={(e) => setConfig({ ...config, syncEnabled: e.target.checked })}
                    className="sr-only peer"
                  />
                  <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-brand-primary"></div>
                </label>
              </div>

              {/* Programación: Por Intervalo (min/hs) o Diario a Horario Fijo */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-brand-deep mb-1">
                    Tipo de Programación
                  </label>
                  <select
                    value={config.syncMode || 'interval'}
                    onChange={(e) => setConfig({ ...config, syncMode: e.target.value as 'interval' | 'daily' })}
                    className="w-full px-3 py-2 border border-brand-border rounded-lg text-xs bg-slate-50 font-bold focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-sky"
                  >
                    <option value="interval">Cada cierto tiempo (minutos / horas)</option>
                    <option value="daily">Todos los días a un horario fijo</option>
                  </select>
                </div>

                {(config.syncMode || 'interval') === 'interval' ? (
                  <div>
                    <label className="block text-xs font-bold text-brand-deep mb-1">
                      Frecuencia de Actualización
                    </label>
                    <select
                      value={config.syncIntervalMinutes || config.syncIntervalHours * 60 || 60}
                      onChange={(e) => {
                        const mins = Number(e.target.value);
                        setConfig({
                          ...config,
                          syncIntervalMinutes: mins,
                          syncIntervalHours: Math.max(1, Math.round(mins / 60)),
                        });
                      }}
                      className="w-full px-3 py-2 border border-brand-border rounded-lg text-xs bg-slate-50 font-bold focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-sky"
                    >
                      <option value={5}>Cada 5 minutos</option>
                      <option value={10}>Cada 10 minutos</option>
                      <option value={15}>Cada 15 minutos</option>
                      <option value={30}>Cada 30 minutos</option>
                      <option value={60}>Cada 1 hora</option>
                      <option value={120}>Cada 2 horas</option>
                      <option value={240}>Cada 4 horas</option>
                      <option value={360}>Cada 6 horas</option>
                      <option value={720}>Cada 12 horas</option>
                    </select>
                  </div>
                ) : (
                  <div>
                    <label className="block text-xs font-bold text-brand-deep mb-1">
                      Horario Diario (Hora Argentina)
                    </label>
                    <input
                      type="time"
                      value={config.syncScheduleTime || '18:30'}
                      onChange={(e) => setConfig({ ...config, syncScheduleTime: e.target.value })}
                      className="w-full px-3 py-2 border border-brand-border rounded-lg text-xs bg-slate-50 font-bold focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-sky"
                    />
                  </div>
                )}
              </div>

              {/* Franja horaria para modo intervalo */}
              {(config.syncMode || 'interval') === 'interval' && (
                <div className="p-3.5 bg-slate-50 rounded-xl border border-brand-border space-y-3">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <label className="text-xs font-bold text-brand-deep">
                      Franja Horaria de Actualización (Arg)
                    </label>
                    <select
                      value={config.syncWindowEnabled ? 'window' : 'always'}
                      onChange={(e) => setConfig({ ...config, syncWindowEnabled: e.target.value === 'window' })}
                      className="px-3 py-1.5 border border-brand-border rounded-lg text-xs bg-white font-bold focus:outline-none focus:ring-2 focus:ring-brand-sky"
                    >
                      <option value="always">Siempre (24 hs)</option>
                      <option value="window">Solo entre determinadas horas</option>
                    </select>
                  </div>

                  {config.syncWindowEnabled && (
                    <div className="grid grid-cols-2 gap-3 pt-1">
                      <div>
                        <label className="block text-[11px] font-bold text-brand-slate mb-1">
                          Desde las
                        </label>
                        <input
                          type="time"
                          value={config.syncWindowStart || '09:00'}
                          onChange={(e) => setConfig({ ...config, syncWindowStart: e.target.value })}
                          className="w-full px-3 py-2 border border-brand-border rounded-lg text-xs bg-white font-bold focus:outline-none focus:ring-2 focus:ring-brand-sky"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-bold text-brand-slate mb-1">
                          Hasta las
                        </label>
                        <input
                          type="time"
                          value={config.syncWindowEnd || '19:00'}
                          onChange={(e) => setConfig({ ...config, syncWindowEnd: e.target.value })}
                          className="w-full px-3 py-2 border border-brand-border rounded-lg text-xs bg-white font-bold focus:outline-none focus:ring-2 focus:ring-brand-sky"
                        />
                      </div>
                    </div>
                  )}
                </div>
              )}

              <p className="text-[11px] text-brand-slate bg-brand-wash/70 px-3 py-2 rounded-lg border border-brand-border/70">
                {(config.syncMode || 'interval') === 'daily'
                  ? `Se consultará y publicará automáticamente una vez al día a partir de las ${config.syncScheduleTime || '18:30'} hs.`
                  : config.syncWindowEnabled
                  ? `Se consultará y publicará automáticamente según la frecuencia elegida, únicamente entre las ${config.syncWindowStart || '09:00'} y las ${config.syncWindowEnd || '19:00'} hs.`
                  : 'Se consultará y publicará automáticamente las 24 hs cada vez que se cumpla el intervalo elegido.'}
              </p>

              {/* Selección de Fuentes Disponibles */}
              <div>
                <label className="block text-xs font-bold text-brand-deep mb-2">
                  Cámaras Arbitrales y Fuentes Confiables:
                </label>
                <div className="space-y-2">
                  {AVAILABLE_SOURCES.map((source) => {
                    const isSelected = config.selectedSources?.includes(source.id);
                    return (
                      <div
                        key={source.id}
                        onClick={() => toggleSourceSelection(source.id)}
                        className={`p-3 rounded-xl border text-xs cursor-pointer transition-all flex items-start justify-between gap-3 ${
                          isSelected
                            ? 'bg-brand-wash/80 border-brand-primary'
                            : 'bg-white border-brand-border hover:bg-slate-50 opacity-70'
                        }`}
                      >
                        <div className="space-y-0.5">
                          <div className="flex items-center gap-2">
                            <span className="font-extrabold text-brand-deep">{source.name}</span>
                            <span className="text-[10px] uppercase font-bold px-1.5 py-0.5 bg-slate-100 rounded text-brand-slate">
                              {source.tag}
                            </span>
                          </div>
                          <p className="text-[11px] text-brand-slate">{source.description}</p>
                        </div>
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={() => {}}
                          className="mt-1 rounded text-brand-primary focus:ring-brand-sky"
                        />
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Resumen de ejecución */}
              <div className="p-3 bg-slate-50 rounded-xl border border-brand-border text-[11px] space-y-1">
                <span className="font-bold text-brand-deep block">Última ejecución registrada:</span>
                <p className="text-brand-slate">
                  {config.lastSyncMessage || 'Sin ejecuciones previas.'} ({lastSyncFormatted})
                </p>
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-brand-border">
                <button
                  type="button"
                  onClick={() => setShowConfigModal(false)}
                  className="px-4 py-2 border border-brand-border rounded-lg text-xs font-bold text-brand-slate hover:bg-slate-100 transition-colors cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-brand-primary text-brand-white rounded-lg text-xs font-bold hover:bg-brand-deep transition-colors shadow-sm cursor-pointer"
                >
                  Guardar Configuración
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Agregar Grano */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-brand-deep/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-brand-white rounded-2xl p-6 max-w-lg w-full shadow-2xl border border-brand-border space-y-4 animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between border-b border-brand-border pb-3">
              <h2 className="text-lg font-extrabold text-brand-deep flex items-center gap-2">
                <Wheat className="w-5 h-5 text-brand-primary" />
                <span>Agregar Cotización a Pizarra</span>
              </h2>
              <button
                onClick={() => setShowAddModal(false)}
                className="p-1 rounded-lg text-brand-slate hover:text-brand-deep cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Presets Rápidos */}
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-brand-slate block mb-1.5">
                Plantillas Rápidas Frecuentes:
              </span>
              <div className="flex flex-wrap gap-1.5">
                {COMMON_PRESETS.map((p, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setNewItem({ ...newItem, ...p, pizarraPrice: 0, variation: 0 })}
                    className="text-[11px] font-semibold bg-slate-100 hover:bg-brand-wash hover:text-brand-primary px-2.5 py-1 rounded-md border border-brand-border/60 transition-colors cursor-pointer"
                  >
                    + {p.crop} ({p.destination})
                  </button>
                ))}
              </div>
            </div>

            <form onSubmit={handleCreateNew} className="space-y-4 pt-2">
              <div>
                <label className="block text-xs font-bold text-brand-deep mb-1">Nombre del Grano *</label>
                <input
                  type="text"
                  required
                  placeholder="Ej: Trigo Pan, Soja Mayo 2027, Cebada Cervecera"
                  value={newItem.crop}
                  onChange={(e) => setNewItem({ ...newItem, crop: e.target.value })}
                  className="w-full px-3 py-2 border border-brand-border rounded-lg text-xs bg-slate-50 font-bold focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-sky"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-brand-deep mb-1">Precio Pizarra *</label>
                  <input
                    type="number"
                    step="any"
                    required
                    placeholder="0.00"
                    value={newItem.pizarraPrice || ''}
                    onChange={(e) => setNewItem({ ...newItem, pizarraPrice: parseFloat(e.target.value) || 0 })}
                    className="w-full px-3 py-2 border border-brand-border rounded-lg text-sm bg-slate-50 font-black focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-sky"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-brand-deep mb-1">Moneda *</label>
                  <select
                    value={newItem.currency}
                    onChange={(e) => setNewItem({ ...newItem, currency: e.target.value as 'ARS' | 'USD' })}
                    className="w-full px-3 py-2 border border-brand-border rounded-lg text-xs bg-slate-50 font-bold focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-sky"
                  >
                    <option value="ARS">ARS ($ Pesos Argentinos)</option>
                    <option value="USD">USD (Dólares Estadounidenses)</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-brand-deep mb-1">Condición *</label>
                  <select
                    value={newItem.condition}
                    onChange={(e) => setNewItem({ ...newItem, condition: e.target.value as 'Disponible' | 'Futuro' })}
                    className="w-full px-3 py-2 border border-brand-border rounded-lg text-xs bg-slate-50 font-bold focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-sky"
                  >
                    <option value="Disponible">Disponible (Inmediato)</option>
                    <option value="Futuro">Futuro (A Cosecha)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-brand-deep mb-1">Puerto / Destino *</label>
                  <input
                    type="text"
                    required
                    placeholder="Ej: Bahía Blanca, Rosario, Buenos Aires"
                    value={newItem.destination}
                    onChange={(e) => setNewItem({ ...newItem, destination: e.target.value })}
                    className="w-full px-3 py-2 border border-brand-border rounded-lg text-xs bg-slate-50 font-semibold focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-sky"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-brand-deep mb-1">Fuente Oficial Asignada</label>
                <select
                  value={newItem.source || 'Cámara Arbitral de Bahía Blanca'}
                  onChange={(e) => setNewItem({ ...newItem, source: e.target.value })}
                  className="w-full px-3 py-2 border border-brand-border rounded-lg text-xs bg-slate-50 font-bold focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-sky"
                >
                  <option value="Cámara Arbitral de Bahía Blanca">Cámara Arbitral de Bahía Blanca (CACBB)</option>
                  <option value="Mesa de Granos Coop. Carhué">Mesa de Granos Coop. Carhué (Manual)</option>
                </select>
              </div>

              <div className="flex justify-end gap-2 pt-4 border-t border-brand-border">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 border border-brand-border rounded-lg text-xs font-bold text-brand-slate hover:bg-slate-100 transition-colors cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2 bg-brand-primary text-brand-white rounded-lg text-xs font-bold hover:bg-brand-deep transition-colors shadow-sm cursor-pointer"
                >
                  Registrar en Pizarra
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
