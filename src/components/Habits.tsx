/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  Plus, Edit2, Trash2, Flame, 
  Award, Trophy, BookOpen, Clock, 
  CheckCircle2, ChevronRight, Sparkles, 
  ChevronUp, ChevronDown, RefreshCw, BarChart2, Star
} from 'lucide-react';
import { Habit, UserProfile, Achievement } from '../types';

interface HabitsProps {
  habits: Habit[];
  profile: UserProfile;
  achievements: Achievement[];
  onAddHabit: (h: Omit<Habit, 'id' | 'streak' | 'completions' | 'createdAt'>) => void;
  onEditHabit: (id: string, h: Partial<Habit>) => void;
  onDeleteHabit: (id: string) => void;
  onCompleteHabit: (id: string, date: string) => void;
  onAddPoints: (points: number) => void;
}

const HABIT_CATEGORIES = [
  "Salud",
  "Ejercicio",
  "Lectura",
  "Estudio",
  "Productividad",
  "Bienestar",
  "Personal"
];

export default function Habits({
  habits,
  profile,
  achievements,
  onAddHabit,
  onEditHabit,
  onDeleteHabit,
  onCompleteHabit,
  onAddPoints
}: HabitsProps) {
  const [activeTab, setActiveTab] = useState<'daily' | 'stats' | 'learn'>('daily');

  // Habit modal states
  const [isHabOpen, setIsHabOpen] = useState(false);
  const [editingHabId, setEditingHabId] = useState<string | null>(null);
  const [habForm, setHabForm] = useState({
    name: '',
    category: 'Estudio'
  });

  // Expandable Educational Section Articles state for habits
  const [expandedArticle, setExpandedArticle] = useState<number | null>(null);

  const todayStr = new Date().toISOString().split('T')[0];

  const handleHabitSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!habForm.name) return;

    if (editingHabId) {
      onEditHabit(editingHabId, { name: habForm.name, category: habForm.category });
    } else {
      onAddHabit({
        name: habForm.name,
        category: habForm.category
      });
      onAddPoints(20);
    }
    
    setIsHabOpen(false);
    setEditingHabId(null);
    setHabForm({ name: '', category: 'Estudio' });
  };

  const handleEditHabClick = (h: Habit) => {
    setEditingHabId(h.id);
    setHabForm({
      name: h.name,
      category: h.category
    });
    setIsHabOpen(true);
  };

  // Helper arrays for calculating visual layouts
  // Generate list of past 7 days to show in habits matrix grid
  const getPastSevenDays = () => {
    const arr = [];
    const base = new Date();
    for (let i = 6; i >= 0; i--) {
      const d = new Date(base);
      d.setDate(base.getDate() - i);
      arr.push({
        dateStr: d.toISOString().split('T')[0],
        dayShort: d.toLocaleDateString('es-ES', { weekday: 'short' }).charAt(0).toUpperCase(),
        dayNum: d.getDate()
      });
    }
    return arr;
  };

  const pastSevenDays = getPastSevenDays();

  // Habit statistics
  const totalHabits = habits.length;
  const totalTodayCompletions = habits.filter(h => h.completions.includes(todayStr)).length;
  const overallCompletionsCount = habits.reduce((sum, h) => sum + h.completions.length, 0);

  // Gamification Levels Helper info
  const nextLevelThreshold = profile.level * 150;
  const pointsRemaining = nextLevelThreshold - profile.points;
  const levelProgressPercent = Math.round((profile.points / nextLevelThreshold) * 100);

  // Habits Lessons data array
  const lessons = [
    {
      title: "1. ¿Qué es un hábito exactamente?",
      summary: "Entendiendo el bucle Señal-Rutina-Recompensa de tu cerebro.",
      content: `Según la ciencia del comportamiento humano, un hábito es una conducta que se repite tantas veces de forma regular que se convierte en un proceso casi automático en nuestro subconsciente.

Este proceso funciona siempre bajo un bucle cerrado de tres partes conocido como el "Bucle del Hábito":
• La Señal (El detonante): El aviso mental que le dice a tu mente que entre en piloto automático. Ej. Sentarte en tu escritorio a las 8 PM.
• La Rutina (La conducta): El comportamiento físico, mental o emocional que realizas. Ej. Leer 15 páginas de tu libro de estudio.
• La Recompensa (El premio): El beneficio inmediato que recibe tu cerebro, cementando la conducta. Ej. Tacharlo en "Al Corriente" y sumarte puntos.`,
      highlight: "Regla fundamental: Para cambiar un hábito, ataca la señal e introduce una nueva rutina manteniendo la misma recompensa."
    },
    {
      title: "2. Cómo funciona el Cerebro ante la repetición",
      summary: "La neuroplasticidad y cómo creamos autopistas de información neuronal.",
      content: `Cada vez que realizas una acción por primera vez, tu cerebro gasta una gran cantidad de glucosa y energía para descifrarla. Sin embargo, al repetirla periódicamente, se generan vainas de mielina en tus neuronas que facilitan y aceleran la transferencia eléctrica de mensajes.

• El cerebro busca el mínimo esfuerzo energético: Automatizar conductas permite que tu cerebro tenga energía libre para resolver problemas complejos de tu día a día académico.
• La paradoja de los hábitos: A tu cerebro no le importa si el hábito es 'bueno' o 'malo'; simplemente lo guarda bajo el principio de menor resistencia. Por ello requiere constancia deliberada instaurar el estudio diario.`,
      highlight: "Las neuronas que se disparan juntas, se conectan juntas. Diseña tu entorno para facilitar buenas conductas."
    },
    {
      title: "3. La Regla de los 21 días (La verdad detrás del mito)",
      summary: "Mitos y realidades sobre cuánto tiempo se necesita realmente para fijar un hábito.",
      content: `Existe la creencia popular de que bastan exactamente 21 días para consolidar formalmente un hábito. Dicha cifra proviene de una simplificación del cirujano plástico Maxwell Maltz en la década de 1950.

La realidad neurocientífica actual dictamina lo siguiente:
• El promedio real de consolidación oscila entre 66 y 254 días, dependiendo enteramente de la dificultad intrínseca del hábito.
• No te frustres si el día 22 aún se siente pesado estudiar: Es completamente normal. El proceso es acumulativo.
• El error de un solo día no sabotea tu progreso: Lo dañino es cometer el error dos días seguidos. Si fallas un martes, asegúrate de cumplir el miércoles a toda costa.`,
      highlight: "La constancia flexible es el pilar maestro de la autodisciplina."
    },
    {
      title: "4. Hábitos de alto rendimiento para universitarios",
      summary: "Optimiza tu tiempo de estudio y descanso para maximizar tu intelecto.",
      content: `Las inteligencias promedio con hábitos estelares de trabajo superan consistentemente a los cerebros brillantes con hábitos caóticos. Estos son 3 hábitos cruciales:

• Técnica de Pomodoro: Estudiar por intervalos cerrados de 25 minutos con 5 minutos de descanso completo. Esto entrena la capacidad atencional sostenida.
• Monitoreo Financiero Constante: Registrar lo gastado al final de cada jornada reduce tu estrés mental y te permite concentrarte en tus exámenes.
• Sueño Regular Consolidado: Tu memoria consolida lo aprendido durante la fase REM del sueño. Estudiar toda la noche sin dormir sabotea tu capacidad de retención un 40%.`,
      highlight: "Divide tus grandes ambiciones en pequeños rituales manejables de 10 minutos."
    },
    {
      title: "5. Cómo eliminar de raíz un Mal Hábito",
      summary: "Estrategias de fricción para romper la inercia de comportamientos destructivos.",
      content: `No intentes extinguir un mal hábito de golpe con simple fuerza de voluntad pura; en su lugar, sustitúyelo empleando fricción ambiental deliberada:

• Aumenta la fricción del mal hábito: Si gastas demasiado en apps de entrega, borra tus datos de tarjeta guardados. El paso extra de levantarte por tu billetera frena el pulso de compra compulsiva.
• Si estudias y volteas al celular: Apágalo por completo y colócalo en otra habitación física lejos de tu vista. Así, levantarte y cruzar la puerta introduce el umbral de pereza suficiente para abortar la distracción.
• Mantén visible tu racha en 'Al Corriente': Romper una racha de 8 días se siente doloroso y sirve de freno mental.`,
      highlight: "Haz que los buenos hábitos sean fáciles de iniciar y que los malos hábitos sean difíciles de ejecutar."
    }
  ];

  return (
    <div id="habits-module" className="space-y-6 animate-fade-in text-slate-800 dark:text-neutral-100">
      
      {/* Header and navigation tabs */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-3 border-b border-slate-100 dark:border-neutral-700/60">
        <div>
          <h2 className="text-2xl font-extrabold tracking-tight flex items-center gap-2">
            <Flame className="h-6 w-6 text-orange-500 bg-orange-500/10 p-1 rounded-lg" /> Hábitos al Corriente
          </h2>
          <p className="text-sm text-slate-500 dark:text-neutral-400 mt-1">Forja autodisciplina. Realiza tus checklist diarios, monitoriza tu racha y gana valiosos premios de insignia estelar.</p>
        </div>

        <div className="flex bg-slate-100 dark:bg-neutral-800 p-1 rounded-xl self-start md:self-auto">
          <button 
            onClick={() => setActiveTab('daily')}
            className={`cursor-pointer px-4 py-2 text-xs font-bold rounded-lg transition-all ${activeTab === 'daily' ? 'bg-white dark:bg-neutral-700 text-slate-800 dark:text-white shadow-sm' : 'text-slate-500 hover:text-slate-700 dark:text-neutral-400 dark:hover:text-neutral-200'}`}
          >
            Checklist Diario
          </button>
          <button 
            onClick={() => setActiveTab('stats')}
            className={`cursor-pointer px-4 py-2 text-xs font-bold rounded-lg transition-all ${activeTab === 'stats' ? 'bg-white dark:bg-neutral-700 text-slate-800 dark:text-white shadow-sm' : 'text-slate-500 hover:text-slate-700 dark:text-neutral-400 dark:hover:text-neutral-200'}`}
          >
            Gamificación e Insignias 🏆
          </button>
          <button 
            onClick={() => setActiveTab('learn')}
            className={`cursor-pointer px-4 py-2 text-xs font-bold rounded-lg transition-all ${activeTab === 'learn' ? 'bg-white dark:bg-neutral-700 text-slate-800 dark:text-white shadow-sm' : 'text-slate-500 hover:text-slate-700 dark:text-neutral-400 dark:hover:text-neutral-200'}`}
          >
            Aprende Hábitos 🧠
          </button>
        </div>
      </div>

      {/* TAB CONTENT: DAILY CHECKLIST TRACKER */}
      {activeTab === 'daily' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* Main Interactive Checklist Section */}
          <div className="lg:col-span-2 space-y-4">
            <div className="flex justify-between items-center bg-slate-50 dark:bg-neutral-900/40 p-4 rounded-xl border border-slate-100 dark:border-neutral-700/50">
              <div>
                <h3 className="text-sm font-bold">Hábitos para hoy</h3>
                <p className="text-xs text-slate-400 dark:text-neutral-500 mt-0.5">Completa tus metas diarias y suma +10 puntos al corriente.</p>
              </div>

              <button 
                onClick={() => {
                  setEditingHabId(null);
                  setHabForm({ name: '', category: 'Estudio' });
                  setIsHabOpen(true);
                }}
                className="px-4 py-2 bg-orange-500 hover:bg-orange-600 text-white rounded-xl text-xs font-bold flex items-center gap-1 shadow-sm transition-all cursor-pointer"
              >
                <Plus className="h-4 w-4" /> Crear Hábito
              </button>
            </div>

            {/* Modal Habit Form */}
            {isHabOpen && (
              <div className="fixed inset-0 bg-slate-900/60 dark:bg-black/70 backdrop-blur-sm flex items-center justify-center p-4 z-50">
                <div className="bg-white dark:bg-neutral-800 rounded-2xl w-full max-w-md p-6 border border-slate-100 dark:border-neutral-700 shadow-xl animate-scale-in">
                  <h3 className="text-base font-bold text-slate-800 dark:text-neutral-100 pb-3 border-b border-slate-100 dark:border-neutral-700">
                    {editingHabId ? "Editar Hábito" : "Crear Nuevo Hábito Positivo"}
                  </h3>

                  <form onSubmit={handleHabitSubmit} className="mt-4 space-y-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-500 dark:text-neutral-400 mb-1">Nombre del Hábito</label>
                      <input 
                        type="text" 
                        required
                        placeholder="Ej. Estudiar inglés, Meditar 10 min, Beber agua..."
                        value={habForm.name}
                        onChange={(e) => setHabForm({ ...habForm, name: e.target.value })}
                        className="w-full py-2.5 px-3.5 bg-slate-50 dark:bg-neutral-900 rounded-xl text-xs border border-slate-200 dark:border-neutral-700 text-slate-800 dark:text-neutral-100 focus:outline-none focus:ring-1 focus:ring-orange-500"
                        autoFocus
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-500 dark:text-neutral-400 mb-1">Categoría</label>
                      <select 
                        value={habForm.category}
                        onChange={(e) => setHabForm({ ...habForm, category: e.target.value })}
                        className="w-full py-2 px-3 bg-slate-50 dark:bg-neutral-900 rounded-xl text-xs border border-slate-200 dark:border-neutral-700 focus:outline-none"
                      >
                        {HABIT_CATEGORIES.map(c => (
                          <option key={c} value={c}>{c}</option>
                        ))}
                      </select>
                    </div>

                    <div className="flex gap-2.5 pt-2">
                      <button 
                        type="button"
                        onClick={() => {
                          setIsHabOpen(false);
                          setEditingHabId(null);
                        }}
                        className="flex-1 py-2 rounded-xl text-xs font-bold bg-slate-100 hover:bg-slate-200 text-slate-500 dark:bg-neutral-700 dark:hover:bg-neutral-650 dark:text-neutral-300 transition-all cursor-pointer"
                      >
                        Cancelar
                      </button>
                      <button 
                        type="submit"
                        className="flex-1 py-2 rounded-xl text-xs font-bold bg-orange-500 hover:bg-orange-600 text-white transition-all shadow-sm cursor-pointer"
                      >
                        {editingHabId ? "Guardar Cambios" : "Establecer Hábito"}
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            )}

            {/* Checklist items dynamic mapping */}
            {habits.length === 0 ? (
              <div className="bg-white dark:bg-neutral-800 p-8 rounded-2xl border border-slate-100 dark:border-neutral-700 text-center space-y-2 shadow-sm">
                <Flame className="h-10 w-10 text-slate-350 mx-auto" />
                <p className="text-sm font-semibold text-slate-500 dark:text-neutral-400">¿Sin hábitos por realizar?</p>
                <p className="text-xs text-slate-400 dark:text-neutral-500">Haz clic en "Crear Hábito" arriba para construir constancia hoy mismo.</p>
              </div>
            ) : (
              <div className="space-y-2.5 animate-slide-down">
                {habits.map(h => {
                  const isDone = h.completions.includes(todayStr);
                  return (
                    <div 
                      key={h.id} 
                      className={`p-4 rounded-2xl border transition-all flex items-center justify-between ${
                        isDone 
                          ? 'bg-slate-50/65 dark:bg-neutral-800/40 border-slate-100 dark:border-neutral-750/50' 
                          : 'bg-white dark:bg-neutral-800 border-slate-200/50 dark:border-neutral-700/60 shadow-sm hover:border-orange-200 dark:hover:border-neutral-600'
                      }`}
                    >
                      <div className="flex items-center gap-3.5 min-w-0">
                        <div className={`p-2.5 rounded-xl text-lg flex-shrink-0 flex items-center justify-center ${
                          isDone ? 'bg-slate-100 dark:bg-neutral-700/50 text-slate-400' : 'bg-orange-50 dark:bg-orange-950/40 text-orange-500'
                        }`}>
                          {h.category === 'Estudio' ? '📚' : h.category === 'Salud' ? '💧' : h.category === 'Ejercicio' ? '💪' : h.category === 'Lectura' ? '📖' : '🎯'}
                        </div>
                        <div className="min-w-0">
                          <p className={`text-sm font-black truncate text-slate-800 dark:text-neutral-100 ${isDone ? 'line-through text-slate-400 dark:text-neutral-500' : ''}`}>
                            {h.name}
                          </p>
                          <div className="flex items-center gap-2 text-[10px] text-slate-400 dark:text-neutral-550 font-bold uppercase mt-0.5">
                            <span className="bg-slate-100 dark:bg-neutral-750/70 px-1.5 py-0.5 rounded-md text-[9px]">{h.category}</span>
                            <span>•</span>
                            <span className="text-orange-500 flex items-center gap-0.5"><Flame className="h-3 w-3 inline" /> {h.streak} d de racha</span>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-3">
                        <button 
                          onClick={() => handleEditHabClick(h)}
                          className="p-1 px-2 rounded-lg bg-slate-50 hover:bg-slate-100 dark:bg-neutral-700/50 dark:hover:bg-neutral-700 text-slate-400 hover:text-slate-600 dark:hover:text-neutral-350 text-xs font-semibold"
                        >
                          Editar
                        </button>
                        <button 
                          onClick={() => onDeleteHabit(h.id)}
                          className="p-1 px-2 rounded-lg hover:bg-rose-50 dark:hover:bg-rose-950/40 text-slate-400 hover:text-rose-500 text-xs font-semibold"
                        >
                          Borrar
                        </button>
                        <button 
                          onClick={() => onCompleteHabit(h.id, todayStr)}
                          className={`cursor-pointer w-9 h-9 rounded-xl flex items-center justify-center transition-all border ${
                            isDone 
                              ? 'bg-orange-500 text-white border-orange-500 shadow-sm' 
                              : 'bg-white dark:bg-neutral-700 border-slate-200 dark:border-neutral-600 text-transparent hover:border-orange-500 hover:text-orange-400'
                          }`}
                        >
                          <CheckCircle2 className="h-5.5 w-5.5" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Right Hand: Visual habit calendars matrix track summary */}
          <div className="space-y-6">
            <div className="bg-white dark:bg-neutral-800 p-5 rounded-2xl border border-slate-100 dark:border-neutral-700/60 shadow-sm">
              <h3 className="text-xs font-black uppercase tracking-wider text-slate-400 dark:text-neutral-500 mb-3">Historial de 7 Días</h3>

              {habits.length === 0 ? (
                <p className="text-xs text-slate-400 text-center py-6">Introduce hábitos para ver su matriz de seguimiento.</p>
              ) : (
                <div className="space-y-3.5">
                  {habits.map(h => (
                    <div key={h.id} className="text-xs">
                      <div className="flex justify-between font-bold text-slate-700 dark:text-neutral-250 mb-1.5 truncate">
                        <span>{h.name}</span>
                        <span className="text-orange-500 tracking-tighter">{h.streak}d 🔥</span>
                      </div>
                      
                      <div className="flex items-center gap-1.5 justify-between bg-slate-50/50 dark:bg-neutral-900/30 p-1.5 rounded-xl border border-slate-100/50 dark:border-neutral-750/30">
                        {pastSevenDays.map((day, i) => {
                          const completedOnDay = h.completions.includes(day.dateStr);
                          return (
                            <div key={i} className="flex-1 flex flex-col items-center">
                              <span className="text-[9px] text-slate-400 font-bold mb-1">{day.dayNum}</span>
                              <div 
                                className={`w-5.5 h-5.5 rounded-md flex items-center justify-center font-bold text-[9px] transition-all ${
                                  completedOnDay 
                                    ? 'bg-orange-500 text-white shadow-xs' 
                                    : 'bg-slate-150 text-slate-400 dark:bg-neutral-700 dark:text-neutral-500'
                                }`}
                                title={day.dateStr}
                              >
                                {completedOnDay ? "✓" : day.dayShort}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Quick Level Progression Panel */}
            <div className="bg-gradient-to-r from-orange-500 to-amber-500 p-5 rounded-2xl text-white shadow-md relative overflow-hidden">
              <div className="absolute right-[-20px] top-[-10px] opacity-10">
                <Trophy className="h-28 w-28" />
              </div>

              <span className="text-[10px] uppercase font-extrabold tracking-widest bg-white/25 px-2.5 py-0.5 rounded-full inline-block">NIVEL {profile.level}</span>
              <h4 className="text-lg font-black mt-2">Próximo Nivel Estudiante</h4>
              
              <div className="flex justify-between items-baseline mt-4 text-xs font-bold">
                <span>{profile.points} / {nextLevelThreshold} pts</span>
                <span>Faltan {pointsRemaining} pts</span>
              </div>

              <div className="w-full bg-white/20 rounded-full h-2 mt-1.5 overflow-hidden">
                <div 
                  className="bg-white h-2 rounded-full transition-all duration-500"
                  style={{ width: `${levelProgressPercent}%` }}
                ></div>
              </div>

              <p className="text-[10px] text-white/80 mt-2.5 font-medium">Marcas de logros te darán bonos excepcionales. Sigue tachando hábitos.</p>
            </div>
          </div>

        </div>
      )}

      {/* TAB CONTENT: GAMIFICATION & BADGES EXPANSION PANEL */}
      {activeTab === 'stats' && (
        <div className="space-y-6">
          <div className="bg-white dark:bg-neutral-800 p-5 rounded-2xl border border-slate-100 dark:border-neutral-700/60 shadow-sm">
            <h3 className="text-sm font-black text-slate-800 dark:text-neutral-100">Hazañas Académicas y Personales</h3>
            <p className="text-xs text-slate-500 mt-1">Gana insignias y destraba recompensas completando tareas y manteniendo un estricto rigor financiero y de hábitos.</p>
            
            {/* Badges Layout Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 mt-6">
              {achievements.map((ach) => (
                <div 
                  key={ach.id} 
                  className={`p-4 rounded-2xl border transition-all flex items-start gap-3.5 relative ${
                    ach.unlocked 
                      ? 'bg-gradient-to-br from-amber-500/5 to-yellow-500/10 border-amber-500/20 text-slate-800 dark:text-neutral-100' 
                      : 'bg-slate-50 dark:bg-neutral-900 border-slate-200/50 dark:border-neutral-800 opacity-60 text-slate-400'
                  }`}
                >
                  <div className={`p-3 rounded-xl text-3xl flex-shrink-0 flex items-center justify-center ${
                    ach.unlocked ? 'bg-amber-500/15' : 'bg-slate-200 dark:bg-neutral-800'
                  }`}>
                    {ach.icon}
                  </div>

                  <div>
                    <span className="text-xs font-black block">{ach.title}</span>
                    <p className="text-[10px] text-slate-500 dark:text-neutral-450 mt-1">{ach.description}</p>
                    <g className="flex items-center gap-1.5 mt-2 font-bold text-[10px]">
                      {ach.unlocked ? (
                        <>
                          <span className="text-amber-500 flex items-center gap-0.5"><Award className="h-3 w-3" /> ¡Desbloqueado!</span>
                          <span className="text-slate-400">•</span>
                        </>
                      ) : (
                        <span className="text-slate-400 flex items-center gap-0.5">Pendiente</span>
                      )}
                      <span className={ach.unlocked ? 'text-amber-600' : 'text-slate-400'}>+{ach.points} pts</span>
                    </g>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB CONTENT: LEARN HABITS LESSONS */}
      {activeTab === 'learn' && (
        <div className="space-y-4 max-w-3xl mx-auto animate-slide-up">
          <div className="flex items-center gap-3 bg-gradient-to-r from-orange-500/10 to-amber-500/10 p-5 rounded-2xl border border-orange-500/15 mb-2">
            <BookOpen className="h-8 w-8 text-orange-500" />
            <div>
              <h3 className="text-base font-extrabold text-slate-800 dark:text-neutral-100">Manual Científico de Formación de Hábitos</h3>
              <p className="text-xs text-slate-500 dark:text-neutral-400">Educa tu cerebro para actuar sin esfuerzo. Revisa módulos interactivos y descubre la ingeniería que rige tu voluntad.</p>
            </div>
          </div>

          <div className="space-y-3.5">
            {lessons.map((lesson, idx) => {
              const isExpanded = expandedArticle === idx;
              return (
                <div 
                  key={idx} 
                  className="bg-white dark:bg-neutral-800 rounded-xl border border-slate-100 dark:border-neutral-700 overflow-hidden shadow-sm"
                >
                  <button 
                    onClick={() => setExpandedArticle(isExpanded ? null : idx)}
                    className="w-full px-5 py-4 text-left flex items-center justify-between hover:bg-slate-55/40 dark:hover:bg-neutral-750 transition-all cursor-pointer"
                  >
                    <div>
                      <h4 className="text-sm font-extrabold text-slate-800 dark:text-neutral-100">{lesson.title}</h4>
                      <p className="text-xs text-slate-400 mt-0.5">{lesson.summary}</p>
                    </div>
                    {isExpanded ? <ChevronUp className="h-4.5 w-4.5 text-slate-400" /> : <ChevronDown className="h-4.5 w-4.5 text-slate-400" />}
                  </button>

                  {isExpanded && (
                    <div className="px-5 pb-5 pt-1.5 border-t border-slate-50 dark:border-neutral-700/50 text-xs text-slate-600 dark:text-neutral-300 space-y-4">
                      <p className="whitespace-pre-line leading-relaxed">{lesson.content}</p>
                      
                      <div className="bg-orange-500/10 text-orange-600 dark:text-orange-400 p-3 rounded-lg flex items-start gap-2.5 font-semibold">
                        <Star className="h-4 w-4 mt-0.5 flex-shrink-0 text-orange-500" />
                        <span>{lesson.highlight}</span>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

    </div>
  );
}
