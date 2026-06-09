import React, { useState } from 'react';
import { supabase } from '../supabase';

type Mode = 'login' | 'register' | 'forgot';

interface AuthScreenProps {
  onAuthSuccess: () => void;
}

export default function AuthScreen({ onAuthSuccess }: AuthScreenProps) {
  const [mode, setMode] = useState<Mode>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const resetForm = () => { setEmail(''); setPassword(''); setName(''); setError(null); setSuccessMsg(null); };
  const switchMode = (m: Mode) => { resetForm(); setMode(m); };

  const handleLogin = async () => {
    if (!email || !password) { setError('Completa todos los campos.'); return; }
    setLoading(true); setError(null);
    const { error: err } = await supabase.auth.signInWithPassword({ email, password });
    setLoading(false);
    if (err) setError(err.message.includes('Invalid login credentials') ? 'Correo o contraseña incorrectos.' : err.message);
    else onAuthSuccess();
  };

  const handleRegister = async () => {
    if (!email || !password || !name) { setError('Completa todos los campos.'); return; }
    if (password.length < 6) { setError('La contraseña debe tener al menos 6 caracteres.'); return; }
    setLoading(true); setError(null);
    const { data, error: err } = await supabase.auth.signUp({ email, password });
    if (err) { setLoading(false); setError(err.message); return; }
    if (data.user) await supabase.from('profiles').update({ name }).eq('id', data.user.id);
    setLoading(false);
    if (data.session) onAuthSuccess();
    else { setSuccessMsg('✉️ Revisa tu correo para confirmar tu cuenta y luego inicia sesión.'); switchMode('login'); }
  };

  const handleForgotPassword = async () => {
    if (!email) { setError('Ingresa tu correo.'); return; }
    setLoading(true); setError(null);
    const { error: err } = await supabase.auth.resetPasswordForEmail(email, { redirectTo: window.location.origin });
    setLoading(false);
    if (err) setError(err.message);
    else setSuccessMsg('📬 Te enviamos un enlace para restablecer tu contraseña.');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (mode === 'login') handleLogin();
    else if (mode === 'register') handleRegister();
    else handleForgotPassword();
  };

  const inp = "w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-neutral-700 bg-slate-50 dark:bg-neutral-900 text-sm text-slate-800 dark:text-neutral-100 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-400 transition";
  const lbl = "block text-[11px] font-bold text-slate-500 dark:text-neutral-400 uppercase tracking-wider mb-1";

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-neutral-900 flex items-center justify-center p-4">
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <span className="text-5xl block mb-3">🎓</span>
          <h1 className="text-2xl font-black uppercase tracking-wider text-slate-800 dark:text-neutral-100">Al Corriente</h1>
          <p className="text-xs text-emerald-500 font-bold uppercase tracking-widest mt-1 font-mono">Vida Organizada</p>
        </div>

        <div className="bg-white dark:bg-neutral-950 rounded-2xl shadow-sm border border-slate-100 dark:border-neutral-800 p-6">
          <h2 className="text-base font-extrabold text-slate-800 dark:text-neutral-100 mb-5">
            {mode === 'login' ? 'Iniciar sesión' : mode === 'register' ? 'Crear cuenta' : 'Recuperar contraseña'}
          </h2>

          {error && <div className="mb-4 p-3 bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-800 rounded-xl text-xs text-red-600 dark:text-red-400 font-semibold">{error}</div>}
          {successMsg && <div className="mb-4 p-3 bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800 rounded-xl text-xs text-emerald-600 dark:text-emerald-400 font-semibold">{successMsg}</div>}

          <form onSubmit={handleSubmit} className="space-y-3">
            {mode === 'register' && (
              <div>
                <label className={lbl}>Nombre</label>
                <input type="text" value={name} onChange={e => setName(e.target.value)} placeholder="Tu nombre" className={inp} />
              </div>
            )}
            <div>
              <label className={lbl}>Correo electrónico</label>
              <input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="correo@ejemplo.com" className={inp} />
            </div>
            {mode !== 'forgot' && (
              <div>
                <label className={lbl}>Contraseña</label>
                <input type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder={mode === 'register' ? 'Mínimo 6 caracteres' : '••••••••'} className={inp} />
              </div>
            )}
            <button type="submit" disabled={loading} className="w-full mt-1 py-2.5 rounded-xl bg-blue-500 hover:bg-blue-600 disabled:opacity-60 disabled:cursor-not-allowed text-white text-sm font-extrabold transition-all shadow-sm">
              {loading ? 'Cargando...' : mode === 'login' ? 'Entrar' : mode === 'register' ? 'Crear cuenta' : 'Enviar enlace'}
            </button>
          </form>

          <div className="mt-5 space-y-2 text-center">
            {mode === 'login' && (
              <>
                <button onClick={() => switchMode('forgot')} className="block w-full text-xs text-slate-400 hover:text-blue-500 font-semibold transition">¿Olvidaste tu contraseña?</button>
                <button onClick={() => switchMode('register')} className="block w-full text-xs text-blue-500 hover:text-blue-600 font-bold transition">¿No tienes cuenta? Regístrate gratis</button>
              </>
            )}
            {mode === 'register' && <button onClick={() => switchMode('login')} className="text-xs text-slate-400 hover:text-blue-500 font-semibold transition">¿Ya tienes cuenta? Inicia sesión</button>}
            {mode === 'forgot' && <button onClick={() => switchMode('login')} className="text-xs text-slate-400 hover:text-blue-500 font-semibold transition">← Volver al inicio de sesión</button>}
          </div>
        </div>
        <p className="text-center text-[10px] text-slate-400 dark:text-neutral-600 mt-6">© 2026 Al Corriente Hub · Todos los derechos reservados</p>
      </div>
    </div>
  );
}
