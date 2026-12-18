import React, { useEffect, useState } from 'react';
import {
  Wheat,
  Beef,
  Newspaper,
  Sprout,
  Zap,
  Calendar,
  FileEdit,
  ArrowRight,
  Layers,
  Store,
  Clock,
  ExternalLink,
  CheckCircle2,
  TrendingUp,
  AlertCircle,
} from 'lucide-react';

interface QuickCereal {
  crop: string;
  pizarraPrice: number;
  currency: string;
  destination: string;
  variation?: number;
}

interface QuickRemate {
  title: string;
  date: string;
  time: string;
  location: string;
  headsEstimated: number;
  status: string;
}

export default function DashboardHome() {
  const [stats, setStats] = useState({
    cerealesCount: 0,
    rematesCount: 0,
    noticiasCount: 0,
    insumosCount: 0,
    seccionesCount: 9,
    loading: true,
  });

  const [topCereales, setTopCereales] = useState<QuickCereal[]>([]);
  const [proximoRemate, setProximoRemate] = useState<QuickRemate | null>(null);

  useEffect(() => {
    async function loadStats() {
      try {
        const [cerealesRes, rematesRes, noticiasRes, insumosRes, seccionesRes] = await Promise.all([
          fetch('/api/cereales').then((r) => r.json()),
          fetch('/api/remates?status=all').then((r) => r.json()),
          fetch('/api/noticias').then((r) => r.json()),
          fetch('/api/insumos').then((r) => r.json()),
          fetch('/api/secciones').then((r) => r.json()),
        ]);

        const cList = Array.isArray(cerealesRes) ? cerealesRes : [];
        const rList = Array.isArray(rematesRes) ? rematesRes : [];
        const nList = Array.isArray(noticiasRes) ? noticiasRes : [];
        const iList = Array.isArray(insumosRes) ? insumosRes : [];
        const sList = Array.isArray(seccionesRes) ? seccionesRes : [];

        setStats({
          cerealesCount: cList.length,
          rematesCount: rList.length,
          noticiasCount: nList.length,
          insumosCount: iList.length,
          seccionesCount: sList.length > 0 ? sList.length : 9,
          loading: false,
        });

        // Previews
        setTopCereales(cList.slice(0, 4));
        const upcoming = rList.find((r: QuickRemate) => r.status === 'proximo') || rList[0];
        if (upcoming) setProximoRemate(upcoming);
      } catch (err) {
        console.error('Error loading dashboard stats:', err);
        setStats((prev) => ({ ...prev, loading: false }));
      }
    }
    loadStats();
  }, []);

  const todayStr = new Date().toLocaleDateString('es-AR', {
    weekday: 'long',
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  });

  return (
    <div className="space-y-8">
      
      {/* Banner de Bienvenida y Estado del Sistema */}
      <div className="bg-gradient-to-r from-brand-deep via-brand-deep to-brand-primary text-brand-white p-6 sm:p-8 rounded-2xl shadow-sm border border-brand-primary relative overflow-hidden">
        <div className="absolute -right-8 -bottom-8 w-60 h-60 rounded-full bg-brand-sky/15 blur-2xl pointer-events-none" />

        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-brand-sky mb-2">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
              <span>Centro de Operaciones Digitales · Carhué</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-brand-white">
              Panel de Control General
            </h1>
            <p className="text-xs sm:text-sm text-brand-pale/90 mt-1 max-w-xl capitalize">
              {todayStr} · Cooperativa Agrícola Ganadera Ltda. de Adolfo Alsina
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <a
              href="/backoffice/cereales"
              className="bg-brand-sky hover:bg-brand-sky/90 text-brand-deep font-extrabold text-xs uppercase tracking-wider px-4 py-2.5 rounded-lg transition-all shadow-xs inline-flex items-center gap-2"
            >
              <Zap className="w-3.5 h-3.5 text-brand-deep" />
              <span>Actualizar Pizarra Hoy</span>
            </a>
            <a
              href="/"
              target="_blank"
              rel="noopener noreferrer"
              className="bg-brand-white/10 hover:bg-brand-white/20 text-brand-white text-xs font-bold px-3.5 py-2.5 rounded-lg border border-brand-white/20 transition-colors inline-flex items-center gap-1.5"
            >
              <span>Ver Portal</span>
              <ExternalLink className="w-3.5 h-3.5 text-brand-sky" />
            </a>
          </div>
        </div>
      </div>

      {/* Grilla de Métricas Principales (KPI Cards) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
        
        {/* Cereales */}
        <div className="bg-brand-white p-5 rounded-xl border border-brand-border shadow-xs hover:border-brand-sky/60 transition-all flex flex-col justify-between">
          <div>
            <div className="flex justify-between items-start mb-3">
              <span className="text-[11px] font-bold uppercase tracking-wider text-brand-slate">
                Pizarra Granos
              </span>
              <div className="w-9 h-9 rounded-lg bg-amber-50 text-amber-700 border border-amber-200/60 flex items-center justify-center">
                <Wheat className="w-4 h-4" />
              </div>
            </div>
            <div className="text-3xl font-black text-brand-deep tracking-tight">
              {stats.loading ? '—' : stats.cerealesCount}
            </div>
            <span className="text-[11px] text-emerald-700 font-semibold block mt-1">
              Cotizaciones activas
            </span>
          </div>
          <a
            href="/backoffice/cereales"
            className="mt-4 pt-3 border-t border-brand-border/60 inline-flex items-center justify-between text-xs font-bold text-brand-primary hover:text-brand-sky group"
          >
            <span>Gestionar Pizarra</span>
            <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
          </a>
        </div>

        {/* Hacienda */}
        <div className="bg-brand-white p-5 rounded-xl border border-brand-border shadow-xs hover:border-brand-sky/60 transition-all flex flex-col justify-between">
          <div>
            <div className="flex justify-between items-start mb-3">
              <span className="text-[11px] font-bold uppercase tracking-wider text-brand-slate">
                Remates Feria
              </span>
              <div className="w-9 h-9 rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-200/60 flex items-center justify-center">
                <Beef className="w-4 h-4" />
              </div>
            </div>
            <div className="text-3xl font-black text-brand-deep tracking-tight">
              {stats.loading ? '—' : stats.rematesCount}
            </div>
            <span className="text-[11px] text-brand-primary font-semibold block mt-1">
              Eventos registrados
            </span>
          </div>
          <a
            href="/backoffice/remates"
            className="mt-4 pt-3 border-t border-brand-border/60 inline-flex items-center justify-between text-xs font-bold text-brand-primary hover:text-brand-sky group"
          >
            <span>Gestionar Remates</span>
            <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
          </a>
        </div>

        {/* Noticias */}
        <div className="bg-brand-white p-5 rounded-xl border border-brand-border shadow-xs hover:border-brand-sky/60 transition-all flex flex-col justify-between">
          <div>
            <div className="flex justify-between items-start mb-3">
              <span className="text-[11px] font-bold uppercase tracking-wider text-brand-slate">
                Noticias & Avisos
              </span>
              <div className="w-9 h-9 rounded-lg bg-sky-50 text-brand-sky border border-sky-200/60 flex items-center justify-center">
                <Newspaper className="w-4 h-4" />
              </div>
            </div>
            <div className="text-3xl font-black text-brand-deep tracking-tight">
              {stats.loading ? '—' : stats.noticiasCount}
            </div>
            <span className="text-[11px] text-brand-slate font-semibold block mt-1">
              Artículos en portal
            </span>
          </div>
          <a
            href="/backoffice/noticias"
            className="mt-4 pt-3 border-t border-brand-border/60 inline-flex items-center justify-between text-xs font-bold text-brand-primary hover:text-brand-sky group"
          >
            <span>Gestionar Prensa</span>
            <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
          </a>
        </div>

        {/* Insumos */}
        <div className="bg-brand-white p-5 rounded-xl border border-brand-border shadow-xs hover:border-brand-sky/60 transition-all flex flex-col justify-between">
          <div>
            <div className="flex justify-between items-start mb-3">
              <span className="text-[11px] font-bold uppercase tracking-wider text-brand-slate">
                Catálogo Insumos
              </span>
              <div className="w-9 h-9 rounded-lg bg-lime-50 text-lime-800 border border-lime-200/60 flex items-center justify-center">
                <Sprout className="w-4 h-4" />
              </div>
            </div>
            <div className="text-3xl font-black text-brand-deep tracking-tight">
              {stats.loading ? '—' : stats.insumosCount}
            </div>
            <span className="text-[11px] text-brand-slate font-semibold block mt-1">
              Líneas publicadas
            </span>
          </div>
          <a
            href="/backoffice/secciones?seccion=insumos"
            className="mt-4 pt-3 border-t border-brand-border/60 inline-flex items-center justify-between text-xs font-bold text-brand-primary hover:text-brand-sky group"
          >
            <span>Gestionar Insumos</span>
            <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
          </a>
        </div>

        {/* Secciones */}
        <div className="bg-brand-white p-5 rounded-xl border border-brand-border shadow-xs hover:border-brand-sky/60 transition-all flex flex-col justify-between">
          <div>
            <div className="flex justify-between items-start mb-3">
              <span className="text-[11px] font-bold uppercase tracking-wider text-brand-slate">
                Sucursales
              </span>
              <div className="w-9 h-9 rounded-lg bg-indigo-50 text-indigo-700 border border-indigo-200/60 flex items-center justify-center">
                <Store className="w-4 h-4" />
              </div>
            </div>
            <div className="text-3xl font-black text-brand-deep tracking-tight">
              {stats.loading ? '—' : stats.seccionesCount}
            </div>
            <span className="text-[11px] text-emerald-700 font-semibold block mt-1">
              Secciones activas
            </span>
          </div>
          <a
            href="/backoffice/secciones"
            className="mt-4 pt-3 border-t border-brand-border/60 inline-flex items-center justify-between text-xs font-bold text-brand-primary hover:text-brand-sky group"
          >
            <span>Editar Horarios</span>
            <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
          </a>
        </div>

      </div>

      {/* Vista Previa Operativa en Vivo (2 Columnas) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Columna Izquierda: Vista Rápida de Pizarra */}
        <div className="lg:col-span-7 bg-brand-white rounded-xl border border-brand-border shadow-xs p-6 space-y-4">
          <div className="flex items-center justify-between border-b border-brand-border pb-3">
            <div className="flex items-center gap-2">
              <Wheat className="w-4 h-4 text-brand-primary" />
              <h2 className="text-sm font-extrabold uppercase tracking-wider text-brand-deep">
                Cotizaciones Vigentes en Portada
              </h2>
            </div>
            <a
              href="/backoffice/cereales"
              className="text-xs font-bold text-brand-primary hover:text-brand-sky transition-colors inline-flex items-center gap-1"
            >
              <span>Editar Pizarra</span>
              <ArrowRight className="w-3 h-3" />
            </a>
          </div>

          {topCereales.length === 0 ? (
            <p className="text-xs text-brand-slate py-4 text-center">Cargando cotizaciones...</p>
          ) : (
            <div className="divide-y divide-brand-border/60">
              {topCereales.map((c, idx) => (
                <div key={idx} className="py-2.5 flex items-center justify-between text-xs">
                  <div>
                    <strong className="text-brand-deep font-bold block">{c.crop}</strong>
                    <span className="text-[11px] text-brand-slate uppercase font-medium">{c.destination}</span>
                  </div>
                  <div className="text-right">
                    <span className="font-extrabold text-sm text-brand-ink block">
                      {c.currency === 'USD' ? `USD ${c.pizarraPrice}` : `$ ${c.pizarraPrice.toLocaleString('es-AR')}`}
                    </span>
                    {c.variation !== undefined && (
                      <span className={`text-[10px] font-bold ${c.variation >= 0 ? 'text-emerald-700' : 'text-rose-700'}`}>
                        {c.variation >= 0 ? `+${c.variation}%` : `${c.variation}%`}
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Columna Derecha: Próximo Remate y Alertas */}
        <div className="lg:col-span-5 bg-brand-white rounded-xl border border-brand-border shadow-xs p-6 space-y-4">
          <div className="flex items-center justify-between border-b border-brand-border pb-3">
            <div className="flex items-center gap-2">
              <Beef className="w-4 h-4 text-brand-primary" />
              <h2 className="text-sm font-extrabold uppercase tracking-wider text-brand-deep">
                Próximo Remate Feria
              </h2>
            </div>
            <a
              href="/backoffice/remates"
              className="text-xs font-bold text-brand-primary hover:text-brand-sky transition-colors inline-flex items-center gap-1"
            >
              <span>Ver Todos</span>
              <ArrowRight className="w-3 h-3" />
            </a>
          </div>

          {proximoRemate ? (
            <div className="p-4 bg-brand-wash rounded-lg border border-brand-border space-y-3">
              <div className="flex items-center justify-between">
                <span className="bg-emerald-100 text-emerald-800 text-[10px] font-bold px-2 py-0.5 rounded uppercase tracking-wider">
                  {proximoRemate.status === 'proximo' ? 'Confirmado' : proximoRemate.status}
                </span>
                <span className="text-xs font-bold text-brand-primary">
                  {new Date(proximoRemate.date).toLocaleDateString('es-AR', { day: '2-digit', month: 'short' })}
                </span>
              </div>
              <div>
                <h3 className="text-sm font-extrabold text-brand-deep">{proximoRemate.title}</h3>
                <p className="text-[11px] text-brand-slate mt-0.5">{proximoRemate.location} · {proximoRemate.time}</p>
              </div>
              <div className="pt-2 border-t border-brand-border/60 flex items-center justify-between text-xs">
                <span className="text-brand-slate">Inscriptas:</span>
                <strong className="text-brand-primary font-bold">{proximoRemate.headsEstimated} vacunos</strong>
              </div>
            </div>
          ) : (
            <p className="text-xs text-brand-slate py-4 text-center">No hay remates próximos registrados.</p>
          )}

          <div className="pt-2">
            <a
              href="/backoffice/remates"
              className="w-full bg-brand-wash hover:bg-brand-pale/40 text-brand-deep font-bold text-xs p-2.5 rounded-lg border border-brand-border transition-colors flex items-center justify-center gap-1.5"
            >
              <Calendar className="w-3.5 h-3.5 text-brand-primary" />
              <span>Publicar Nuevo Remate Feria</span>
            </a>
          </div>
        </div>

      </div>

      {/* Centro de Acciones Rápidas */}
      <div className="bg-brand-white p-6 rounded-xl border border-brand-border shadow-xs">
        <h2 className="text-sm font-extrabold uppercase tracking-wider text-brand-deep mb-4">
          Accesos Directos de Administración
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          
          <a
            href="/backoffice/cereales"
            className="p-4 rounded-xl border border-brand-border bg-slate-50/50 hover:bg-brand-wash hover:border-brand-sky/60 transition-all flex items-start gap-3.5 group"
          >
            <div className="w-10 h-10 rounded-lg bg-brand-primary text-brand-white flex items-center justify-center shrink-0 shadow-2xs group-hover:bg-brand-deep transition-colors">
              <Zap className="w-5 h-5 text-brand-sky" />
            </div>
            <div>
              <strong className="block text-xs font-bold uppercase tracking-wider text-brand-deep mb-0.5">
                Pizarra de Granos
              </strong>
              <span className="text-[11px] text-brand-slate leading-snug block">
                Fijar cotizaciones diarias de Bahía Blanca y Rosario
              </span>
            </div>
          </a>

          <a
            href="/backoffice/remates"
            className="p-4 rounded-xl border border-brand-border bg-slate-50/50 hover:bg-brand-wash hover:border-brand-sky/60 transition-all flex items-start gap-3.5 group"
          >
            <div className="w-10 h-10 rounded-lg bg-brand-primary text-brand-white flex items-center justify-center shrink-0 shadow-2xs group-hover:bg-brand-deep transition-colors">
              <Calendar className="w-5 h-5 text-brand-sky" />
            </div>
            <div>
              <strong className="block text-xs font-bold uppercase tracking-wider text-brand-deep mb-0.5">
                Remates Feria
              </strong>
              <span className="text-[11px] text-brand-slate leading-snug block">
                Cargar fechas, consignaciones, catálogos PDF y flyers
              </span>
            </div>
          </a>

          <a
            href="/backoffice/noticias/nueva"
            className="p-4 rounded-xl border border-brand-border bg-slate-50/50 hover:bg-brand-wash hover:border-brand-sky/60 transition-all flex items-start gap-3.5 group"
          >
            <div className="w-10 h-10 rounded-lg bg-brand-primary text-brand-white flex items-center justify-center shrink-0 shadow-2xs group-hover:bg-brand-deep transition-colors">
              <FileEdit className="w-5 h-5 text-brand-sky" />
            </div>
            <div>
              <strong className="block text-xs font-bold uppercase tracking-wider text-brand-deep mb-0.5">
                Redactar Noticia
              </strong>
              <span className="text-[11px] text-brand-slate leading-snug block">
                Emitir circulares oficiales, asambleas y comunicados
              </span>
            </div>
          </a>

          <a
            href="/backoffice/secciones"
            className="p-4 rounded-xl border border-brand-border bg-slate-50/50 hover:bg-brand-wash hover:border-brand-sky/60 transition-all flex items-start gap-3.5 group"
          >
            <div className="w-10 h-10 rounded-lg bg-brand-primary text-brand-white flex items-center justify-center shrink-0 shadow-2xs group-hover:bg-brand-deep transition-colors">
              <Clock className="w-5 h-5 text-brand-sky" />
            </div>
            <div>
              <strong className="block text-xs font-bold uppercase tracking-wider text-brand-deep mb-0.5">
                Horarios & Avisos
              </strong>
              <span className="text-[11px] text-brand-slate leading-snug block">
                Configurar guardias, feriados y teléfonos por sección
              </span>
            </div>
          </a>

        </div>
      </div>

    </div>
  );
}
