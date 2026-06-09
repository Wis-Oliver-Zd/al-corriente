/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  Plus, Edit2, Trash2, Calendar, 
  Search, Filter, CheckCircle, Clock, 
  Circle, HelpCircle, Layers, Star,
  AlertCircle, ChevronRight, ChevronLeft
} from 'lucide-react';
import { Task } from '../types';

interface TasksProps {
  tasks: Task[];
  onAddTask: (t: Omit<Task, 'id'>) => void;
  onEditTask: (id: string, t: Partial<Task>) => void;
  onDeleteTask: (id: string) => void;
  onAddPoints: (points: number) => void;
}

export default function Tasks({
  tasks,
  onAddTask,
  onEditTask,
  onDeleteTask,
  onAddPoints
}: TasksProps) {
  // Filters & layout state
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'pending' | 'in_progress' | 'completed'>('all');
  const [priorityFilter, setPriorityFilter] = useState<'all' | 'high' | 'medium' | 'low'>('all');
  const [selectedSubject, setSelectedSubject] = useState('all');
  const [selectedCalendarDate, setSelectedCalendarDate] = useState<string | null>(null);

  // Task form model
  const [isTaskOpen, setIsTaskOpen] = useState(false);
  const [editingTaskId, setEditingTaskId] = useState<string | null>(null);
  const [taskForm, setTaskForm] = useState({
    title: '',
    description: '',
    subject: '',
    dueDate: new Date().toISOString().split('T')[0],
    priority: 'medium' as 'high' | 'medium' | 'low',
    status: 'pending' as 'pending' | 'in_progress' | 'completed'
  });

  // Calendar month selection
  const [currentMonth, setCurrentMonth] = useState(new Date(2026, 5, 1)); // Default June 2026 for student context

  // List of unique subjects
  const subjects = ['all', ...Array.from(new Set(tasks.map(t => t.subject))).filter(Boolean)];

  // Form submit handler
  const handleTaskSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!taskForm.title || !taskForm.subject) return;

    const data = {
      title: taskForm.title,
      description: taskForm.description,
      subject: taskForm.subject,
      dueDate: taskForm.dueDate,
      priority: taskForm.priority,
      status: taskForm.status
    };

    if (editingTaskId) {
      onEditTask(editingTaskId, data);
    } else {
      onAddTask(data);
      // Gaining point bonos on school productivity!
      onAddPoints(20);
    }

    setIsTaskOpen(false);
    setEditingTaskId(null);
    setTaskForm({
      title: '',
      description: '',
      subject: '',
      dueDate: new Date().toISOString().split('T')[0],
      priority: 'medium',
      status: 'pending'
    });
  };

  const handleEditTaskClick = (t: Task) => {
    setEditingTaskId(t.id);
    setTaskForm({
      title: t.title,
      description: t.description,
      subject: t.subject,
      dueDate: t.dueDate,
      priority: t.priority,
      status: t.status
    });
    setIsTaskOpen(true);
  };

  const handleToggleCompleted = (t: Task) => {
    const isNowCompleted = t.status !== 'completed';
    const newStatus = isNowCompleted ? 'completed' : 'pending';
    onEditTask(t.id, { status: newStatus as any });
    
    if (isNowCompleted) {
      onAddPoints(30); // Great rewards for finishing homework!
    } else {
      onAddPoints(-30);
    }
  };

  // List filtering
  const filteredTasks = tasks.filter(t => {
    const matchSearch = t.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
                        t.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
                        t.subject.toLowerCase().includes(searchTerm.toLowerCase());
    const matchStatus = statusFilter === 'all' || t.status === statusFilter;
    const matchPriority = priorityFilter === 'all' || t.priority === priorityFilter;
    const matchSubject = selectedSubject === 'all' || t.subject === selectedSubject;
    const matchDate = selectedCalendarDate === null || t.dueDate === selectedCalendarDate;

    return matchSearch && matchStatus && matchPriority && matchSubject && matchDate;
  });

  // Calendar Days generator
  const getDaysInMonth = () => {
    const year = currentMonth.getFullYear();
    const month = currentMonth.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);

    const daysCount = lastDay.getDate();
    // Week starts Sunday (0) to Saturday (6). Let's map so Monday is start (0) or Sunday (0) is fine.
    const startOffset = firstDay.getDay(); 

    const cells = [];
    
    // Previous month padding cells
    for (let i = 0; i < startOffset; i++) {
      cells.push({ prevMonth: true, num: "" });
    }

    // Actual month active days
    for (let i = 1; i <= daysCount; i++) {
      const monthStr = (month + 1).toString().padStart(2, '0');
      const dayStr = i.toString().padStart(2, '0');
      const fullDateStr = `${year}-${monthStr}-${dayStr}`;
      
      const dayTasks = tasks.filter(t => t.dueDate === fullDateStr);
      cells.push({
        prevMonth: false,
        num: i,
        dateStr: fullDateStr,
        dayTasks
      });
    }

    return cells;
  };

  const calendarMonthDays = getDaysInMonth();
  const monthName = currentMonth.toLocaleDateString('es-ES', { month: 'long', year: 'numeric' });

  const changeMonth = (offset: number) => {
    setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() + offset, 1));
    setSelectedCalendarDate(null);
  };

  return (
    <div id="tasks-module" className="space-y-6 animate-fade-in text-slate-800 dark:text-neutral-100">
      
      {/* Header and top view controllers */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-3 border-b border-slate-100 dark:border-neutral-700/60">
        <div>
          <h2 className="text-2xl font-extrabold tracking-tight flex items-center gap-2">
            <Layers className="h-6 w-6 text-blue-500 bg-blue-500/10 p-1 rounded-lg" /> Tareas Académicas
          </h2>
          <p className="text-sm text-slate-500 dark:text-neutral-400 mt-1">Mantente al corriente con tus asignaturas escolares. Administra reportes, proyectos, prácticas y exámenes.</p>
        </div>

        <button 
          onClick={() => {
            setEditingTaskId(null);
            setTaskForm({
              title: '',
              description: '',
              subject: '',
              dueDate: new Date().toISOString().split('T')[0],
              priority: 'medium',
              status: 'pending'
            });
            setIsTaskOpen(true);
          }}
          className="px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-sm transition-all self-start cursor-pointer"
        >
          <Plus className="h-4.5 w-4.5" /> Registrar Tarea Académica
        </button>
      </div>

      {/* Task Modal backdrop */}
      {isTaskOpen && (
        <div className="fixed inset-0 bg-slate-900/60 dark:bg-black/70 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-white dark:bg-neutral-800 rounded-2xl w-full max-w-md p-6 border border-slate-100 dark:border-neutral-700 shadow-xl animate-scale-in">
            <h3 className="text-base font-bold text-slate-800 dark:text-neutral-100 pb-3 border-b border-slate-100 dark:border-neutral-700">
              {editingTaskId ? "Editar Tarea" : "Crear Nueva Tarea Escolar"}
            </h3>

            <form onSubmit={handleTaskSubmit} className="mt-4 space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-500 dark:text-neutral-400 mb-1">Título de la Actividad</label>
                <input 
                  type="text" 
                  required
                  placeholder="Ej. Ensayo de Macroeconomía, Tarea de Cálculo..."
                  value={taskForm.title}
                  onChange={(e) => setTaskForm({ ...taskForm, title: e.target.value })}
                  className="w-full py-2.5 px-3.5 bg-slate-50 dark:bg-neutral-900 rounded-xl text-xs border border-slate-200 dark:border-neutral-700 text-slate-800 dark:text-neutral-100 focus:outline-none focus:ring-1 focus:ring-blue-500"
                  autoFocus
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 dark:text-neutral-400 mb-1">Materia / Asignatura</label>
                <input 
                  type="text" 
                  required
                  placeholder="Ej. Métodos Numéricos, Auditoría..."
                  value={taskForm.subject}
                  onChange={(e) => setTaskForm({ ...taskForm, subject: e.target.value })}
                  className="w-full py-2 px-3.5 bg-slate-50 dark:bg-neutral-900 rounded-xl text-xs border border-slate-200 dark:border-neutral-700 text-slate-800 dark:text-neutral-100 focus:outline-none focus:ring-1 focus:ring-blue-500"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-bold text-slate-500 dark:text-neutral-400 mb-1">Fecha de entrega</label>
                  <input 
                    type="date" 
                    required
                    value={taskForm.dueDate}
                    onChange={(e) => setTaskForm({ ...taskForm, dueDate: e.target.value })}
                    className="w-full py-2 px-3 bg-slate-50 dark:bg-neutral-900 rounded-xl text-xs border border-slate-200 dark:border-neutral-700 focus:outline-none text-slate-805 dark:text-neutral-100"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-500 dark:text-neutral-400 mb-1">Prioridad Escolar</label>
                  <select 
                    value={taskForm.priority}
                    onChange={(e) => setTaskForm({ ...taskForm, priority: e.target.value as any })}
                    className="w-full py-2 px-3 bg-slate-50 dark:bg-neutral-900 rounded-xl text-xs border border-slate-200 dark:border-neutral-700 focus:outline-none"
                  >
                    <option value="high">Prioridad Alta (Examen, Entrega final)</option>
                    <option value="medium">Prioridad Media (Práctica regular)</option>
                    <option value="low">Prioridad Baja (Lectura de consulta)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 dark:text-neutral-400 mb-1">Estado del Progreso</label>
                <div className="grid grid-cols-3 gap-2">
                  {(['pending', 'in_progress', 'completed'] as const).map((st) => (
                    <button 
                      key={st}
                      type="button"
                      onClick={() => setTaskForm({ ...taskForm, status: st })}
                      className={`py-2 rounded-xl text-[10px] uppercase font-bold border transition-all cursor-pointer ${
                        taskForm.status === st 
                          ? 'bg-blue-500/10 text-blue-500 border-blue-400' 
                          : 'bg-slate-50 dark:bg-neutral-950 text-slate-400 border-slate-200 dark:border-neutral-700/85'
                      }`}
                    >
                      {st === 'pending' ? 'Pendiente' : st === 'in_progress' ? 'En Progreso' : 'Terminada'}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 dark:text-neutral-400 mb-1">Descripción de la Tarea / Apuntes</label>
                <textarea 
                  placeholder="Agrega notas de lo que te falta completar o requerimientos grupales..."
                  rows={2}
                  value={taskForm.description}
                  onChange={(e) => setTaskForm({ ...taskForm, description: e.target.value })}
                  className="w-full py-2 px-3.5 bg-slate-50 dark:bg-neutral-900 rounded-xl text-xs border border-slate-200 dark:border-neutral-700 text-slate-800 dark:text-neutral-100 focus:outline-none focus:ring-1 focus:ring-blue-500"
                />
              </div>

              <div className="flex gap-2.5 pt-2">
                <button 
                  type="button"
                  onClick={() => {
                    setIsTaskOpen(false);
                    setEditingTaskId(null);
                  }}
                  className="flex-1 py-2 rounded-xl text-xs font-bold bg-slate-100 hover:bg-slate-200 text-slate-500 dark:bg-neutral-700 dark:hover:bg-neutral-650 dark:text-neutral-300 transition-all cursor-pointer"
                >
                  Cancelar
                </button>
                <button 
                  type="submit"
                  className="flex-1 py-2 rounded-xl text-xs font-bold bg-blue-500 hover:bg-blue-600 text-white transition-all shadow-sm cursor-pointer"
                >
                  {editingTaskId ? "Guardar Cambios" : "Establecer Tarea"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Main Interface: Dual Column Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* LEFT COLUMN: FILTERS AND MASTER TASKS LISTING */}
        <div className="lg:col-span-2 space-y-4">
          
          {/* Quick Stats Summary bar */}
          <div className="grid grid-cols-3 gap-3">
            <div className="bg-slate-50 dark:bg-neutral-800 p-4 rounded-xl border border-slate-100 dark:border-neutral-750 flex items-center gap-3.5">
              <div className="p-2 bg-rose-50 dark:bg-rose-900/20 text-rose-500 rounded-xl">
                <AlertCircle className="h-4.5 w-4.5" />
              </div>
              <div>
                <span className="text-[10px] text-slate-400 dark:text-neutral-500 font-bold uppercase block">Prioridad Alta</span>
                <span className="text-sm font-extrabold">{tasks.filter(t => t.priority === 'high' && t.status !== 'completed').length} pendientes</span>
              </div>
            </div>

            <div className="bg-slate-50 dark:bg-neutral-800 p-4 rounded-xl border border-slate-100 dark:border-neutral-750 flex items-center gap-3.5">
              <div className="p-2 bg-amber-50 dark:bg-amber-900/20 text-amber-500 rounded-xl">
                <Clock className="h-4.5 w-4.5" />
              </div>
              <div>
                <span className="text-[10px] text-slate-400 dark:text-neutral-500 font-bold uppercase block">En progreso</span>
                <span className="text-sm font-extrabold">{tasks.filter(t => t.status === 'in_progress').length} hoy</span>
              </div>
            </div>

            <div className="bg-slate-50 dark:bg-neutral-800 p-4 rounded-xl border border-slate-100 dark:border-neutral-750 flex items-center gap-3.5">
              <div className="p-2 bg-emerald-50 dark:bg-emerald-900/20 text-emerald-500 rounded-xl">
                <CheckCircle className="h-4.5 w-4.5" />
              </div>
              <div>
                <span className="text-[10px] text-slate-400 dark:text-neutral-500 font-bold uppercase block">Entregas listos</span>
                <span className="text-sm font-extrabold">{tasks.filter(t => t.status === 'completed').length} escolares</span>
              </div>
            </div>
          </div>

          {/* Filtering Control Bar */}
          <div className="flex flex-col sm:flex-row gap-3.5 bg-slate-50/50 dark:bg-neutral-900/40 p-4 rounded-2xl border border-slate-100 dark:border-neutral-700/50">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
              <input 
                type="text" 
                placeholder="Buscar tareas, apuntes o materias..." 
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-9 pr-4 py-2 rounded-xl text-xs bg-white dark:bg-neutral-800 border border-slate-200 dark:border-neutral-700 focus:outline-none focus:ring-1 focus:ring-blue-500 text-slate-800 dark:text-neutral-100"
              />
            </div>

            <div className="flex flex-wrap gap-2">
              <select 
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value as any)}
                className="px-3 py-2 rounded-xl text-xs bg-white dark:bg-neutral-800 border border-slate-200 dark:border-neutral-700 focus:outline-none shrink-0"
              >
                <option value="all">Estatus (Todos)</option>
                <option value="pending">Pendientes</option>
                <option value="in_progress">En Progreso</option>
                <option value="completed">Completadas</option>
              </select>

              <select 
                value={priorityFilter}
                onChange={(e) => setPriorityFilter(e.target.value as any)}
                className="px-3 py-2 rounded-xl text-xs bg-white dark:bg-neutral-800 border border-slate-200 dark:border-neutral-700 focus:outline-none shrink-0"
              >
                <option value="all">Prioridades (Todas)</option>
                <option value="high">Prioridad Alta</option>
                <option value="medium">Prioridad Media</option>
                <option value="low">Prioridad Baja</option>
              </select>

              <select 
                value={selectedSubject}
                onChange={(e) => setSelectedSubject(e.target.value)}
                className="px-3 py-2 rounded-xl text-xs bg-white dark:bg-neutral-800 border border-slate-200 dark:border-neutral-700 focus:outline-none shrink-0"
              >
                <option value="all">Materias (Todas)</option>
                {subjects.filter(s => s !== 'all').map(sub => (
                  <option key={sub} value={sub}>{sub}</option>
                ))}
              </select>

              {selectedCalendarDate && (
                <button 
                  onClick={() => setSelectedCalendarDate(null)}
                  className="px-2.5 py-1.5 bg-blue-500/10 hover:bg-blue-500/20 text-blue-500 rounded-xl text-xs font-bold transition-all cursor-pointer"
                >
                  Limpiar Fecha
                </button>
              )}
            </div>
          </div>

          {/* Master Tasks Cards Map */}
          {filteredTasks.length === 0 ? (
            <div className="bg-white dark:bg-neutral-800 rounded-2xl border border-slate-100 dark:border-neutral-700 p-8 text-center space-y-2.5 shadow-sm">
              <Calendar className="h-10 w-10 text-slate-350 mx-auto" />
              <p className="text-sm font-semibold text-slate-500 dark:text-neutral-400">¿No hay tareas escolares para esta selección?</p>
              <p className="text-xs text-slate-400 dark:text-neutral-500">Prueba cambiando los filtros o agenda una nueva asignación pendiente.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 animate-scale-in">
              {filteredTasks.map(t => {
                const isCompleted = t.status === 'completed';
                const daysLeft = Math.ceil((new Date(t.dueDate).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24));
                
                return (
                  <div 
                    key={t.id} 
                    className={`p-4 rounded-2xl border flex flex-col justify-between transition-all ${
                      isCompleted 
                        ? 'bg-slate-50/50 dark:bg-neutral-800/40 border-slate-100 dark:border-neutral-750/50 opacity-80' 
                        : 'bg-white dark:bg-neutral-800 border-slate-200/50 dark:border-neutral-700/60 shadow-xs hover:border-blue-200 dark:hover:border-neutral-600'
                    }`}
                  >
                    <div>
                      {/* Top Header info */}
                      <div className="flex justify-between items-start gap-2">
                        <div className="min-w-0">
                          <span className="text-[10px] font-black uppercase tracking-wider text-blue-500 bg-blue-100/50 dark:bg-blue-900/30 px-2 py-0.5 rounded-md inline-block max-w-[150px] truncate">
                            {t.subject}
                          </span>
                          <h4 className={`text-sm font-black mt-1.5 text-slate-800 dark:text-neutral-100 truncate ${isCompleted ? 'line-through text-slate-400 dark:text-neutral-500' : ''}`}>
                            {t.title}
                          </h4>
                        </div>
                        <button 
                          onClick={() => handleToggleCompleted(t)}
                          className={`flex-shrink-0 cursor-pointer w-6 h-6 rounded-lg border flex items-center justify-center transition-all ${
                            isCompleted 
                              ? 'bg-blue-500 border-blue-500 text-white' 
                              : 'bg-white dark:bg-neutral-700 border-slate-300 dark:border-neutral-600 text-transparent hover:border-blue-400 hover:text-blue-300'
                          }`}
                        >
                          <CheckCircle className="h-4.5 w-4.5" />
                        </button>
                      </div>

                      {/* Middle description */}
                      <p className={`text-xs text-slate-500 dark:text-neutral-400 mt-2 line-clamp-2 leading-relaxed ${isCompleted ? 'text-slate-400 dark:text-neutral-550' : ''}`}>
                        {t.description || "Sin descripción adicional de la entrega escolar."}
                      </p>
                    </div>

                    <div className="mt-4 pt-3.5 border-t border-slate-100 dark:border-neutral-700/50 flex items-center justify-between">
                      {/* Left Priority indicators */}
                      <div className="flex items-center gap-1.5 font-bold uppercase text-[9px]">
                        <span className={`block w-1.5 h-1.5 rounded-full ${
                          t.priority === 'high' ? 'bg-rose-500' : t.priority === 'medium' ? 'bg-amber-400' : 'bg-emerald-400'
                        }`} />
                        <span className={t.priority === 'high' ? 'text-rose-500' : t.priority === 'medium' ? 'text-amber-500' : 'text-emerald-500'}>
                          {t.priority === 'high' ? 'Alta' : t.priority === 'medium' ? 'Media' : 'Baja'}
                        </span>
                      </div>

                      {/* Right Dates indicators */}
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] text-slate-400 dark:text-neutral-500 flex items-center gap-0.5 font-semibold">
                          <Calendar className="h-3 w-3" /> {t.dueDate}
                        </span>

                        {!isCompleted && (
                          <span className={`text-[10px] font-black px-1.5 py-0.5 rounded-md ${
                            daysLeft <= 1 
                              ? 'bg-rose-500/10 text-rose-500 animate-pulse' 
                              : daysLeft <= 3 
                              ? 'bg-amber-500/10 text-amber-500' 
                              : 'bg-slate-100 text-slate-500 dark:bg-neutral-700 dark:text-neutral-400'
                          }`}>
                            {daysLeft === 0 ? "¡Hoy entrega!" : daysLeft === 1 ? "Mañana" : `Faltan ${daysLeft} d`}
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Footer Actions buttons */}
                    <div className="flex justify-end gap-1.5 mt-3 pt-2">
                      <button 
                        onClick={() => handleEditTaskClick(t)}
                        className="p-1 px-2.5 rounded-lg text-xs font-bold hover:bg-slate-100 dark:hover:bg-neutral-700 text-slate-400 hover:text-slate-600 transition-all"
                      >
                        Editar
                      </button>
                      <button 
                        onClick={() => onDeleteTask(t.id)}
                        className="p-1 px-2.5 rounded-lg text-xs font-bold hover:bg-rose-50 dark:hover:bg-rose-900/15 text-slate-400 hover:text-rose-500 transition-all"
                      >
                        Eliminar
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* RIGHT COLUMN: MONTHLY ACADEMIC CALENDAR */}
        <div className="space-y-4">
          <div className="bg-white dark:bg-neutral-800 p-5 rounded-2xl border border-slate-100 dark:border-neutral-700/60 shadow-sm">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-neutral-700 pb-3 mb-4">
              <span className="text-xs font-black uppercase text-slate-400 tracking-wider">Planificador de Entregas</span>
              
              <div className="flex items-center gap-1.5 text-slate-500">
                <button onClick={() => changeMonth(-1)} className="p-1 hover:bg-slate-100 dark:hover:bg-neutral-700 rounded-lg cursor-pointer">
                  <ChevronLeft className="h-4.5 w-4.5" />
                </button>
                <button onClick={() => changeMonth(1)} className="p-1 hover:bg-slate-100 dark:hover:bg-neutral-700 rounded-lg cursor-pointer">
                  <ChevronRight className="h-4.5 w-4.5" />
                </button>
              </div>
            </div>

            {/* active Month text label */}
            <h3 className="text-sm font-extrabold capitalize text-slate-700 dark:text-neutral-200 text-center mb-4">
              {monthName}
            </h3>

            {/* Week Headers */}
            <div className="grid grid-cols-7 gap-1 text-center text-slate-400 font-bold text-[10px] mb-2.5">
              <span>DO</span>
              <span>LU</span>
              <span>MA</span>
              <span>MI</span>
              <span>JU</span>
              <span>VI</span>
              <span>SÁ</span>
            </div>

            {/* Grid Cells mapping */}
            <div className="grid grid-cols-7 gap-1">
              {calendarMonthDays.map((cell, idx) => {
                if (cell.prevMonth) {
                  return <div key={idx} className="h-9 rounded-lg" />; // empty padding cell
                }

                const dateStr = cell.dateStr || "";
                const isSelected = selectedCalendarDate === dateStr;
                const activeTasksCount = cell.dayTasks?.filter(t => t.status !== 'completed').length || 0;
                const hasHighPriority = cell.dayTasks?.some(t => t.priority === 'high' && t.status !== 'completed');

                return (
                  <button 
                    key={idx} 
                    onClick={() => {
                      if (isSelected) {
                        setSelectedCalendarDate(null);
                      } else {
                        setSelectedCalendarDate(dateStr);
                      }
                    }}
                    className={`cursor-pointer h-9 rounded-lg relative flex flex-col items-center justify-center text-xs font-bold transition-all border ${
                      isSelected 
                        ? 'bg-blue-500 text-white border-blue-500 shadow-sm ring-1 ring-blue-400' 
                        : activeTasksCount > 0 
                        ? 'bg-blue-50/70 border-blue-100/50 text-blue-600 dark:bg-blue-900/30 dark:border-blue-900/40 dark:text-blue-300' 
                        : 'bg-slate-50 dark:bg-neutral-900/60 border-transparent text-slate-600 dark:text-neutral-400 hover:border-slate-200 dark:hover:border-neutral-750'
                    }`}
                  >
                    <span>{cell.num}</span>

                    {/* Dot metrics trackers */}
                    {activeTasksCount > 0 && !isSelected && (
                      <span className={`absolute bottom-1 block w-1.5 h-1.5 rounded-full ${
                        hasHighPriority ? 'bg-rose-500 animate-pulse' : 'bg-blue-400'
                      }`} />
                    )}
                  </button>
                );
              })}
            </div>

            {selectedCalendarDate && (
              <div className="mt-4 p-3.5 bg-blue-500/10 border border-blue-500/20 text-xs rounded-xl flex items-center justify-between text-blue-600 dark:text-blue-400">
                <span className="font-bold flex items-center gap-1">
                  <Calendar className="h-3.5 w-3.5" /> Filtrando fecha: {selectedCalendarDate}
                </span>
                <button 
                  onClick={() => setSelectedCalendarDate(null)}
                  className="font-extrabold text-[10px] uppercase underline cursor-pointer"
                >
                  Ver todo
                </button>
              </div>
            )}
          </div>

          <div className="bg-gradient-to-tr from-blue-500/10 via-slate-50/50 to-transparent p-4 rounded-xl border border-blue-500/10 text-xs">
            <span className="font-extrabold text-blue-600 dark:text-blue-400 flex items-center gap-1.5">
              <Star className="h-4 w-4" /> Tip de Planificación:
            </span>
            <p className="text-slate-500 dark:text-neutral-400 mt-1">Completa tareas escolares para ganar un gran bono de +30 puntos hacia tu siguiente nivel estudiantil en Al Corriente.</p>
          </div>
        </div>

      </div>

    </div>
  );
}
