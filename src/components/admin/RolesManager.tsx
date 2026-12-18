import { SECCIONES_EDITABLES } from '@/lib/secciones-permisos';
import React, { useState, useEffect, useMemo } from 'react';
import {
  Shield,
  ShieldCheck,
  ShieldAlert,
  Plus,
  Pencil,
  Trash2,
  Users,
  CheckCircle2,
  AlertCircle,
  X,
  RefreshCw,
  Wheat,
  Beef,
  Sprout,
  Newspaper,
  Store,
  Lock,
  Layers,
  KeyRound,
} from 'lucide-react';

interface RoleItem {
  id: string;
  name: string;
  label: string;
  description?: string;
  permissions: string[];
  isSystem: boolean;
  createdAt?: string;
  updatedAt?: string;
}

interface UserItem {
  id: string;
  role: string;
}

const AVAILABLE_MODULES = [
  ...SECCIONES_EDITABLES.map(s => ({ id: `seccion:${s.slug}`, label: `Sección: ${s.name}`, description: `Editar el contenido de ${s.name}.`, Icon: Store })),
  {
    id: 'cereales',
    label: 'Pizarra de Granos',
    description: 'Gestión diaria de cotizaciones de pizarra y contratos a futuro.',
    Icon: Wheat,
  },
  {
    id: 'remates',
    label: 'Hacienda & Remates',
    description: 'Publicación de remates feria, catálogos PDF y resultados de hacienda.',
    Icon: Beef,
  },
  {
    id: 'insumos',
    label: 'Solo catálogo de Insumos',
    description: 'Catálogo agronómico de semillas, fertilizantes y fitosanitarios.',
    Icon: Sprout,
  },
  {
    id: 'noticias',
    label: 'Noticias & Comunicados',
    description: 'Redacción y publicación de artículos institucionales y comunicados.',
    Icon: Newspaper,
  },
  {
    id: 'secciones',
    label: 'Secciones & Sucursales',
    description: 'Administración de horarios, teléfonos y encargados de servicios.',
    Icon: Store,
  },
  {
    id: 'usuarios',
    label: 'Gestión de Usuarios',
    description: 'Alta, baja y modificación de colaboradores en el CMS.',
    Icon: Users,
  },
  {
    id: 'roles',
    label: 'Roles & Permisos',
    description: 'Configuración de perfiles de acceso y seguridad del sistema.',
    Icon: KeyRound,
  },
];

export default function RolesManager() {
  const [roles, setRoles] = useState<RoleItem[]>([]);
  const [users, setUsers] = useState<UserItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Modales
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [selectedRole, setSelectedRole] = useState<RoleItem | null>(null);

  // Formularios
  const [formData, setFormData] = useState({
    name: '',
    label: '',
    description: '',
    permissions: [] as string[],
  });

  const loadData = async () => {
    try {
      setLoading(true);
      const [rolesRes, usersRes] = await Promise.all([
        fetch('/api/roles'),
        fetch('/api/users'),
      ]);

      if (rolesRes.ok) {
        const rolesData = await rolesRes.json();
        setRoles(rolesData);
      }

      if (usersRes.ok) {
        const usersData = await usersRes.json();
        setUsers(usersData);
      }
    } catch {
      setMessage({ type: 'error', text: 'Error al conectar con el servidor de roles' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  // Auto-dismiss toast
  useEffect(() => {
    if (message) {
      const timer = setTimeout(() => setMessage(null), 4000);
      return () => clearTimeout(timer);
    }
  }, [message]);

  // Contar cuántos usuarios tiene asignado cada rol
  const userCountsByRole = useMemo(() => {
    const counts = new Map<string, number>();
    for (const u of users) {
      counts.set(u.role, (counts.get(u.role) || 0) + 1);
    }
    return counts;
  }, [users]);

  // Handlers para Crear
  const handleOpenCreate = () => {
    setFormData({
      name: '',
      label: '',
      description: '',
      permissions: ['cereales'],
    });
    setShowCreateModal(true);
  };

  const togglePermission = (moduleId: string) => {
    setFormData((prev) => {
      const exists = prev.permissions.includes(moduleId);
      return {
        ...prev,
        permissions: exists
          ? prev.permissions.filter((p) => p !== moduleId)
          : [...prev.permissions, moduleId],
      };
    });
  };

  const handleCreateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setActionLoading(true);
      const res = await fetch('/api/roles', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Error al crear rol');
      }

      setMessage({ type: 'success', text: `Rol "${data.label}" creado exitosamente` });
      setShowCreateModal(false);
      loadData();
    } catch (err: any) {
      setMessage({ type: 'error', text: err.message });
    } finally {
      setActionLoading(false);
    }
  };

  // Handlers para Editar
  const handleOpenEdit = (role: RoleItem) => {
    setSelectedRole(role);
    setFormData({
      name: role.name,
      label: role.label,
      description: role.description || '',
      permissions: role.permissions || [],
    });
    setShowEditModal(true);
  };

  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedRole) return;

    try {
      setActionLoading(true);
      const res = await fetch(`/api/roles/${selectedRole.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          label: formData.label,
          description: formData.description,
          permissions: formData.permissions,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Error al actualizar rol');
      }

      setMessage({ type: 'success', text: `Rol "${data.label}" actualizado correctamente` });
      setShowEditModal(false);
      loadData();
    } catch (err: any) {
      setMessage({ type: 'error', text: err.message });
    } finally {
      setActionLoading(false);
    }
  };

  // Handlers para Eliminar
  const handleOpenDelete = (role: RoleItem) => {
    setSelectedRole(role);
    setShowDeleteModal(true);
  };

  const handleDeleteSubmit = async () => {
    if (!selectedRole) return;

    try {
      setActionLoading(true);
      const res = await fetch(`/api/roles/${selectedRole.id}`, {
        method: 'DELETE',
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Error al eliminar rol');
      }

      setMessage({ type: 'success', text: `Rol "${selectedRole.label}" eliminado exitosamente` });
      setShowDeleteModal(false);
      loadData();
    } catch (err: any) {
      setMessage({ type: 'error', text: err.message });
    } finally {
      setActionLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Toast Notification */}
      {message && (
        <div
          className={`fixed bottom-5 right-5 z-50 flex items-center gap-3 px-4 py-3 rounded-lg shadow-lg border text-sm font-semibold transition-all ${
            message.type === 'success'
              ? 'bg-emerald-50 text-emerald-800 border-emerald-300'
              : 'bg-rose-50 text-rose-800 border-rose-300'
          }`}
          role="alert"
        >
          {message.type === 'success' ? (
            <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
          ) : (
            <AlertCircle className="w-5 h-5 text-rose-600 shrink-0" />
          )}
          <span>{message.text}</span>
          <button
            onClick={() => setMessage(null)}
            className="p-1 hover:bg-black/5 rounded cursor-pointer ml-2"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Encabezado Principal */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-brand-white p-6 rounded-xl border border-brand-border shadow-2xs">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-brand-sky">
            <ShieldCheck className="w-4 h-4" />
            <span>Seguridad & Control de Accesos</span>
          </div>
          <h1 className="text-2xl font-extrabold text-brand-deep tracking-tight mt-1">
            Roles & Matriz de Permisos
          </h1>
          <p className="text-sm text-brand-slate mt-1 max-w-2xl">
            Defina perfiles de acceso modulares para el personal de la cooperativa (SuperAdmin, Administradores, Operadores de Granos, Hacienda, Insumos, Comunicación).
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <a
            href="/backoffice/usuarios"
            className="inline-flex items-center gap-1.5 bg-brand-wash hover:bg-brand-pale/50 text-brand-primary border border-brand-border px-3.5 py-2.5 rounded-lg font-bold text-xs transition-colors cursor-pointer"
          >
            <Users className="w-4 h-4 text-brand-sky" />
            <span>Ver Usuarios</span>
          </a>

          <button
            onClick={loadData}
            disabled={loading}
            className="p-2.5 rounded-lg border border-brand-border text-brand-slate hover:text-brand-primary hover:bg-brand-wash transition-colors cursor-pointer"
            title="Actualizar lista de roles"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>

          <button
            onClick={handleOpenCreate}
            className="inline-flex items-center gap-2 bg-brand-primary hover:bg-brand-deep text-brand-white px-4 py-2.5 rounded-lg font-bold text-xs shadow-xs transition-colors cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Crear Nuevo Rol</span>
          </button>
        </div>
      </div>

      {/* Nota Informativa sobre Jerarquía */}
      <div className="bg-brand-wash/60 border border-brand-border/80 rounded-xl p-4 flex items-start gap-3 text-xs text-brand-ink">
        <ShieldAlert className="w-5 h-5 text-brand-primary shrink-0 mt-0.5" />
        <div className="space-y-1">
          <span className="font-bold text-brand-deep block">
            Arquitectura de Roles en la Cooperativa de Carhué
          </span>
          <p className="text-brand-slate leading-relaxed">
            <strong>Super Administrador</strong> posee acceso total a la configuración y puede crear nuevos roles y usuarios. 
            <strong> Administrador General</strong> puede gestionar usuarios y contenidos pero no crear roles de sistema. 
            Los <strong>Roles Operativos</strong> permiten delimitar el acceso exacto al personal de Silos, Hacienda, Insumos o Prensa.
          </p>
        </div>
      </div>

      {/* Grilla de Roles */}
      {loading ? (
        <div className="bg-brand-white p-12 rounded-xl border border-brand-border text-center text-brand-slate">
          <RefreshCw className="w-6 h-6 animate-spin mx-auto mb-2 text-brand-sky" />
          <span>Cargando roles y permisos...</span>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {roles.map((role) => {
            const usersCount = userCountsByRole.get(role.name) || 0;
            const isSuper = role.name === 'superadmin';

            return (
              <div
                key={role.id}
                className="bg-brand-white rounded-xl border border-brand-border p-5 shadow-2xs hover:shadow-sm transition-shadow flex flex-col justify-between"
              >
                <div>
                  {/* Cabecera de la Tarjeta */}
                  <div className="flex items-start justify-between gap-3 mb-3">
                    <div className="flex items-center gap-2.5">
                      <div
                        className={`w-9 h-9 rounded-lg flex items-center justify-center font-bold text-xs ${
                          isSuper
                            ? 'bg-amber-100 text-amber-900 border border-amber-300'
                            : role.isSystem
                            ? 'bg-brand-wash text-brand-primary border border-brand-border'
                            : 'bg-emerald-50 text-emerald-900 border border-emerald-300'
                        }`}
                      >
                        <Shield className="w-4 h-4" />
                      </div>
                      <div>
                        <h3 className="font-extrabold text-sm text-brand-ink leading-tight">
                          {role.label}
                        </h3>
                        <span className="text-[11px] font-mono text-brand-slate block mt-0.5">
                          {role.name}
                        </span>
                      </div>
                    </div>

                    {role.isSystem ? (
                      <span className="inline-flex items-center gap-1 text-[9px] font-bold px-2 py-0.5 rounded bg-slate-100 text-slate-700 border border-slate-200">
                        <Lock className="w-2.5 h-2.5" />
                        <span>Sistema</span>
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-[9px] font-bold px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200">
                        <span>Personalizado</span>
                      </span>
                    )}
                  </div>

                  {/* Descripción */}
                  <p className="text-xs text-brand-slate leading-relaxed min-h-[36px] mb-4">
                    {role.description || 'Sin descripción especificada para este perfil.'}
                  </p>

                  {/* Permisos / Módulos Habilitados */}
                  <div className="space-y-1.5 pt-3 border-t border-brand-border/60">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-brand-slate block">
                      Módulos Habilitados:
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {role.permissions && role.permissions.length > 0 ? (
                        role.permissions.map((perm) => {
                          const mod = AVAILABLE_MODULES.find((m) => m.id === perm);
                          const ModIcon = mod?.Icon || Layers;
                          return (
                            <span
                              key={perm}
                              className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold bg-brand-wash text-brand-primary border border-brand-border"
                            >
                              <ModIcon className="w-3 h-3 text-brand-sky shrink-0" />
                              <span>{mod?.label || perm}</span>
                            </span>
                          );
                        })
                      ) : (
                        <span className="text-[10px] text-slate-400 italic">
                          Sin permisos asignados
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Pie de la Tarjeta: Usuarios Asignados & Acciones */}
                <div className="pt-4 mt-4 border-t border-brand-border flex items-center justify-between text-xs">
                  <div className="flex items-center gap-1.5 text-brand-slate font-semibold text-[11px]">
                    <Users className="w-3.5 h-3.5 text-brand-sky" />
                    <span>
                      {usersCount} {usersCount === 1 ? 'usuario' : 'usuarios'}
                    </span>
                  </div>

                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => handleOpenEdit(role)}
                      className="p-1.5 rounded-lg text-brand-slate hover:text-brand-primary hover:bg-brand-wash transition-colors cursor-pointer"
                      title="Editar rol y permisos"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                    </button>

                    {!role.isSystem && (
                      <button
                        onClick={() => handleOpenDelete(role)}
                        disabled={usersCount > 0}
                        className={`p-1.5 rounded-lg transition-colors ${
                          usersCount > 0
                            ? 'text-slate-300 cursor-not-allowed'
                            : 'text-brand-slate hover:text-rose-600 hover:bg-rose-50 cursor-pointer'
                        }`}
                        title={
                          usersCount > 0
                            ? 'No se puede eliminar porque tiene usuarios asignados'
                            : 'Eliminar rol'
                        }
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Modal: Crear Rol */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-brand-deep/60 backdrop-blur-xs">
          <div className="bg-brand-white rounded-xl border border-brand-border shadow-2xl max-w-lg w-full overflow-hidden animate-in fade-in zoom-in-95 duration-150">
            <div className="bg-brand-deep text-brand-white px-6 py-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-brand-sky" />
                <h3 className="font-extrabold text-sm">Crear Nuevo Rol de Acceso</h3>
              </div>
              <button
                onClick={() => setShowCreateModal(false)}
                className="text-brand-pale hover:text-brand-white p-1 rounded-lg cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateSubmit} className="p-6 space-y-4 text-xs">
              <div>
                <label className="block font-bold text-brand-ink mb-1">Nombre Visible del Rol *</label>
                <input
                  type="text"
                  required
                  placeholder="Ej: Mesa de Granos & Silos"
                  value={formData.label}
                  onChange={(e) => {
                    const label = e.target.value;
                    const slug = label
                      .toLowerCase()
                      .replace(/[^a-z0-9]/g, '_')
                      .replace(/_+/g, '_');
                    setFormData({ ...formData, label, name: slug });
                  }}
                  className="w-full px-3 py-2 bg-brand-wash/50 border border-brand-border rounded-lg text-brand-ink focus:outline-none focus:ring-2 focus:ring-brand-sky/40 focus:border-brand-sky"
                />
              </div>

              <div>
                <label className="block font-bold text-brand-ink mb-1">Identificador Técnico (Slug) *</label>
                <input
                  type="text"
                  required
                  placeholder="ej: mesa_granos_silos"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full px-3 py-2 bg-brand-wash/50 border border-brand-border rounded-lg text-brand-ink font-mono focus:outline-none focus:ring-2 focus:ring-brand-sky/40 focus:border-brand-sky"
                />
                <span className="text-[10px] text-brand-slate mt-0.5 block">
                  Identificador único en minúsculas y guiones bajos (sin espacios).
                </span>
              </div>

              <div>
                <label className="block font-bold text-brand-ink mb-1">Descripción del Rol</label>
                <textarea
                  rows={2}
                  placeholder="Describa el alcance de este perfil en la cooperativa..."
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="w-full px-3 py-2 bg-brand-wash/50 border border-brand-border rounded-lg text-brand-ink focus:outline-none focus:ring-2 focus:ring-brand-sky/40 focus:border-brand-sky"
                />
              </div>

              {/* Matriz de Permisos */}
              <div>
                <label className="block font-bold text-brand-ink mb-2">
                  Matriz de Permisos por Módulo *
                </label>
                <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
                  {AVAILABLE_MODULES.map((mod) => {
                    const checked = formData.permissions.includes(mod.id);
                    const ModIcon = mod.Icon;
                    return (
                      <div
                        key={mod.id}
                        onClick={() => togglePermission(mod.id)}
                        className={`flex items-start gap-3 p-2.5 rounded-lg border cursor-pointer transition-all ${
                          checked
                            ? 'bg-brand-wash border-brand-sky/60 shadow-2xs'
                            : 'bg-white border-brand-border hover:bg-slate-50'
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => {}} // handled by wrapper div
                          className="mt-0.5 rounded text-brand-primary focus:ring-brand-sky cursor-pointer"
                        />
                        <div className="flex-grow">
                          <div className="flex items-center gap-1.5 font-bold text-brand-ink">
                            <ModIcon className="w-3.5 h-3.5 text-brand-sky" />
                            <span>{mod.label}</span>
                          </div>
                          <p className="text-[11px] text-brand-slate mt-0.5">
                            {mod.description}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="pt-4 flex items-center justify-end gap-3 border-t border-brand-border">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="px-4 py-2 border border-brand-border rounded-lg font-bold text-brand-slate hover:bg-brand-wash cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={actionLoading}
                  className="px-4 py-2 bg-brand-primary hover:bg-brand-deep text-brand-white rounded-lg font-bold shadow-xs cursor-pointer flex items-center gap-1.5"
                >
                  {actionLoading ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Plus className="w-3.5 h-3.5" />}
                  <span>Crear Rol</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Editar Rol */}
      {showEditModal && selectedRole && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-brand-deep/60 backdrop-blur-xs">
          <div className="bg-brand-white rounded-xl border border-brand-border shadow-2xl max-w-lg w-full overflow-hidden animate-in fade-in zoom-in-95 duration-150">
            <div className="bg-brand-deep text-brand-white px-6 py-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Pencil className="w-5 h-5 text-brand-sky" />
                <h3 className="font-extrabold text-sm">Editar Rol: {selectedRole.label}</h3>
              </div>
              <button
                onClick={() => setShowEditModal(false)}
                className="text-brand-pale hover:text-brand-white p-1 rounded-lg cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleEditSubmit} className="p-6 space-y-4 text-xs">
              <div>
                <label className="block font-bold text-brand-ink mb-1">Nombre Visible del Rol *</label>
                <input
                  type="text"
                  required
                  value={formData.label}
                  onChange={(e) => setFormData({ ...formData, label: e.target.value })}
                  className="w-full px-3 py-2 bg-brand-wash/50 border border-brand-border rounded-lg text-brand-ink focus:outline-none focus:ring-2 focus:ring-brand-sky/40 focus:border-brand-sky"
                />
              </div>

              <div>
                <label className="block font-bold text-brand-ink mb-1">Identificador Técnico</label>
                <input
                  type="text"
                  disabled
                  value={selectedRole.name}
                  className="w-full px-3 py-2 bg-slate-100 border border-brand-border rounded-lg text-slate-500 font-mono cursor-not-allowed"
                />
                <span className="text-[10px] text-brand-slate mt-0.5 block">
                  El identificador técnico no puede modificarse para preservar la integridad de datos.
                </span>
              </div>

              <div>
                <label className="block font-bold text-brand-ink mb-1">Descripción del Rol</label>
                <textarea
                  rows={2}
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="w-full px-3 py-2 bg-brand-wash/50 border border-brand-border rounded-lg text-brand-ink focus:outline-none focus:ring-2 focus:ring-brand-sky/40 focus:border-brand-sky"
                />
              </div>

              {/* Matriz de Permisos */}
              <div>
                <label className="block font-bold text-brand-ink mb-2">
                  Matriz de Permisos por Módulo *
                </label>
                {selectedRole.name === 'superadmin' ? (
                  <div className="p-3 bg-amber-50 border border-amber-200 rounded-lg text-amber-900 text-xs">
                    El Super Administrador posee obligatoriamente todos los permisos del sistema activos.
                  </div>
                ) : (
                  <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
                    {AVAILABLE_MODULES.map((mod) => {
                      const checked = formData.permissions.includes(mod.id);
                      const ModIcon = mod.Icon;
                      return (
                        <div
                          key={mod.id}
                          onClick={() => togglePermission(mod.id)}
                          className={`flex items-start gap-3 p-2.5 rounded-lg border cursor-pointer transition-all ${
                            checked
                              ? 'bg-brand-wash border-brand-sky/60 shadow-2xs'
                              : 'bg-white border-brand-border hover:bg-slate-50'
                          }`}
                        >
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => {}}
                            className="mt-0.5 rounded text-brand-primary focus:ring-brand-sky cursor-pointer"
                          />
                          <div className="flex-grow">
                            <div className="flex items-center gap-1.5 font-bold text-brand-ink">
                              <ModIcon className="w-3.5 h-3.5 text-brand-sky" />
                              <span>{mod.label}</span>
                            </div>
                            <p className="text-[11px] text-brand-slate mt-0.5">
                              {mod.description}
                            </p>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              <div className="pt-4 flex items-center justify-end gap-3 border-t border-brand-border">
                <button
                  type="button"
                  onClick={() => setShowEditModal(false)}
                  className="px-4 py-2 border border-brand-border rounded-lg font-bold text-brand-slate hover:bg-brand-wash cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={actionLoading}
                  className="px-4 py-2 bg-brand-primary hover:bg-brand-deep text-brand-white rounded-lg font-bold shadow-xs cursor-pointer flex items-center gap-1.5"
                >
                  {actionLoading ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Pencil className="w-3.5 h-3.5" />}
                  <span>Guardar Cambios</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Confirmar Eliminación */}
      {showDeleteModal && selectedRole && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-brand-deep/60 backdrop-blur-xs">
          <div className="bg-brand-white rounded-xl border border-brand-border shadow-2xl max-w-md w-full overflow-hidden animate-in fade-in zoom-in-95 duration-150">
            <div className="bg-rose-600 text-brand-white px-6 py-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <AlertCircle className="w-5 h-5 text-rose-200" />
                <h3 className="font-extrabold text-sm">Eliminar Rol: {selectedRole.label}</h3>
              </div>
              <button
                onClick={() => setShowDeleteModal(false)}
                className="text-rose-100 hover:text-white p-1 rounded-lg cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 space-y-4 text-xs">
              <p className="text-brand-ink leading-relaxed">
                ¿Está seguro de que desea eliminar el rol{' '}
                <strong className="text-rose-600 font-bold">{selectedRole.label}</strong> ({selectedRole.name})?
              </p>
              <div className="p-3 bg-rose-50 border border-rose-200 rounded-lg text-rose-800 text-[11px] leading-snug">
                Esta acción no se puede deshacer. Los roles con usuarios asignados no pueden ser eliminados hasta que sus usuarios sean reasignados.
              </div>

              <div className="pt-4 flex items-center justify-end gap-3 border-t border-brand-border">
                <button
                  type="button"
                  onClick={() => setShowDeleteModal(false)}
                  className="px-4 py-2 border border-brand-border rounded-lg font-bold text-brand-slate hover:bg-brand-wash cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="button"
                  onClick={handleDeleteSubmit}
                  disabled={actionLoading}
                  className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-lg font-bold shadow-xs cursor-pointer flex items-center gap-1.5"
                >
                  {actionLoading ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Trash2 className="w-3.5 h-3.5" />}
                  <span>Eliminar Rol</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
