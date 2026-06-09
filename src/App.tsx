import React, { useState, useEffect } from 'react';
import { Home, DollarSign, Flame, GraduationCap, Settings as SettingsIcon, Sparkles } from 'lucide-react';
import { Session } from '@supabase/supabase-js';
import { FinancialMovement, FinancialGoal, Habit, Task, UserProfile, Achievement } from './types';
import { initialProfile, initialMovements, initialGoals, initialHabits, initialTasks } from './initialData';
import { initialAchievements } from './initialAchievements';
import { supabase } from './supabase';
import AuthScreen from './components/AuthScreen';
import Dashboard from './components/Dashboard';
import Finances from './components/Finances';
import Habits from './components/Habits';
import Tasks from './components/Tasks';
import Settings from './components/Settings';

type Tab = 'dashboard' | 'finances' | 'habits' | 'tasks' | 'settings';

const NAV_TABS = [
  { id: 'dashboard', sidebar: 'Dashboard',         mobile: 'Inicio',   icon: Home },
  { id: 'finances',  sidebar: 'Finanzas',          mobile: 'Gastos',   icon: DollarSign },
  { id: 'habits',    sidebar: 'Hábitos y Rachas',  mobile: 'Hábitos',  icon: Flame },
  { id: 'tasks',     sidebar: 'Académico escolar', mobile: 'Estudio',  icon: GraduationCap },
  { id: 'settings',  sidebar: 'Configuración',     mobile: 'Ajustes',  icon: SettingsIcon },
] as const;

// Lee del localStorage con prefijo de usuario
function lsGet<T>(uid: string, key: string, fallback: T): T {
  try {
    const v = localStorage.getItem(`ac_${uid}_${key}`);
    return v ? JSON.parse(v) : fallback;
  } catch { return fallback; }
}
function lsSet(uid: string, key: string, val: unknown) {
  localStorage.setItem(`ac_${uid}_${key}`, JSON.stringify(val));
}

export default function App() {
  const [session, setSession] = useState<Session | null>(null);
  const [authLoading, setAuthLoading] = useState(true);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setAuthLoading(false);
    });
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_e, s) => setSession(s));
    return () => subscription.unsubscribe();
  }, []);

  const [activeTab, setActiveTab] = useState<Tab>('dashboard');
  const [profile, setProfile]           = useState<UserProfile>(initialProfile);
  const [movements, setMovements]       = useState<FinancialMovement[]>([]);
  const [goals, setGoals]               = useState<FinancialGoal[]>([]);
  const [habits, setHabits]             = useState<Habit[]>([]);
  const [tasks, setTasks]               = useState<Task[]>([]);
  const [achievements, setAchievements] = useState<Achievement[]>(initialAchievements);
  const [theme, setTheme]               = useState<'light' | 'dark'>('light');
  const [levelUpToast, setLevelUpToast] = useState<{ show: boolean; level: number } | null>(null);

  // Cargar datos del usuario al iniciar sesión
  useEffect(() => {
    if (!session?.user?.id) return;
    const uid = session.user.id;
    setProfile(lsGet(uid, 'profile', initialProfile));
    setMovements(lsGet(uid, 'movements', initialMovements));
    setGoals(lsGet(uid, 'goals', initialGoals));
    setHabits(lsGet(uid, 'habits', initialHabits));
    setTasks(lsGet(uid, 'tasks', initialTasks));
    setAchievements(lsGet(uid, 'achievements', initialAchievements));
    const t = lsGet<'light'|'dark'>(uid, 'theme', 'light');
    setTheme(t);
  }, [session?.user?.id]);

  // Guardar datos siempre que cambien (solo si hay sesión)
  useEffect(() => { if (session?.user?.id) lsSet(session.user.id, 'profile', profile); }, [profile]);
  useEffect(() => { if (session?.user?.id) lsSet(session.user.id, 'movements', movements); }, [movements]);
  useEffect(() => { if (session?.user?.id) lsSet(session.user.id, 'goals', goals); }, [goals]);
  useEffect(() => { if (session?.user?.id) lsSet(session.user.id, 'habits', habits); }, [habits]);
  useEffect(() => { if (session?.user?.id) lsSet(session.user.id, 'tasks', tasks); }, [tasks]);
  useEffect(() => { if (session?.user?.id) lsSet(session.user.id, 'achievements', achievements); }, [achievements]);
  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    if (session?.user?.id) lsSet(session.user.id, 'theme', theme);
  }, [theme]);

  const handleAddPoints = (pts: number) => {
    setProfile(prev => {
      const newPoints = Math.max(0, prev.points + pts);
      const threshold = prev.level * 150;
      if (newPoints >= threshold) {
        const nextLevel = prev.level + 1;
        setLevelUpToast({ show: true, level: nextLevel });
        return { ...prev, points: newPoints - threshold, level: nextLevel };
      }
      return { ...prev, points: newPoints };
    });
  };

  useEffect(() => {
    setAchievements(prev => prev.map(ach => {
      if (ach.unlocked) return ach;
      let unlock = false;
      const totalC = habits.reduce((s, h) => s + h.completions.length, 0);
      if (ach.id === 'ach-4' && totalC >= 1) unlock = true;
      if (ach.id === 'ach-5' && totalC >= 15) unlock = true;
      if (ach.id === 'ach-7' && (profile.points >= 250 || profile.level >= 3)) unlock = true;
      if (unlock) {
        handleAddPoints(ach.points);
        return { ...ach, unlocked: true, unlockedAt: new Date().toISOString().split('T')[0] };
      }
      return ach;
    }));
  }, [movements, goals, habits, tasks, profile.points]);

  const handleAddMovement    = (m: Omit<FinancialMovement,'id'>) => setMovements(p => [{ ...m, id: `mov-${Date.now()}` }, ...p]);
  const handleEditMovement   = (id: string, u: Partial<FinancialMovement>) => setMovements(p => p.map(m => m.id === id ? { ...m, ...u } : m));
  const handleDeleteMovement = (id: string) => setMovements(p => p.filter(m => m.id !== id));

  const handleAddGoal    = (g: Omit<FinancialGoal,'id'>) => setGoals(p => [{ ...g, id: `goal-${Date.now()}` }, ...p]);
  const handleEditGoal   = (id: string, u: Partial<FinancialGoal>) => setGoals(p => p.map(g => g.id === id ? { ...g, ...u } : g));
  const handleDeleteGoal = (id: string) => setGoals(p => p.filter(g => g.id !== id));

  const handleAddHabit = (h: Omit<Habit,'id'|'streak'|'completions'|'createdAt'>) =>
    setHabits(p => [{ ...h, id: `hab-${Date.now()}`, streak: 0, completions: [], createdAt: new Date().toISOString().split('T')[0] }, ...p]);
  const handleEditHabit   = (id: string, u: Partial<Habit>) => setHabits(p => p.map(h => h.id === id ? { ...h, ...u } : h));
  const handleDeleteHabit = (id: string) => setHabits(p => p.filter(h => h.id !== id));
  const handleCompleteHabit = (id: string, dateStr: string) => {
    setHabits(p => p.map(h => {
      if (h.id !== id) return h;
      const done = h.completions.includes(dateStr);
      handleAddPoints(done ? -10 : 10);
      return { ...h, completions: done ? h.completions.filter(c => c !== dateStr) : [...h.completions, dateStr], streak: Math.max(0, h.streak + (done ? -1 : 1)) };
    }));
  };

  const handleAddTask    = (t: Omit<Task,'id'>) => setTasks(p => [{ ...t, id: `task-${Date.now()}` }, ...p]);
  const handleEditTask   = (id: string, u: Partial<Task>) => setTasks(p => p.map(t => t.id === id ? { ...t, ...u } : t));
  const handleDeleteTask = (id: string) => setTasks(p => p.filter(t => t.id !== id));

  const handleUpdateProfile = (p: Partial<UserProfile>) => setProfile(prev => ({ ...prev, ...p }));
  const handleThemeToggle = () => setTheme(p => p === 'light' ? 'dark' : 'light');
  const handleResetData = () => {
    if (!window.confirm('¿Seguro que deseas vaciar tu base de datos?')) return;
    setMovements([]); setGoals([]); setHabits([]); setTasks([]);
    setProfile({ name: 'Estudiante Al Corriente', avatar: '🦊', points: 0, level: 1, notificationsEnabled: true });
    setAchievements(p => p.map(a => ({ ...a, unlocked: false })));
    setActiveTab('dashboard');
  };
  const handleReloadMockData = () => {
    setMovements(initialMovements); setGoals(initialGoals);
    setHabits(initialHabits); setTasks(initialTasks);
    setProfile(initialProfile); setAchievements(initialAchievements);
    setActiveTab('dashboard');
  };
  const handleLogout = async () => {
    await supabase.auth.signOut();
    // Limpiar estado en memoria (los datos siguen guardados en localStorage para cuando vuelva)
    setSession(null);
    setMovements([]); setGoals([]); setHabits([]); setTasks([]);
    setProfile(initialProfile); setAchievements(initialAchievements);
    setActiveTab('dashboard');
  };

  if (authLoading) return (
    <div className="min-h-screen bg-slate-50 dark:bg-neutral-900 flex items-center justify-center">
      <div className="text-center space-y-3">
        <span className="text-4xl block">🎓</span>
        <p className="text-sm text-slate-400 font-semibold">Cargando Al Corriente...</p>
      </div>
    </div>
  );

  if (!session) return <AuthScreen onAuthSuccess={() => supabase.auth.getSession().then(({ data }) => setSession(data.session))} />;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 dark:bg-neutral-900 dark:text-neutral-100 font-sans transition-colors duration-300 flex flex-col md:flex-row">

      <aside className="hidden md:flex flex-col w-64 bg-white dark:bg-neutral-950 border-r border-slate-150 dark:border-neutral-800 h-screen sticky top-0 justify-between p-5 z-20">
        <div className="space-y-6">
          <div className="flex items-center gap-2.5 pb-2 border-b border-slate-100 dark:border-neutral-800">
            <span className="text-2xl">🎓</span>
            <div>
              <span className="text-base font-black tracking-wider text-slate-800 dark:text-neutral-200 block uppercase">Al Corriente</span>
              <span className="text-[9px] text-emerald-500 font-black uppercase tracking-widest block font-mono">Vida Organizada</span>
            </div>
          </div>
          <div className="bg-slate-50 dark:bg-neutral-900/40 p-3 rounded-2xl flex items-center gap-3 border border-slate-100 dark:border-neutral-750/30">
            <div className="text-3xl p-1 bg-white dark:bg-neutral-850 rounded-xl shadow-xs shrink-0 select-none">{profile.avatar}</div>
            <div className="min-w-0 flex-1">
              <span className="text-xs font-black block truncate text-slate-800 dark:text-neutral-200">{profile.name}</span>
              <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Lvl {profile.level} • {profile.points} pts</span>
            </div>
          </div>
          <nav className="space-y-1.5 pt-2">
            {NAV_TABS.map(tab => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button key={tab.id} onClick={() => setActiveTab(tab.id as Tab)}
                  className={`cursor-pointer w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all text-left ${isActive ? 'bg-blue-500 text-white shadow-sm ring-1 ring-blue-400 font-extrabold' : 'text-slate-500 hover:text-slate-700 dark:text-neutral-400 dark:hover:text-neutral-200 hover:bg-slate-50 dark:hover:bg-neutral-900'}`}>
                  <Icon className="h-4 w-4 shrink-0" /><span>{tab.sidebar}</span>
                </button>
              );
            })}
          </nav>
        </div>
        <div className="pt-4 border-t border-slate-100 dark:border-neutral-850 space-y-2">
          <button onClick={handleLogout} className="w-full text-left px-3.5 py-2 rounded-xl text-xs font-bold text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950/20 transition-all">Cerrar sesión</button>
          <p className="text-[10px] text-slate-400 dark:text-neutral-550 leading-relaxed font-semibold uppercase tracking-wider">"Tu vida financiera, académica y personal en orden."</p>
          <span className="text-[9px] text-slate-350 dark:text-neutral-600 block">© 2026 Al Corriente Hub</span>
        </div>
      </aside>

      <header className="md:hidden flex items-center justify-between pb-3 p-4 bg-white dark:bg-neutral-950 border-b border-slate-100 dark:border-neutral-800 z-20">
        <div className="flex items-center gap-2">
          <span className="text-xl">🎓</span>
          <span className="text-sm font-black uppercase text-slate-800 dark:text-neutral-100">Al Corriente</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-2 bg-slate-50 dark:bg-neutral-900 p-1.5 rounded-xl border border-slate-100/50">
            <span className="text-xl">{profile.avatar}</span>
            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Lvl {profile.level}</span>
          </div>
          <button onClick={handleLogout} className="text-[10px] font-bold text-slate-400 hover:text-red-500 transition px-2 py-1.5 rounded-lg hover:bg-red-50 dark:hover:bg-red-950/20">Salir</button>
        </div>
      </header>

      <main className="flex-1 overflow-y-auto px-4 md:px-8 py-6 pb-24 md:pb-8">
        {levelUpToast?.show && (
          <div className="mb-6 bg-gradient-to-r from-yellow-500 via-amber-500 to-orange-500 p-5 rounded-2xl text-white shadow-lg flex items-center justify-between gap-4 border border-yellow-300">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-white/20 rounded-xl text-3xl animate-bounce shrink-0">⭐</div>
              <div>
                <h3 className="text-base font-extrabold flex items-center gap-1">¡Nuevo Logro! <Sparkles className="h-4 w-4 text-yellow-300 animate-pulse" /></h3>
                <p className="text-xs text-white/95 mt-1 font-semibold">¡Subiste al Nivel {levelUpToast.level}! Se te han otorgado recompensas.</p>
              </div>
            </div>
            <button onClick={() => setLevelUpToast(null)} className="p-1 px-3 bg-white/10 hover:bg-white/20 text-white rounded-lg text-xs font-bold transition-all cursor-pointer">Cerrar</button>
          </div>
        )}
        {activeTab === 'dashboard' && <Dashboard movements={movements} goals={goals} habits={habits} tasks={tasks} profile={profile} onCompleteHabit={handleCompleteHabit} onNavigate={(tag) => setActiveTab(tag as Tab)} />}
        {activeTab === 'finances' && <Finances movements={movements} goals={goals} onAddMovement={handleAddMovement} onEditMovement={handleEditMovement} onDeleteMovement={handleDeleteMovement} onAddGoal={handleAddGoal} onEditGoal={handleEditGoal} onDeleteGoal={handleDeleteGoal} onAddPoints={handleAddPoints} />}
        {activeTab === 'habits' && <Habits habits={habits} profile={profile} achievements={achievements} onAddHabit={handleAddHabit} onEditHabit={handleEditHabit} onDeleteHabit={handleDeleteHabit} onCompleteHabit={handleCompleteHabit} onAddPoints={handleAddPoints} />}
        {activeTab === 'tasks' && <Tasks tasks={tasks} onAddTask={handleAddTask} onEditTask={handleEditTask} onDeleteTask={handleDeleteTask} onAddPoints={handleAddPoints} />}
        {activeTab === 'settings' && <Settings profile={profile} theme={theme} onUpdateProfile={handleUpdateProfile} onThemeToggle={handleThemeToggle} onResetData={handleResetData} onReloadMockData={handleReloadMockData} onAddPoints={handleAddPoints} />}
      </main>

      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-white dark:bg-neutral-950 border-t border-slate-150 dark:border-neutral-800 p-2.5 flex justify-between items-center z-30 shadow-lg px-6">
        {NAV_TABS.map(tab => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button key={tab.id} onClick={() => setActiveTab(tab.id as Tab)}
              className={`cursor-pointer flex flex-col items-center justify-center p-1 rounded-xl transition-all ${isActive ? 'text-blue-500 scale-105' : 'text-slate-400 dark:text-neutral-500'}`}>
              <Icon className="h-5 w-5" />
              <span className="text-[9px] font-bold mt-1">{tab.mobile}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}
