/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  Wallet, TrendingUp, TrendingDown, PiggyBank, 
  Flame, Award, Trophy, CalendarDays, 
  ClipboardList, CheckCircle2, ChevronRight, 
  AlertCircle, Sparkles, Star
} from 'lucide-react';
import { FinancialMovement, FinancialGoal, Habit, Task, UserProfile } from '../types';

interface DashboardProps {
  movements: FinancialMovement[];
  goals: FinancialGoal[];
  habits: Habit[];
  tasks: Task[];
  profile: UserProfile;
  onCompleteHabit: (id: string, date: string) => void;
  onNavigate: (tab: 'dashboard' | 'finances' | 'habits' | 'tasks' | 'settings') => void;
}

export default function Dashboard({
  movements,
  goals,
  habits,
  tasks,
  profile,
  onCompleteHabit,
  onNavigate
}: DashboardProps) {
  // Local current date context
  const todayStr = new Date().toISOString().split('T')[0];

  // Helper calculations for Finances
  const totalIncome = movements
    .filter(m => m.type === 'income')
    .reduce((sum, m) => sum + m.amount, 0);

  const totalExpense = movements
    .filter(m => m.type === 'expense')
    .reduce((sum, m) => sum + m.amount, 0);

  const totalBalance = totalIncome - totalExpense;
  const savings = totalIncome > 0 ? ((totalIncome - totalExpense) / totalIncome) * 100 : 0;
  const goalSavingsAccumulated = goals.reduce((sum, g) => sum + g.currentAmount, 0);

  // Financial health descriptor helper
  const getFinancialStatus = () => {
    if (totalBalance < 0) return { text: "Estrecho: Tus gastos superan tus ingresos este mes.", color: "text-red-500 bg-red-500/10" };
    if (savings < 15) return { text: "Moderado: Podrías ajustar gastos de entretenimiento para ahorrar más.", color: "text-amber-500 bg-amber-500/10" };
    if (savings >= 20) return { text: "Excelente: Estás cumpliendo perfectamente la regla de ahorro del 20%. ¡Sigue así!", color: "text-green-500 bg-green-500/10" };
    return { text: "Estable: Mantienes un flujo de caja positivo. Considera crear más metas de ahorro.", color: "text-blue-500 bg-blue-500/10" };
  };
  const financialStatus = getFinancialStatus();

  // Helper calculations for Habits
  const completedTodayList = habits.filter(h => h.completions.includes(todayStr));
  const completedTodayCount = completedTodayList.length;
  const totalHabitsCount = habits.length;
  const habitsPercentage = totalHabitsCount > 0 ? (completedTodayCount / totalHabitsCount) * 100 : 0;

  // Max streak
  const maxStreak = habits.length > 0 ? Math.max(...habits.map(h => h.streak)) : 0;

  // Helper calculations for Tasks
  const pendingTasks = tasks.filter(t => t.status !== 'completed');
  const completedTasks = tasks.filter(t => t.status === 'completed');
  
  // High Priority pending task
  const highPriorityPending = pendingTasks.find(t => t.priority === 'high');

  // Next imminent deadline
  const upcomingDeliveries = [...pendingTasks]
    .sort((a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime())
    .slice(0, 3);

  // Simple Weekly Calendar for Tasks/Habits preview
  // Let's generate previous 3 days, today, and next 3 days
  const getWeekDays = () => {
    const days = [];
    const baseDate = new Date();
    for (let i = -3; i <= 3; i++) {
      const d = new Date(baseDate);
      d.setDate(baseDate.getDate() + i);
      const isToday = i === 0;
      days.push({
        dateStr: d.toISOString().split('T')[0],
        dayName: d.toLocaleDateString('es-ES', { weekday: 'short' }).substring(0, 2).toUpperCase(),
        dayNum: d.getDate(),
        isToday,
      });
    }
    return days;
  };
  const weekDays = getWeekDays();

  // Custom visual dynamic SVG trend chart generator for Financial summary
  const generateTrendChart = () => {
    // Generate 6 segments representing sample financial trends or last movements
    const pointsCount = 6;
    const sortedMovements = [...movements]
      .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
      .slice(-6);

    let runningBalance = totalBalance - 1000; // starting offset for graph realism
    const dataPoints: number[] = [];
    
    // Default values if movements size is low
    if (sortedMovements.length < 3) {
      dataPoints.push(200, 450, 300, 800, 950, 1200);
    } else {
      sortedMovements.forEach(m => {
        runningBalance += m.type === 'income' ? m.amount : -m.amount;
        dataPoints.push(runningBalance);
      });
    }

    const min = Math.min(...dataPoints);
    const max = Math.max(...dataPoints);
    const range = max - min || 1;

    // SVG coordinate mapping
    const height = 110;
    const width = 360;
    const coords = dataPoints.map((val, idx) => {
      const x = (idx / (pointsCount - 1)) * (width - 20) + 10;
      const y = height - ((val - min) / range) * (height - 30) - 15;
      return { x, y, value: val };
    });

    const pathD = coords.reduce((acc, c, idx) => {
      return idx === 0 ? `M ${c.x} ${c.y}` : `${acc} L ${c.x} ${c.y}`;
    }, "");

    const areaD = coords.length > 0 
      ? `${pathD} L ${coords[coords.length - 1].x} ${height} L ${coords[0].x} ${height} Z`
      : "";

    return { coords, pathD, areaD, dataPoints };
  };

  const chartInfo = generateTrendChart();

  return (
    <div id="dashboard-view" className="space-y-8 animate-fade-in">
      
      {/* Dynamic Slogan Welcomer */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-gradient-to-r from-blue-600/10 via-emerald-500/5 to-transparent p-6 rounded-2xl border border-blue-500/10">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-800 dark:text-neutral-100 flex items-center gap-2">
            ¡Hola, {profile.name}! <span>{profile.avatar}</span>
          </h1>
          <p className="text-slate-500 dark:text-neutral-400 mt-1.5 md:max-w-xl">
            "Tu vida financiera, académica y personal en orden." Aquí tienes tu resumen inteligente del día de hoy.
          </p>
        </div>
        <div className="flex items-center gap-3 bg-white dark:bg-neutral-800 p-3.5 rounded-xl shadow-sm border border-slate-100 dark:border-neutral-700/60 self-start md:self-auto">
          <div className="p-2.5 bg-blue-50 dark:bg-blue-900/40 text-blue-600 dark:text-blue-400 rounded-lg">
            <Trophy className="h-5 w-5" />
          </div>
          <div>
            <div className="text-xs text-slate-400 dark:text-neutral-500 uppercase tracking-wider font-semibold">Nivel {profile.level} Estudiante</div>
            <div className="text-sm font-bold text-slate-700 dark:text-neutral-200">{profile.points} puntos de hábito</div>
          </div>
        </div>
      </div>

      {/* Grid of the three key sections */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

        {/* --- CARD FINANZAS --- */}
        <div id="finances-widget" className="bg-white dark:bg-neutral-800/90 rounded-2xl border border-slate-100 dark:border-neutral-700/70 p-6 flex flex-col justify-between shadow-sm hover:shadow-md transition-shadow">
          <div>
            <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-neutral-700/50">
              <span className="text-lg font-bold text-slate-800 dark:text-neutral-100 flex items-center gap-2">
                <Wallet className="h-5 w-5 text-emerald-500" /> Finanzas
              </span>
              <button 
                onClick={() => onNavigate('finances')}
                className="text-xs font-semibold text-emerald-500 hover:text-emerald-600 dark:hover:text-emerald-400 flex items-center gap-1 group"
              >
                Gobernar <ChevronRight className="h-3 w-3 group-hover:translate-x-0.5 transition-transform" />
              </button>
            </div>

            {/* Total Balance */}
            <div className="mt-4">
              <span className="text-xs text-slate-400 dark:text-neutral-500 uppercase tracking-wider font-semibold">Balance actual</span>
              <div className="text-3xl font-extrabold text-slate-800 dark:text-neutral-100 mt-1">
                ${totalBalance.toLocaleString('es-MX', { minimumFractionDigits: 2 })}
              </div>
            </div>

            {/* In / Out flow indicators */}
            <div className="grid grid-cols-2 gap-4 mt-5 bg-slate-50 dark:bg-neutral-900/50 p-3 rounded-xl">
              <div>
                <span className="text-xs text-slate-400 dark:text-neutral-500 flex items-center gap-1">
                  <TrendingUp className="h-3 w-3 text-emerald-500" /> Ingresos
                </span>
                <span className="text-sm font-bold text-slate-700 dark:text-neutral-300 block mt-0.5">
                  ${totalIncome.toLocaleString('es-MX')}
                </span>
              </div>
              <div>
                <span className="text-xs text-slate-400 dark:text-neutral-500 flex items-center gap-1">
                  <TrendingDown className="h-3 w-3 text-rose-500" /> Gastos
                </span>
                <span className="text-sm font-bold text-slate-700 dark:text-neutral-300 block mt-0.5">
                  ${totalExpense.toLocaleString('es-MX')}
                </span>
              </div>
            </div>

            {/* Savings Meter */}
            <div className="mt-5 space-y-1.5">
              <div className="flex justify-between text-xs">
                <span className="text-slate-500 dark:text-neutral-400 flex items-center gap-1 font-medium">
                  <PiggyBank className="h-3.5 w-3.5 text-blue-500" /> Ahorro este mes
                </span>
                <span className={`font-bold ${savings >= 20 ? 'text-emerald-500' : 'text-blue-500'}`}>
                  {savings > 0 ? `${savings.toFixed(1)}%` : '0%'}
                </span>
              </div>
              <div className="w-full bg-slate-100 dark:bg-neutral-700 rounded-full h-2">
                <div 
                  className={`h-2 rounded-full transition-all duration-500 ${savings >= 20 ? 'bg-emerald-500' : 'bg-blue-500'}`} 
                  style={{ width: `${Math.min(Math.max(savings, 0), 100)}%` }}
                ></div>
              </div>
            </div>

            {/* Interactive SVG Chart Preview */}
            <div className="mt-6">
              <span className="text-[11px] text-slate-400 dark:text-neutral-500 uppercase tracking-wider font-semibold block mb-2">Histórico de Flujo Continuo</span>
              <div className="bg-slate-50/50 dark:bg-neutral-900/30 rounded-lg p-2 flex items-center justify-center border border-slate-100/30 dark:border-neutral-700/20">
                <svg viewBox="0 0 360 110" className="w-full h-auto overflow-visible">
                  <defs>
                    <linearGradient id="colorSavings" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#10b981" stopOpacity={0.25}/>
                      <stop offset="95%" stopColor="#10b981" stopOpacity={0.0}/>
                    </linearGradient>
                  </defs>
                  
                  {/* Grid Lines */}
                  <line x1="10" y1="20" x2="350" y2="20" stroke="rgba(148, 163, 184, 0.08)" strokeWidth="1" />
                  <line x1="10" y1="55" x2="350" y2="55" stroke="rgba(148, 163, 184, 0.08)" strokeWidth="1" />
                  <line x1="10" y1="90" x2="350" y2="90" stroke="rgba(148, 163, 184, 0.08)" strokeWidth="1" />

                  {/* Gradient Area */}
                  {chartInfo.areaD && (
                    <path d={chartInfo.areaD} fill="url(#colorSavings)" />
                  )}

                  {/* Main Line */}
                  {chartInfo.pathD && (
                    <path d={chartInfo.pathD} fill="none" stroke="#10b981" strokeWidth="2.5" strokeLinecap="round" />
                  )}

                  {/* Custom coordinates markers */}
                  {chartInfo.coords.map((c, i) => (
                    <g key={i}>
                      <circle cx={c.x} cy={c.y} r="4" fill="#ffffff" stroke="#10b981" strokeWidth="2" />
                    </g>
                  ))}
                </svg>
              </div>
            </div>
          </div>

          <div className={`mt-5 p-2.5 rounded-xl text-xs font-medium ${financialStatus.color}`}>
            {financialStatus.text}
          </div>
        </div>

        {/* --- CARD HÁBITOS (SEGUIMIENTO Y GAMIFICACIÓN) --- */}
        <div id="habits-widget" className="bg-white dark:bg-neutral-800/90 rounded-2xl border border-slate-100 dark:border-neutral-700/70 p-6 flex flex-col justify-between shadow-sm hover:shadow-md transition-shadow">
          <div>
            <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-neutral-700/50">
              <span className="text-lg font-bold text-slate-800 dark:text-neutral-100 flex items-center gap-2">
                <Flame className="h-5 w-5 text-orange-500" /> Hábitos
              </span>
              <button 
                onClick={() => onNavigate('habits')}
                className="text-xs font-semibold text-orange-500 hover:text-orange-600 dark:hover:text-orange-400 flex items-center gap-1 group"
              >
                Rachas <ChevronRight className="h-3 w-3 group-hover:translate-x-0.5 transition-transform" />
              </button>
            </div>

            {/* Habit Status Progress Today */}
            <div className="mt-4 flex items-center justify-between">
              <div>
                <span className="text-xs text-slate-400 dark:text-neutral-500 uppercase tracking-wider font-semibold block">Hábitos Completados Hoy</span>
                <span className="text-3xl font-extrabold text-slate-800 dark:text-neutral-100 block mt-1">
                  {completedTodayCount} de {totalHabitsCount}
                </span>
              </div>
              <div className="relative h-14 w-14 flex items-center justify-center">
                {/* SVG circular track progress */}
                <svg className="w-full h-full transform -rotate-90">
                  <circle cx="28" cy="28" r="24" stroke="currentColor" strokeWidth="4.5" fill="transparent" className="text-slate-100 dark:text-neutral-700" />
                  <circle cx="28" cy="28" r="24" stroke="currentColor" strokeWidth="4.5" fill="transparent" strokeDasharray={150.7} strokeDashoffset={150.7 - (150.7 * habitsPercentage) / 100} className="text-orange-500 transition-all duration-500" />
                </svg>
                <div className="absolute text-xs font-extrabold text-slate-700 dark:text-neutral-300">
                  {Math.round(habitsPercentage)}%
                </div>
              </div>
            </div>

            {/* Streaks metrics */}
            <div className="grid grid-cols-2 gap-4 mt-5 bg-slate-50 dark:bg-neutral-900/50 p-3 rounded-xl">
              <div>
                <span className="text-xs text-slate-400 dark:text-neutral-500 flex items-center gap-1">
                  <Sparkles className="h-3.5 w-3.5 text-amber-500 animate-pulse" /> Mayor Racha
                </span>
                <span className="text-sm font-bold text-slate-700 dark:text-neutral-300 block mt-0.5">
                  {maxStreak} días 🔥
                </span>
              </div>
              <div>
                <span className="text-xs text-slate-400 dark:text-neutral-500 flex items-center gap-1">
                  <Award className="h-3.5 w-3.5 text-blue-500" /> Logros hoy
                </span>
                <span className="text-sm font-bold text-slate-700 dark:text-neutral-300 block mt-0.5">
                  {completedTodayCount === totalHabitsCount && totalHabitsCount > 0 ? "¡Día Perfecto!" : "En marcha"}
                </span>
              </div>
            </div>

            {/* Fast Quick Checklist today list */}
            <div className="mt-5 space-y-2.5">
              <span className="text-[11px] text-slate-400 dark:text-neutral-500 uppercase tracking-wider font-semibold block mb-1">Checklist de Hábitos Rápidos</span>
              {habits.length === 0 ? (
                <div className="text-center py-4 bg-slate-50/50 dark:bg-neutral-900/30 rounded-xl space-y-1">
                  <p className="text-xs text-slate-400 dark:text-neutral-500">¿Sin hábitos agregados?</p>
                  <button 
                    onClick={() => onNavigate('habits')}
                    className="text-xs text-orange-500 font-semibold underline hover:text-orange-600"
                  >
                    Agregar mi primer hábito
                  </button>
                </div>
              ) : (
                habits.slice(0, 3).map(h => {
                  const isDone = h.completions.includes(todayStr);
                  return (
                    <div 
                      key={h.id} 
                      className="flex items-center justify-between p-2.5 rounded-xl border border-slate-100 dark:border-neutral-700/40 bg-white dark:bg-neutral-800 transition-all hover:bg-slate-50/50 dark:hover:bg-neutral-700/30"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span className="text-base text-slate-400 dark:text-neutral-500 flex-shrink-0">
                          {h.category === 'Estudio' ? '📚' : h.category === 'Salud' ? '💧' : h.category === 'Ejercicio' ? '💪' : h.category === 'Lectura' ? '📖' : '🎯'}
                        </span>
                        <div className="min-w-0">
                          <p className={`text-xs font-semibold text-slate-700 dark:text-neutral-200 truncate ${isDone ? 'line-through text-slate-400 dark:text-neutral-500' : ''}`}>
                            {h.name}
                          </p>
                          <span className="text-[10px] text-slate-400 dark:text-neutral-500 block">Racha: {h.streak} días</span>
                        </div>
                      </div>
                      <button
                        onClick={() => onCompleteHabit(h.id, todayStr)}
                        className={`flex-shrink-0 cursor-pointer w-6 h-6 rounded-lg transition-all border flex items-center justify-center ${
                          isDone 
                            ? 'bg-orange-500 text-white border-orange-500 shadow-sm' 
                            : 'bg-white dark:bg-neutral-700 border-slate-200 dark:border-neutral-600 text-transparent hover:border-orange-400 hover:text-orange-300'
                        }`}
                      >
                        <CheckCircle2 className="h-4 w-4" />
                      </button>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          <div className="mt-5 p-3 rounded-xl bg-orange-500/10 text-orange-600 dark:text-orange-400 text-xs font-medium flex items-center gap-2">
            <Star className="h-4 w-4 flex-shrink-0 text-orange-500 animate-spin-slow" />
            <span>Cada hábito que completas te otorga +10 puntos. ¡Sube de nivel!</span>
          </div>
        </div>

        {/* --- CARD TAREAS & ACTIVIDADES --- */}
        <div id="tasks-widget" className="bg-white dark:bg-neutral-800/90 rounded-2xl border border-slate-100 dark:border-neutral-700/70 p-6 flex flex-col justify-between shadow-sm hover:shadow-md transition-shadow">
          <div>
            <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-neutral-700/50">
              <span className="text-lg font-bold text-slate-800 dark:text-neutral-100 flex items-center gap-2">
                <ClipboardList className="h-5 w-5 text-blue-500" /> Académico
              </span>
              <button 
                onClick={() => onNavigate('tasks')}
                className="text-xs font-semibold text-blue-500 hover:text-blue-600 dark:hover:text-blue-400 flex items-center gap-1 group"
              >
                Planificar <ChevronRight className="h-3 w-3 group-hover:translate-x-0.5 transition-transform" />
              </button>
            </div>

            {/* Academic stats ratios */}
            <div className="mt-4">
              <span className="text-xs text-slate-400 dark:text-neutral-500 uppercase tracking-wider font-semibold">Resumen de carga lectiva</span>
              <div className="flex items-baseline gap-2 mt-1">
                <span className="text-3xl font-extrabold text-slate-800 dark:text-neutral-100">
                  {pendingTasks.length} pendientes
                </span>
                <span className="text-xs text-slate-400 dark:text-neutral-500">
                  ({completedTasks.length} completadas)
                </span>
              </div>
            </div>

            {/* Imminent alert if urgent task exists */}
            {highPriorityPending ? (
              <div className="mt-4 p-3 bg-rose-500/10 border border-rose-500/20 rounded-xl flex gap-2 w-full">
                <AlertCircle className="h-4.5 w-4.5 text-rose-500 flex-shrink-0 mt-0.5" />
                <div className="text-xs">
                  <p className="font-bold text-rose-500">Urgente pendiente:</p>
                  <p className="font-semibold text-slate-700 dark:text-neutral-200 truncate max-w-[200px]">{highPriorityPending.title}</p>
                </div>
              </div>
            ) : (
              <div className="mt-4 p-3 bg-blue-500/10 border border-blue-500/20 rounded-xl flex gap-2 w-full">
                <CheckCircle2 className="h-4.5 w-4.5 text-blue-500 flex-shrink-0 mt-0.5" />
                <div className="text-xs">
                  <p className="font-bold text-blue-600 dark:text-blue-400">Todo bajo control:</p>
                  <p className="text-slate-600 dark:text-neutral-300">No hay tareas urgentes de prioridad alta sin atender.</p>
                </div>
              </div>
            )}

            {/* Upcoming imminent deliveries deadline counts */}
            <div className="mt-5 space-y-2.5">
              <span className="text-[11px] text-slate-400 dark:text-neutral-500 uppercase tracking-wider font-semibold block mb-1">Próximas Entregas Escolares</span>
              {upcomingDeliveries.length === 0 ? (
                <p className="text-center py-4 bg-slate-50/50 dark:bg-neutral-900/30 text-xs text-slate-400 dark:text-neutral-500 rounded-xl">
                  Sin tareas en puerta. ¡Disfruta el descanso!
                </p>
              ) : (
                upcomingDeliveries.map(t => {
                  const daysToDate = Math.ceil((new Date(t.dueDate).getTime() - new Date(todayStr).getTime()) / (1000 * 60 * 60 * 24));
                  return (
                    <div 
                      key={t.id} 
                      className="flex items-center justify-between p-2.5 rounded-xl border border-slate-100 dark:border-neutral-700/40 bg-white dark:bg-neutral-800 relative hover:bg-slate-50/50 dark:hover:bg-neutral-700/30"
                    >
                      <div className="min-w-0 pr-2">
                        <div className="flex items-center gap-1.5 min-w-0">
                          <span className={`block w-1.5 h-1.5 rounded-full flex-shrink-0 ${
                            t.priority === 'high' ? 'bg-rose-500' : t.priority === 'medium' ? 'bg-amber-400' : 'bg-blue-400'
                          }`} />
                          <p className="text-xs font-bold text-slate-700 dark:text-neutral-100 truncate">{t.title}</p>
                        </div>
                        <span className="text-[10px] text-slate-400 dark:text-neutral-500 font-medium">{t.subject} (Entregable)</span>
                      </div>
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-lg flex-shrink-0 ${
                        daysToDate <= 2 
                          ? 'bg-rose-500/10 text-rose-500' 
                          : 'bg-blue-100/50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400'
                      }`}>
                        {daysToDate === 0 ? "¡Hoy entrega!" : daysToDate === 1 ? "Mañana" : `En ${daysToDate} d`}
                      </span>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          {/* Mini Weekly Visual Indicator */}
          <div className="mt-5 space-y-1.5">
            <span className="text-[10px] text-slate-400 dark:text-neutral-500 uppercase tracking-widest font-semibold block">Monitor semanal</span>
            <div className="flex justify-between items-center gap-1">
              {weekDays.map((wd, i) => {
                const dayTasksCount = tasks.filter(t => t.dueDate === wd.dateStr && t.status !== 'completed').length;
                return (
                  <div key={i} className="flex-1 flex flex-col items-center">
                    <span className="text-[9px] font-bold text-slate-400 dark:text-neutral-500">{wd.dayName}</span>
                    <div className={`mt-1 h-7 w-7 rounded-lg flex items-center justify-center text-xs font-bold transition-all ${
                      wd.isToday 
                        ? 'bg-blue-500 text-white shadow-sm ring-1 ring-blue-400' 
                        : 'bg-slate-50 dark:bg-neutral-900 border border-slate-100 dark:border-neutral-700/40 text-slate-600 dark:text-neutral-400'
                    }`}>
                      {wd.dayNum}
                    </div>
                    <div className="h-1 mt-1 flex items-center justify-center gap-0.5">
                      {dayTasksCount > 0 && (
                        <span className={`block w-1.5 h-1.5 rounded-full ${dayTasksCount >= 2 ? 'bg-rose-500' : 'bg-blue-400'}`} />
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

      </div>

      {/* Mini Interactive Motivation Banner */}
      <div className="bg-slate-50 dark:bg-neutral-800/50 border border-slate-100 dark:border-neutral-700/60 p-5 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="p-2.5 bg-yellow-100 dark:bg-yellow-900/30 text-yellow-600 dark:text-yellow-400 rounded-xl flex-shrink-0 mt-0.5">
            <Trophy className="h-5 w-5" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-slate-800 dark:text-neutral-100">"El éxito es la suma de pequeños esfuerzos repetidos día tras día"</h3>
            <p className="text-xs text-slate-500 dark:text-neutral-400 mt-1">Sigue dominando tus finanzas, manteniendo frescos tus hábitos, y entregando tus tareas al corriente.</p>
          </div>
        </div>
        <button 
          onClick={() => onNavigate('habits')}
          className="self-start sm:self-auto px-4 py-2 bg-slate-850 hover:bg-slate-800 text-white dark:bg-neutral-100 dark:hover:bg-white dark:text-neutral-900 rounded-xl text-xs font-bold transition-all shadow-sm"
        >
          Ver Módulo de Hábitos
        </button>
      </div>

    </div>
  );
}
