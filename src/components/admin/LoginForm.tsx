import React, { useState } from 'react';
import { AlertCircle, ArrowRight, Eye, EyeOff, Lock, User, ShieldCheck } from 'lucide-react';

export default function LoginForm() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password }),
      });

      const data = await res.json().catch(() => null);

      if (!res.ok) {
        throw new Error(data?.error || 'No se pudo iniciar sesión. Intentá nuevamente.');
      }

      // Redirect to dashboard
      window.location.href = '/backoffice';
    } catch (err: any) {
      setError(err.message || 'Error de conexión con el servidor');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full max-w-md bg-brand-white p-8 sm:p-10 rounded-2xl border border-brand-border shadow-2xl relative overflow-hidden">
      
      {/* Acento superior de marca */}
      <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-brand-primary via-brand-sky to-brand-primary" />

      <div className="text-center mb-8">
        <a href="/" className="inline-block group mb-3">
          <img
            src="/assets/brand/logo-coop-color.png"
            alt="Cooperativa de Carhué"
            className="h-16 w-auto mx-auto object-contain transition-transform group-hover:scale-105"
          />
        </a>
        <h1 className="text-xl sm:text-2xl font-black text-brand-deep tracking-tight">
          Gestión Agropecuaria
        </h1>
        <p className="text-xs text-brand-slate font-medium mt-1">
          Cooperativa Agrícola Ganadera Ltda. de Adolfo Alsina
        </p>
      </div>

      {error && (
        <div
          className="mb-6 p-3.5 bg-rose-50 border border-rose-200 text-rose-800 text-xs rounded-xl font-semibold flex items-center gap-2.5 animate-in fade-in duration-150"
          role="alert"
        >
          <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-brand-deep mb-1.5">
            Usuario o Email
          </label>
          <div className="relative">
            <User className="w-4 h-4 text-brand-slate absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              required
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full pl-10 pr-3.5 py-2.5 bg-slate-50 border border-brand-border rounded-xl text-sm text-brand-ink focus:outline-none focus:ring-2 focus:ring-brand-sky focus:bg-white transition-all font-medium"
              placeholder="admin"
              autoComplete="username"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-brand-deep mb-1.5">
            Contraseña
          </label>
          <div className="relative">
            <Lock className="w-4 h-4 text-brand-slate absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type={showPassword ? 'text' : 'password'}
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full pl-10 pr-10 py-2.5 bg-slate-50 border border-brand-border rounded-xl text-sm text-brand-ink focus:outline-none focus:ring-2 focus:ring-brand-sky focus:bg-white transition-all font-medium"
              placeholder="••••••••"
              autoComplete="current-password"
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-brand-slate hover:text-brand-deep p-1 cursor-pointer"
              title={showPassword ? 'Ocultar contraseña' : 'Ver contraseña'}
            >
              {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-brand-primary hover:bg-brand-deep text-brand-white font-extrabold text-xs uppercase tracking-wider py-3 rounded-xl transition-all shadow-md hover:shadow-lg disabled:opacity-50 flex items-center justify-center gap-2 cursor-pointer mt-2 active:scale-98"
        >
          {loading ? (
            <span>Verificando credenciales...</span>
          ) : (
            <span className="inline-flex items-center gap-2">
              <span>Ingresar al Sistema</span>
              <ArrowRight className="w-4 h-4 text-brand-sky" />
            </span>
          )}
        </button>
      </form>

      <div className="mt-8 pt-6 border-t border-brand-border flex items-center justify-between text-xs text-brand-slate">
        <a
          href="/"
          className="text-brand-slate hover:text-brand-primary font-semibold transition-colors inline-flex items-center gap-1"
        >
          <span>← Volver al portal</span>
        </a>

        <span className="inline-flex items-center gap-1 text-[11px] text-emerald-700 font-bold">
          <ShieldCheck className="w-3.5 h-3.5" />
          <span>Acceso Seguro</span>
        </span>
      </div>
    </div>
  );
}
