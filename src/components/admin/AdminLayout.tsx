import React, { useState } from 'react';
import {
  LayoutDashboard,
  Wheat,
  Beef,
  Newspaper,
  Menu,
  X,
  LogOut,
  ExternalLink,
  Layers,
  ShieldCheck,
  ChevronRight,
  Headphones,
  Store,
  Users,
} from 'lucide-react';

interface AdminLayoutProps {
  children: React.ReactNode;
  activeTab: 'dashboard' | 'cereales' | 'remates' | 'noticias' | 'secciones' | 'usuarios' | 'roles' | 'consultas';
  userName?: string;
  userRole?: string;
}

export default function AdminLayout({
  children,
  activeTab,
  userName = 'Administrador',
  userRole = 'admin',
}: AdminLayoutProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLogout = async () => {
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
      window.location.href = '/backoffice/login';
    } catch {
      window.location.href = '/backoffice/login';
    }
  };

  const navGroups: Array<{ group: string; items: {
    id: string; label: string; href: string; Icon: typeof Store; badge: string | null; roles?: string[];
  }[] }> = [
    {
      group: 'Panel Principal',
      items: [
        { id: 'dashboard', label: 'Resumen General', href: '/backoffice', Icon: LayoutDashboard, badge: null },
      ],
    },
    {
      group: 'Operaciones de Campo',
      items: [
        { id: 'cereales', label: 'Pizarra de Cereales', href: '/backoffice/cereales', Icon: Wheat, badge: 'Diario' },
        { id: 'remates', label: 'Hacienda & Remates', href: '/backoffice/remates', Icon: Beef, badge: 'Feria' },
      ],
    },
    {
      group: 'Comunicación & Portal',
      items: [
        { id: 'noticias', label: 'Noticias & Comunicados', href: '/backoffice/noticias', Icon: Newspaper, badge: null },
        { id: 'secciones', label: 'Secciones y sucursales', href: '/backoffice/secciones', Icon: Store, badge: null },
        { id: 'consultas', label: 'Consultas recibidas', href: '/backoffice/consultas', Icon: Headphones, badge: null, roles: ['admin', 'superadmin'] },
      ],
    },
    {
      group: 'Seguridad & Equipo',
      items: [
        { id: 'usuarios', label: 'Usuarios & Equipo', href: '/backoffice/usuarios', Icon: Users, badge: null, roles: ['admin', 'superadmin'] },
        { id: 'roles', label: 'Roles & Permisos', href: '/backoffice/roles', Icon: ShieldCheck, badge: null, roles: ['admin', 'superadmin'] },
      ],
    },
  ];

  const visibleNavGroups = navGroups
    .map((group) => ({
      ...group,
      items: group.items.filter((item: any) => {
        if (!item.roles) return true;
        return item.roles.includes(userRole);
      }),
    }))
    .filter((group) => group.items.length > 0);

  const currentTabLabel =
    navGroups
      .flatMap((g) => g.items)
      .find((item) => item.id === activeTab)?.label || 'Panel de Control';

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans antialiased text-brand-ink">
      
      {/* Barra Superior de Administración (Header Ejecutivo) */}
      <header className="bg-brand-deep text-brand-white h-16 border-b border-brand-primary/60 sticky top-0 z-40 flex items-center justify-between px-4 sm:px-6 lg:px-8 shadow-sm">
        
        {/* Lado Izquierdo: Botón Mobile + Logo + Breadcrumbs */}
        <div className="flex items-center gap-3 sm:gap-6">
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="lg:hidden p-2 rounded-lg text-brand-pale hover:bg-brand-primary/60 hover:text-brand-white transition-colors cursor-pointer"
            aria-label="Alternar menú de navegación"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
          
          <a href="/backoffice" className="flex items-center gap-3 group">
            <img
              src="/assets/brand/logo-coop-blanco.png"
              alt="Cooperativa Carhué"
              className="h-10 w-auto object-contain transition-transform group-hover:scale-105"
            />
            <div className="hidden sm:flex flex-col">
              <span className="font-extrabold text-sm text-brand-white leading-tight tracking-tight">
                Panel de Gestión Agropecuaria
              </span>
              <span className="text-[10px] text-brand-sky uppercase tracking-wider font-semibold">
                Cooperativa de Carhué · Desde 1946
              </span>
            </div>
          </a>

          {/* Indicador de sección / Breadcrumb en Desktop */}
          <div className="hidden xl:flex items-center gap-2 pl-4 border-l border-brand-primary/70 text-xs text-brand-pale">
            <span>CMS</span>
            <ChevronRight className="w-3.5 h-3.5 text-brand-sky" />
            <span className="text-brand-white font-bold">{currentTabLabel}</span>
          </div>
        </div>

        {/* Lado Derecho: Ver Sitio Público + Usuario + Salir */}
        <div className="flex items-center gap-3 sm:gap-4 text-xs">
          
          <a
            href="/"
            target="_blank"
            rel="noopener noreferrer"
            className="hidden sm:inline-flex items-center gap-1.5 bg-brand-primary/70 hover:bg-brand-primary text-brand-pale hover:text-brand-white px-3 py-1.5 rounded-lg border border-brand-sky/20 transition-all font-semibold"
          >
            <span>Ver Portal Público</span>
            <ExternalLink className="w-3.5 h-3.5 text-brand-sky" />
          </a>

          <div className="h-5 w-px bg-brand-primary/60 hidden sm:block"></div>

          {/* Chip de Usuario */}
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-brand-sky/20 border border-brand-sky/40 text-brand-sky flex items-center justify-center font-extrabold text-xs">
              {userName.substring(0, 2).toUpperCase()}
            </div>
            
            <div className="text-right hidden sm:block leading-tight">
              <span className="font-bold text-brand-white block text-xs truncate max-w-[120px]">
                {userName}
              </span>
              <span className={`text-[10px] uppercase tracking-wider font-semibold inline-flex items-center gap-1 ${
                userRole === 'superadmin' ? 'text-amber-300' : 'text-emerald-400'
              }`}>
                <span className={`w-1.5 h-1.5 rounded-full animate-pulse ${
                  userRole === 'superadmin' ? 'bg-amber-300' : 'bg-emerald-400'
                }`}></span>
                {userRole === 'superadmin' ? 'Super Admin' : userRole === 'admin' ? 'Administrador' : userRole}
              </span>
            </div>

            <button
              onClick={handleLogout}
              className="bg-rose-500/15 hover:bg-rose-600 text-rose-200 hover:text-white border border-rose-500/30 px-3 py-1.5 rounded-lg font-bold text-xs transition-colors cursor-pointer inline-flex items-center gap-1.5 shadow-2xs"
              title="Cerrar sesión de forma segura"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Salir</span>
            </button>
          </div>
        </div>
      </header>

      {/* Contenedor Principal (Sidebar + Workspace) */}
      <div className="flex-grow flex relative">
        
        {/* Backdrop para mobile */}
        {mobileMenuOpen && (
          <div
            onClick={() => setMobileMenuOpen(false)}
            className="fixed inset-0 bg-brand-deep/60 backdrop-blur-xs z-20 lg:hidden"
            aria-hidden="true"
          ></div>
        )}

        {/* Sidebar de Navegación Lateral */}
        <aside
          className={`fixed inset-y-16 left-0 z-30 w-64 bg-brand-white border-r border-brand-border flex flex-col justify-between transform transition-transform duration-200 ease-in-out lg:translate-x-0 lg:static shadow-sm lg:shadow-none ${
            mobileMenuOpen ? 'translate-x-0' : '-translate-x-full'
          }`}
        >
          <div className="p-4 space-y-6 overflow-y-auto">
            
            {visibleNavGroups.map((group, gIdx) => (
              <div key={gIdx} className="space-y-1.5">
                <span className="px-3 text-[10px] font-bold uppercase tracking-widest text-brand-slate block">
                  {group.group}
                </span>

                <div className="space-y-1">
                  {group.items.map((item) => {
                    const isActive = activeTab === item.id;
                    const ItemIcon = item.Icon;
                    return (
                      <a
                        key={item.id}
                        href={item.href}
                        onClick={() => setMobileMenuOpen(false)}
                        className={`flex items-center justify-between px-3 py-2.5 rounded-lg text-xs font-bold transition-all ${
                          isActive
                            ? 'bg-brand-primary text-brand-white shadow-xs'
                            : 'text-brand-ink hover:bg-brand-wash hover:text-brand-primary'
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <ItemIcon className={`w-4 h-4 shrink-0 ${isActive ? 'text-brand-sky' : 'text-brand-slate'}`} />
                          <span>{item.label}</span>
                        </div>
                        {item.badge && (
                          <span
                            className={`text-[9px] font-bold px-1.5 py-0.5 rounded uppercase tracking-wider ${
                              isActive
                                ? 'bg-brand-sky text-brand-deep'
                                : 'bg-brand-wash text-brand-primary border border-brand-border'
                            }`}
                          >
                            {item.badge}
                          </span>
                        )}
                      </a>
                    );
                  })}
                </div>
              </div>
            ))}

          </div>

          {/* Footer de Sidebar */}
          <div className="p-4 border-t border-brand-border space-y-3 bg-brand-wash/40">
            <div className="p-3 bg-brand-white rounded-lg border border-brand-border shadow-2xs space-y-1">
              <div className="flex items-center gap-2 text-brand-primary font-bold text-xs">
                <Headphones className="w-3.5 h-3.5 text-brand-sky" />
                <span>Mesa de Ayuda Interna</span>
              </div>
              <p className="text-[11px] text-brand-slate leading-snug">
                Sistemas & Administración: <strong>(02936) 430480</strong> · Int. 101
              </p>
            </div>
            
            <div className="flex items-center justify-between text-[10px] text-brand-slate/80 font-medium px-1">
              <span>AgroCMS v2.6 · Astro 5</span>
              <span className="inline-flex items-center gap-1 text-emerald-700 font-semibold">
                <ShieldCheck className="w-3 h-3 text-emerald-600" />
                <span>Seguro</span>
              </span>
            </div>
          </div>
        </aside>

        {/* Área de Trabajo Principal */}
        <main className="flex-grow p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto w-full min-w-0">
          {children}
        </main>

      </div>
    </div>
  );
}
