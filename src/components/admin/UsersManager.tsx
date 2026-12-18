import React, { useState, useEffect, useMemo } from 'react';
import {
  Users,
  UserPlus,
  Search,
  Pencil,
  Trash2,
  KeyRound,
  CheckCircle2,
  AlertCircle,
  X,
  RefreshCw,
  Shield,
  ShieldCheck,
  Mail,
  UserCheck,
  UserX,
  Lock,
} from 'lucide-react';

interface UserItem {
  id: string;
  username: string;
  email: string;
  name: string;
  role: string;
  active: boolean;
  lastLoginAt?: string | null;
  createdAt?: string;
  updatedAt?: string;
}

interface RoleItem {
  id: string;
  name: string;
  label: string;
  description?: string;
  permissions: string[];
  isSystem: boolean;
}

export default function UsersManager() {
  const [users, setUsers] = useState<UserItem[]>([]);
  const [roles, setRoles] = useState<RoleItem[]>([]);
  const [currentSessionUser, setCurrentSessionUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Filtros
  const [searchQuery, setSearchQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState('todos');
  const [statusFilter, setStatusFilter] = useState<'todos' | 'activos' | 'inactivos'>('todos');

  // Modales
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [selectedUser, setSelectedUser] = useState<UserItem | null>(null);

  // Formularios
  const [createForm, setCreateForm] = useState({
    username: '',
    email: '',
    name: '',
    password: '',
    confirmPassword: '',
    role: 'editor',
    active: true,
  });

  const [editForm, setEditForm] = useState({
    name: '',
    email: '',
    role: '',
    active: true,
  });

  const [passwordForm, setPasswordForm] = useState({
    newPassword: '',
    confirmPassword: '',
  });

  const [actionLoading, setActionLoading] = useState(false);

  // Carga de datos
  const loadData = async () => {
    try {
      setLoading(true);
      const [usersRes, rolesRes, meRes] = await Promise.all([
        fetch('/api/users'),
        fetch('/api/roles'),
        fetch('/api/auth/me'),
      ]);

      if (usersRes.ok) {
        const usersData = await usersRes.json();
        setUsers(usersData);
      }

      if (rolesRes.ok) {
        const rolesData = await rolesRes.json();
        setRoles(rolesData);
      }

      if (meRes.ok) {
        const meData = await meRes.json();
        if (meData.authenticated) {
          setCurrentSessionUser(meData.user);
        }
      }
    } catch {
      setMessage({ type: 'error', text: 'Error al conectar con el servidor de usuarios' });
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

  const isCurrentSuperAdmin = currentSessionUser?.role === 'superadmin';

  // Mapa de roles para lookup rápido
  const rolesMap = useMemo(() => {
    const map = new Map<string, RoleItem>();
    for (const r of roles) {
      map.set(r.name, r);
    }
    return map;
  }, [roles]);

  // Filtrado de usuarios
  const filteredUsers = useMemo(() => {
    return users.filter((u) => {
      const matchesSearch =
        u.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        u.username.toLowerCase().includes(searchQuery.toLowerCase()) ||
        u.email.toLowerCase().includes(searchQuery.toLowerCase());

      const matchesRole = roleFilter === 'todos' || u.role === roleFilter;

      const matchesStatus =
        statusFilter === 'todos' ||
        (statusFilter === 'activos' && u.active) ||
        (statusFilter === 'inactivos' && !u.active);

      return matchesSearch && matchesRole && matchesStatus;
    });
  }, [users, searchQuery, roleFilter, statusFilter]);

  // Estadísticas rápidas
  const stats = useMemo(() => {
    const total = users.length;
    const activos = users.filter((u) => u.active).length;
    const admins = users.filter((u) => u.role === 'admin' || u.role === 'superadmin').length;
    const operadores = total - admins;
    return { total, activos, admins, operadores };
  }, [users]);

  // Handlers para Crear
  const handleOpenCreate = () => {
    const defaultRole = roles.length > 0 ? (roles.some((r) => r.name === 'editor') ? 'editor' : roles[0].name) : 'editor';
    setCreateForm({
      username: '',
      email: '',
      name: '',
      password: '',
      confirmPassword: '',
      role: defaultRole,
      active: true,
    });
    setShowCreateModal(true);
  };

  const handleCreateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (createForm.password !== createForm.confirmPassword) {
      setMessage({ type: 'error', text: 'Las contraseñas no coinciden' });
      return;
    }

    try {
      setActionLoading(true);
      const res = await fetch('/api/users', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username: createForm.username,
          email: createForm.email,
          name: createForm.name,
          password: createForm.password,
          role: createForm.role,
          active: createForm.active,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Error al crear usuario');
      }

      setMessage({ type: 'success', text: `Usuario "${data.username}" creado exitosamente` });
      setShowCreateModal(false);
      loadData();
    } catch (err: any) {
      setMessage({ type: 'error', text: err.message });
    } finally {
      setActionLoading(false);
    }
  };

  // Handlers para Editar
  const handleOpenEdit = (user: UserItem) => {
    setSelectedUser(user);
    setEditForm({
      name: user.name,
      email: user.email,
      role: user.role,
      active: user.active,
    });
    setShowEditModal(true);
  };

  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedUser) return;

    try {
      setActionLoading(true);
      const res = await fetch(`/api/users/${selectedUser.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(editForm),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Error al actualizar usuario');
      }

      setMessage({ type: 'success', text: `Usuario "${data.username}" actualizado exitosamente` });
      setShowEditModal(false);
      loadData();
    } catch (err: any) {
      setMessage({ type: 'error', text: err.message });
    } finally {
      setActionLoading(false);
    }
  };

  // Handlers para Reset de Contraseña
  const handleOpenPassword = (user: UserItem) => {
    setSelectedUser(user);
    setPasswordForm({
      newPassword: '',
      confirmPassword: '',
    });
    setShowPasswordModal(true);
  };

  const handlePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedUser) return;
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      setMessage({ type: 'error', text: 'Las nuevas contraseñas no coinciden' });
      return;
    }

    try {
      setActionLoading(true);
      const res = await fetch(`/api/users/${selectedUser.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password: passwordForm.newPassword }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Error al restablecer contraseña');
      }

      setMessage({ type: 'success', text: `Contraseña de "${selectedUser.username}" actualizada correctamente` });
      setShowPasswordModal(false);
    } catch (err: any) {
      setMessage({ type: 'error', text: err.message });
    } finally {
      setActionLoading(false);
    }
  };

  // Handlers para Toggle Activo/Inactivo rápido
  const handleToggleActive = async (user: UserItem) => {
    if (user.id === currentSessionUser?.id) {
      setMessage({ type: 'error', text: 'No puedes desactivar tu propia cuenta' });
      return;
    }

    try {
      const res = await fetch(`/api/users/${user.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ active: !user.active }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Error al cambiar estado');
      }

      setMessage({
        type: 'success',
        text: `Usuario "${user.username}" ${!user.active ? 'activado' : 'desactivado'} con éxito`,
      });
      loadData();
    } catch (err: any) {
      setMessage({ type: 'error', text: err.message });
    }
  };

  // Handlers para Eliminar
  const handleOpenDelete = (user: UserItem) => {
    setSelectedUser(user);
    setShowDeleteModal(true);
  };

  const handleDeleteSubmit = async () => {
    if (!selectedUser) return;

    try {
      setActionLoading(true);
      const res = await fetch(`/api/users/${selectedUser.id}`, {
        method: 'DELETE',
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Error al eliminar usuario');
      }

      setMessage({ type: 'success', text: `Usuario "${selectedUser.username}" eliminado exitosamente` });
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
            <Users className="w-4 h-4" />
            <span>Seguridad & Equipo Institucional</span>
          </div>
          <h1 className="text-2xl font-extrabold text-brand-deep tracking-tight mt-1">
            Gestión de Usuarios del CMS
          </h1>
          <p className="text-sm text-brand-slate mt-1 max-w-2xl">
            Administración de cuentas con acceso al panel cooperativo, asignación de roles operativos y control de credenciales.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <a
            href="/backoffice/roles"
            className="inline-flex items-center gap-1.5 bg-brand-wash hover:bg-brand-pale/50 text-brand-primary border border-brand-border px-3.5 py-2.5 rounded-lg font-bold text-xs transition-colors cursor-pointer"
          >
            <ShieldCheck className="w-4 h-4 text-brand-sky" />
            <span>Gestionar Roles</span>
          </a>

          <button
            onClick={loadData}
            disabled={loading}
            className="p-2.5 rounded-lg border border-brand-border text-brand-slate hover:text-brand-primary hover:bg-brand-wash transition-colors cursor-pointer"
            title="Actualizar lista de usuarios"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>

          <button
            onClick={handleOpenCreate}
            className="inline-flex items-center gap-2 bg-brand-primary hover:bg-brand-deep text-brand-white px-4 py-2.5 rounded-lg font-bold text-xs shadow-xs transition-colors cursor-pointer"
          >
            <UserPlus className="w-4 h-4" />
            <span>Nuevo Usuario</span>
          </button>
        </div>
      </div>

      {/* Tarjetas de Resumen Rápido (Bento KPIs) */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-brand-white p-4 rounded-xl border border-brand-border shadow-2xs">
          <span className="text-[11px] font-bold uppercase tracking-wider text-brand-slate block">
            Total Cuentas
          </span>
          <span className="text-2xl font-black text-brand-deep mt-1 block">
            {stats.total}
          </span>
          <span className="text-[11px] text-brand-slate mt-0.5 block">
            Usuarios registrados
          </span>
        </div>

        <div className="bg-brand-white p-4 rounded-xl border border-brand-border shadow-2xs">
          <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-700 block">
            Activos
          </span>
          <span className="text-2xl font-black text-emerald-700 mt-1 block">
            {stats.activos}
          </span>
          <span className="text-[11px] text-brand-slate mt-0.5 block">
            Con acceso habilitado
          </span>
        </div>

        <div className="bg-brand-white p-4 rounded-xl border border-brand-border shadow-2xs">
          <span className="text-[11px] font-bold uppercase tracking-wider text-brand-primary block">
            Administradores
          </span>
          <span className="text-2xl font-black text-brand-primary mt-1 block">
            {stats.admins}
          </span>
          <span className="text-[11px] text-brand-slate mt-0.5 block">
            SuperAdmin & Admin
          </span>
        </div>

        <div className="bg-brand-white p-4 rounded-xl border border-brand-border shadow-2xs">
          <span className="text-[11px] font-bold uppercase tracking-wider text-brand-sky block">
            Operadores de Campo
          </span>
          <span className="text-2xl font-black text-brand-sky mt-1 block">
            {stats.operadores}
          </span>
          <span className="text-[11px] text-brand-slate mt-0.5 block">
            Granos, Hacienda, etc.
          </span>
        </div>
      </div>

      {/* Barra de Filtros y Búsqueda */}
      <div className="bg-brand-white p-4 rounded-xl border border-brand-border shadow-2xs flex flex-col md:flex-row gap-3 items-center justify-between">
        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 text-brand-slate absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Buscar por nombre, usuario o email..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-3 py-2 text-xs bg-brand-wash/50 border border-brand-border rounded-lg text-brand-ink focus:outline-none focus:ring-2 focus:ring-brand-sky/40 focus:border-brand-sky"
          />
        </div>

        <div className="flex flex-wrap items-center gap-3 w-full md:w-auto justify-end">
          {/* Filtro por Rol */}
          <div className="flex items-center gap-2 text-xs text-brand-slate">
            <span className="font-semibold text-[11px]">Rol:</span>
            <select
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
              className="px-2.5 py-1.5 text-xs bg-brand-wash/50 border border-brand-border rounded-lg text-brand-ink focus:outline-none focus:ring-1 focus:ring-brand-sky"
            >
              <option value="todos">Todos los roles</option>
              {roles.map((r) => (
                <option key={r.name} value={r.name}>
                  {r.label}
                </option>
              ))}
            </select>
          </div>

          {/* Filtro por Estado */}
          <div className="flex items-center gap-2 text-xs text-brand-slate">
            <span className="font-semibold text-[11px]">Estado:</span>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as any)}
              className="px-2.5 py-1.5 text-xs bg-brand-wash/50 border border-brand-border rounded-lg text-brand-ink focus:outline-none focus:ring-1 focus:ring-brand-sky"
            >
              <option value="todos">Todos</option>
              <option value="activos">Solo activos</option>
              <option value="inactivos">Solo inactivos</option>
            </select>
          </div>
        </div>
      </div>

      {/* Tabla de Usuarios */}
      <div className="bg-brand-white rounded-xl border border-brand-border shadow-2xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-brand-wash/70 border-b border-brand-border text-brand-slate font-bold uppercase tracking-wider text-[10px]">
              <tr>
                <th className="py-3 px-4">Usuario & Colaborador</th>
                <th className="py-3 px-4">Correo Electrónico</th>
                <th className="py-3 px-4">Rol Asignado</th>
                <th className="py-3 px-4">Estado</th>
                <th className="py-3 px-4">Último Acceso</th>
                <th className="py-3 px-4 text-right">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-brand-border">
              {loading ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-brand-slate">
                    <RefreshCw className="w-6 h-6 animate-spin mx-auto mb-2 text-brand-sky" />
                    <span>Cargando usuarios...</span>
                  </td>
                </tr>
              ) : filteredUsers.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-brand-slate">
                    <Users className="w-8 h-8 mx-auto mb-2 text-brand-slate/40" />
                    <p className="font-bold text-sm">No se encontraron usuarios</p>
                    <p className="text-xs text-brand-slate/80 mt-1">
                      Ajuste los filtros de búsqueda o registre un nuevo usuario.
                    </p>
                  </td>
                </tr>
              ) : (
                filteredUsers.map((u) => {
                  const roleObj = rolesMap.get(u.role);
                  const isSuper = u.role === 'superadmin';
                  const isAdmin = u.role === 'admin';
                  const isCurrent = u.id === currentSessionUser?.id;

                  return (
                    <tr
                      key={u.id}
                      className="hover:bg-brand-wash/30 transition-colors"
                    >
                      {/* Avatar & Nombre */}
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-3">
                          <div
                            className={`w-9 h-9 rounded-full flex items-center justify-center font-bold text-xs uppercase border ${
                              isSuper
                                ? 'bg-amber-100 text-amber-800 border-amber-300'
                                : isAdmin
                                ? 'bg-emerald-100 text-emerald-800 border-emerald-300'
                                : 'bg-brand-wash text-brand-primary border-brand-border'
                            }`}
                          >
                            {u.name.substring(0, 2)}
                          </div>
                          <div>
                            <div className="font-extrabold text-brand-ink flex items-center gap-1.5">
                              <span>{u.name}</span>
                              {isCurrent && (
                                <span className="bg-brand-pale/50 text-brand-primary text-[9px] font-bold px-1.5 py-0.5 rounded border border-brand-border">
                                  Tú
                                </span>
                              )}
                            </div>
                            <span className="text-[11px] text-brand-slate font-mono block">
                              @{u.username}
                            </span>
                          </div>
                        </div>
                      </td>

                      {/* Email */}
                      <td className="py-3 px-4 font-mono text-[11px] text-brand-slate">
                        <div className="flex items-center gap-1.5">
                          <Mail className="w-3.5 h-3.5 text-brand-slate/70" />
                          <span>{u.email}</span>
                        </div>
                      </td>

                      {/* Rol */}
                      <td className="py-3 px-4">
                        <span
                          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-bold border ${
                            isSuper
                              ? 'bg-amber-50 text-amber-900 border-amber-300'
                              : isAdmin
                              ? 'bg-emerald-50 text-emerald-900 border-emerald-300'
                              : 'bg-brand-wash text-brand-deep border-brand-border'
                          }`}
                        >
                          {isSuper ? (
                            <Shield className="w-3.5 h-3.5 text-amber-600" />
                          ) : (
                            <ShieldCheck className="w-3.5 h-3.5 text-brand-sky" />
                          )}
                          <span>{roleObj ? roleObj.label : u.role}</span>
                        </span>
                      </td>

                      {/* Estado */}
                      <td className="py-3 px-4">
                        <button
                          type="button"
                          onClick={() => handleToggleActive(u)}
                          disabled={isCurrent}
                          title={
                            isCurrent
                              ? 'No puedes cambiar tu propio estado'
                              : u.active
                              ? 'Click para desactivar'
                              : 'Click para activar'
                          }
                          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold transition-all ${
                            isCurrent ? 'cursor-default opacity-80' : 'cursor-pointer hover:scale-105'
                          } ${
                            u.active
                              ? 'bg-emerald-100 text-emerald-800'
                              : 'bg-slate-100 text-slate-600'
                          }`}
                        >
                          <span
                            className={`w-1.5 h-1.5 rounded-full ${
                              u.active ? 'bg-emerald-600' : 'bg-slate-400'
                            }`}
                          ></span>
                          <span>{u.active ? 'Activo' : 'Inactivo'}</span>
                        </button>
                      </td>

                      {/* Último Acceso */}
                      <td className="py-3 px-4 text-brand-slate text-[11px]">
                        {u.lastLoginAt ? (
                          new Date(u.lastLoginAt).toLocaleString('es-AR', {
                            dateStyle: 'short',
                            timeStyle: 'short',
                          })
                        ) : (
                          <span className="text-slate-400 italic">Nunca</span>
                        )}
                      </td>

                      {/* Acciones */}
                      <td className="py-3 px-4 text-right">
                        <div className="inline-flex items-center gap-1">
                          <button
                            onClick={() => handleOpenEdit(u)}
                            className="p-1.5 rounded-lg text-brand-slate hover:text-brand-primary hover:bg-brand-wash transition-colors cursor-pointer"
                            title="Editar usuario"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </button>

                          <button
                            onClick={() => handleOpenPassword(u)}
                            className="p-1.5 rounded-lg text-brand-slate hover:text-amber-600 hover:bg-amber-50 transition-colors cursor-pointer"
                            title="Restablecer contraseña"
                          >
                            <KeyRound className="w-3.5 h-3.5" />
                          </button>

                          <button
                            onClick={() => handleOpenDelete(u)}
                            disabled={isCurrent || (isSuper && !isCurrentSuperAdmin)}
                            className={`p-1.5 rounded-lg transition-colors ${
                              isCurrent || (isSuper && !isCurrentSuperAdmin)
                                ? 'text-slate-300 cursor-not-allowed'
                                : 'text-brand-slate hover:text-rose-600 hover:bg-rose-50 cursor-pointer'
                            }`}
                            title={
                              isCurrent
                                ? 'No puedes eliminarte a ti mismo'
                                : 'Eliminar usuario'
                            }
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal: Crear Usuario */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-brand-deep/60 backdrop-blur-xs">
          <div className="bg-brand-white rounded-xl border border-brand-border shadow-2xl max-w-lg w-full overflow-hidden animate-in fade-in zoom-in-95 duration-150">
            <div className="bg-brand-deep text-brand-white px-6 py-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <UserPlus className="w-5 h-5 text-brand-sky" />
                <h3 className="font-extrabold text-sm">Registrar Nuevo Usuario</h3>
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
                <label className="block font-bold text-brand-ink mb-1">Nombre Completo *</label>
                <input
                  type="text"
                  required
                  placeholder="Ej: Ing. Agr. Martín Gómez"
                  value={createForm.name}
                  onChange={(e) => setCreateForm({ ...createForm, name: e.target.value })}
                  className="w-full px-3 py-2 bg-brand-wash/50 border border-brand-border rounded-lg text-brand-ink focus:outline-none focus:ring-2 focus:ring-brand-sky/40 focus:border-brand-sky"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-bold text-brand-ink mb-1">Nombre de Usuario *</label>
                  <input
                    type="text"
                    required
                    placeholder="Ej: martin.gomez"
                    value={createForm.username}
                    onChange={(e) => setCreateForm({ ...createForm, username: e.target.value })}
                    className="w-full px-3 py-2 bg-brand-wash/50 border border-brand-border rounded-lg text-brand-ink font-mono focus:outline-none focus:ring-2 focus:ring-brand-sky/40 focus:border-brand-sky"
                  />
                  <span className="text-[10px] text-brand-slate mt-0.5 block">Letras, números y puntos</span>
                </div>

                <div>
                  <label className="block font-bold text-brand-ink mb-1">Correo Electrónico *</label>
                  <input
                    type="email"
                    required
                    placeholder="mgomez@cooperativacarhue.com.ar"
                    value={createForm.email}
                    onChange={(e) => setCreateForm({ ...createForm, email: e.target.value })}
                    className="w-full px-3 py-2 bg-brand-wash/50 border border-brand-border rounded-lg text-brand-ink font-mono focus:outline-none focus:ring-2 focus:ring-brand-sky/40 focus:border-brand-sky"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-brand-ink mb-1">Rol Asignado *</label>
                <select
                  value={createForm.role}
                  onChange={(e) => setCreateForm({ ...createForm, role: e.target.value })}
                  className="w-full px-3 py-2 bg-brand-wash/50 border border-brand-border rounded-lg text-brand-ink focus:outline-none focus:ring-2 focus:ring-brand-sky/40 focus:border-brand-sky font-semibold"
                >
                  {roles.map((r) => {
                    // Si no es superadmin, no puede asignar superadmin
                    if (r.name === 'superadmin' && !isCurrentSuperAdmin) return null;
                    return (
                      <option key={r.name} value={r.name}>
                        {r.label} ({r.name})
                      </option>
                    );
                  })}
                </select>
                <span className="text-[10px] text-brand-slate mt-1 block">
                  {rolesMap.get(createForm.role)?.description || 'Define los accesos autorizados del usuario.'}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-bold text-brand-ink mb-1">Contraseña Inicial *</label>
                  <input
                    type="password"
                    required
                    minLength={6}
                    placeholder="Mínimo 6 caracteres"
                    value={createForm.password}
                    onChange={(e) => setCreateForm({ ...createForm, password: e.target.value })}
                    className="w-full px-3 py-2 bg-brand-wash/50 border border-brand-border rounded-lg text-brand-ink focus:outline-none focus:ring-2 focus:ring-brand-sky/40 focus:border-brand-sky"
                  />
                </div>

                <div>
                  <label className="block font-bold text-brand-ink mb-1">Confirmar Contraseña *</label>
                  <input
                    type="password"
                    required
                    minLength={6}
                    placeholder="Repita la contraseña"
                    value={createForm.confirmPassword}
                    onChange={(e) => setCreateForm({ ...createForm, confirmPassword: e.target.value })}
                    className="w-full px-3 py-2 bg-brand-wash/50 border border-brand-border rounded-lg text-brand-ink focus:outline-none focus:ring-2 focus:ring-brand-sky/40 focus:border-brand-sky"
                  />
                </div>
              </div>

              <div className="flex items-center gap-2 pt-2">
                <input
                  type="checkbox"
                  id="create_active"
                  checked={createForm.active}
                  onChange={(e) => setCreateForm({ ...createForm, active: e.target.checked })}
                  className="rounded text-brand-primary focus:ring-brand-sky cursor-pointer"
                />
                <label htmlFor="create_active" className="font-semibold text-brand-ink cursor-pointer">
                  Activar cuenta inmediatamente para inicio de sesión
                </label>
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
                  {actionLoading ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <UserPlus className="w-3.5 h-3.5" />}
                  <span>Crear Usuario</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Editar Usuario */}
      {showEditModal && selectedUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-brand-deep/60 backdrop-blur-xs">
          <div className="bg-brand-white rounded-xl border border-brand-border shadow-2xl max-w-lg w-full overflow-hidden animate-in fade-in zoom-in-95 duration-150">
            <div className="bg-brand-deep text-brand-white px-6 py-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Pencil className="w-5 h-5 text-brand-sky" />
                <h3 className="font-extrabold text-sm">Editar Usuario: @{selectedUser.username}</h3>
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
                <label className="block font-bold text-brand-ink mb-1">Nombre Completo *</label>
                <input
                  type="text"
                  required
                  value={editForm.name}
                  onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                  className="w-full px-3 py-2 bg-brand-wash/50 border border-brand-border rounded-lg text-brand-ink focus:outline-none focus:ring-2 focus:ring-brand-sky/40 focus:border-brand-sky"
                />
              </div>

              <div>
                <label className="block font-bold text-brand-ink mb-1">Correo Electrónico *</label>
                <input
                  type="email"
                  required
                  value={editForm.email}
                  onChange={(e) => setEditForm({ ...editForm, email: e.target.value })}
                  className="w-full px-3 py-2 bg-brand-wash/50 border border-brand-border rounded-lg text-brand-ink font-mono focus:outline-none focus:ring-2 focus:ring-brand-sky/40 focus:border-brand-sky"
                />
              </div>

              <div>
                <label className="block font-bold text-brand-ink mb-1">Rol Asignado *</label>
                <select
                  value={editForm.role}
                  onChange={(e) => setEditForm({ ...editForm, role: e.target.value })}
                  className="w-full px-3 py-2 bg-brand-wash/50 border border-brand-border rounded-lg text-brand-ink focus:outline-none focus:ring-2 focus:ring-brand-sky/40 focus:border-brand-sky font-semibold"
                >
                  {roles.map((r) => {
                    // Si no es superadmin, no puede promover a superadmin
                    if (r.name === 'superadmin' && !isCurrentSuperAdmin && selectedUser.role !== 'superadmin') {
                      return null;
                    }
                    return (
                      <option key={r.name} value={r.name}>
                        {r.label} ({r.name})
                      </option>
                    );
                  })}
                </select>
                <span className="text-[10px] text-brand-slate mt-1 block">
                  {rolesMap.get(editForm.role)?.description}
                </span>
              </div>

              <div className="flex items-center gap-2 pt-2">
                <input
                  type="checkbox"
                  id="edit_active"
                  disabled={selectedUser.id === currentSessionUser?.id}
                  checked={editForm.active}
                  onChange={(e) => setEditForm({ ...editForm, active: e.target.checked })}
                  className="rounded text-brand-primary focus:ring-brand-sky cursor-pointer disabled:opacity-50"
                />
                <label htmlFor="edit_active" className="font-semibold text-brand-ink cursor-pointer">
                  Cuenta activa con permisos de acceso al CMS
                </label>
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

      {/* Modal: Restablecer Contraseña */}
      {showPasswordModal && selectedUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-brand-deep/60 backdrop-blur-xs">
          <div className="bg-brand-white rounded-xl border border-brand-border shadow-2xl max-w-md w-full overflow-hidden animate-in fade-in zoom-in-95 duration-150">
            <div className="bg-amber-600 text-brand-white px-6 py-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <KeyRound className="w-5 h-5 text-amber-200" />
                <h3 className="font-extrabold text-sm">Cambiar Contraseña: @{selectedUser.username}</h3>
              </div>
              <button
                onClick={() => setShowPasswordModal(false)}
                className="text-amber-100 hover:text-white p-1 rounded-lg cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handlePasswordSubmit} className="p-6 space-y-4 text-xs">
              <p className="text-brand-slate">
                Ingrese la nueva clave de acceso para <strong>{selectedUser.name}</strong>. El cambio tendrá efecto inmediato.
              </p>

              <div>
                <label className="block font-bold text-brand-ink mb-1">Nueva Contraseña *</label>
                <input
                  type="password"
                  required
                  minLength={6}
                  placeholder="Mínimo 6 caracteres"
                  value={passwordForm.newPassword}
                  onChange={(e) => setPasswordForm({ ...passwordForm, newPassword: e.target.value })}
                  className="w-full px-3 py-2 bg-brand-wash/50 border border-brand-border rounded-lg text-brand-ink focus:outline-none focus:ring-2 focus:ring-amber-500/40 focus:border-amber-500"
                />
              </div>

              <div>
                <label className="block font-bold text-brand-ink mb-1">Confirmar Nueva Contraseña *</label>
                <input
                  type="password"
                  required
                  minLength={6}
                  placeholder="Repita la nueva contraseña"
                  value={passwordForm.confirmPassword}
                  onChange={(e) => setPasswordForm({ ...passwordForm, confirmPassword: e.target.value })}
                  className="w-full px-3 py-2 bg-brand-wash/50 border border-brand-border rounded-lg text-brand-ink focus:outline-none focus:ring-2 focus:ring-amber-500/40 focus:border-amber-500"
                />
              </div>

              <div className="pt-4 flex items-center justify-end gap-3 border-t border-brand-border">
                <button
                  type="button"
                  onClick={() => setShowPasswordModal(false)}
                  className="px-4 py-2 border border-brand-border rounded-lg font-bold text-brand-slate hover:bg-brand-wash cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={actionLoading}
                  className="px-4 py-2 bg-amber-600 hover:bg-amber-700 text-white rounded-lg font-bold shadow-xs cursor-pointer flex items-center gap-1.5"
                >
                  {actionLoading ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Lock className="w-3.5 h-3.5" />}
                  <span>Actualizar Contraseña</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Confirmar Eliminación */}
      {showDeleteModal && selectedUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-brand-deep/60 backdrop-blur-xs">
          <div className="bg-brand-white rounded-xl border border-brand-border shadow-2xl max-w-md w-full overflow-hidden animate-in fade-in zoom-in-95 duration-150">
            <div className="bg-rose-600 text-brand-white px-6 py-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <AlertCircle className="w-5 h-5 text-rose-200" />
                <h3 className="font-extrabold text-sm">Confirmar Eliminación</h3>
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
                ¿Está seguro de que desea eliminar permanentemente al usuario{' '}
                <strong className="text-rose-600 font-bold">{selectedUser.name}</strong> (@{selectedUser.username})?
              </p>
              <div className="p-3 bg-rose-50 border border-rose-200 rounded-lg text-rose-800 text-[11px] leading-snug">
                Esta acción revocará de inmediato todos los accesos al CMS y no se puede deshacer.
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
                  <span>Eliminar Usuario</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
