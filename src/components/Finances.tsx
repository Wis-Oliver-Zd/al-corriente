/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  Plus, Edit2, Trash2, PiggyBank, 
  TrendingUp, TrendingDown, BookOpen, 
  ChevronDown, ChevronUp, DollarSign, 
  Filter, Search, Calendar, Tag, AlertCircle, Check
} from 'lucide-react';
import { FinancialMovement, FinancialGoal } from '../types';

interface FinancesProps {
  movements: FinancialMovement[];
  goals: FinancialGoal[];
  onAddMovement: (m: Omit<FinancialMovement, 'id'>) => void;
  onEditMovement: (id: string, m: Partial<FinancialMovement>) => void;
  onDeleteMovement: (id: string) => void;
  onAddGoal: (g: Omit<FinancialGoal, 'id'>) => void;
  onEditGoal: (id: string, g: Partial<FinancialGoal>) => void;
  onDeleteGoal: (id: string) => void;
  onAddPoints: (pts: number) => void;
}

const CATEGORIES = [
  "Alimentación",
  "Transporte",
  "Educación",
  "Salud",
  "Entretenimiento",
  "Servicios",
  "Compras",
  "Otros"
];

export default function Finances({
  movements,
  goals,
  onAddMovement,
  onEditMovement,
  onDeleteMovement,
  onAddGoal,
  onEditGoal,
  onDeleteGoal,
  onAddPoints
}: FinancesProps) {
  // Tabs: 'movements' | 'goals' | 'learn'
  const [activeTab, setActiveTab] = useState<'movements' | 'goals' | 'learn'>('movements');

  // Movement Form States
  const [isMovOpen, setIsMovOpen] = useState(false);
  const [editingMovId, setEditingMovId] = useState<string | null>(null);
  const [movForm, setMovForm] = useState({
    amount: '',
    type: 'expense' as 'income' | 'expense',
    category: 'Alimentación',
    description: '',
    date: new Date().toISOString().split('T')[0]
  });

  // Filters state
  const [searchTerm, setSearchTerm] = useState('');
  const [typeFilter, setTypeFilter] = useState<'all' | 'income' | 'expense'>('all');
  const [categoryFilter, setCategoryFilter] = useState('all');

  // Goal Form States
  const [isGoalOpen, setIsGoalOpen] = useState(false);
  const [editingGoalId, setEditingGoalId] = useState<string | null>(null);
  const [goalForm, setGoalForm] = useState({
    name: '',
    targetAmount: '',
    currentAmount: '',
    deadline: new Date(new Date().getFullYear(), new Date().getMonth() + 6, 1).toISOString().split('T')[0],
    category: 'Educación'
  });

  // Interactive deposit states
  const [depositGoalId, setDepositGoalId] = useState<string | null>(null);
  const [depositAmount, setDepositAmount] = useState('');

  // Expandable Educational Section Articles state
  const [expandedArticle, setExpandedArticle] = useState<number | null>(null);

  // Calculations
  const totalIncome = movements
    .filter(m => m.type === 'income')
    .reduce((sum, m) => sum + m.amount, 0);

  const totalExpense = movements
    .filter(m => m.type === 'expense')
    .reduce((sum, m) => sum + m.amount, 0);

  const totalBalance = totalIncome - totalExpense;
  const savingsRate = totalIncome > 0 ? ((totalIncome - totalExpense) / totalIncome) * 100 : 0;

  // Expenses categories distribution helper
  const categoryExpensesMap = movements
    .filter(m => m.type === 'expense')
    .reduce((acc, current) => {
      acc[current.category] = (acc[current.category] || 0) + current.amount;
      return acc;
    }, {} as Record<string, number>);

  const maxExpenseCategory = Object.entries(categoryExpensesMap).length > 0 
    ? Object.entries(categoryExpensesMap).sort((a,b) => b[1] - a[1])[0]
    : null;

  // Sorted and filtered movements
  const filteredMovements = movements
    .filter(m => {
      const matchSearch = m.description.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          m.category.toLowerCase().includes(searchTerm.toLowerCase());
      const matchType = typeFilter === 'all' || m.type === typeFilter;
      const matchCategory = categoryFilter === 'all' || m.category === categoryFilter;
      return matchSearch && matchType && matchCategory;
    })
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  // Form handlers
  const handleMovSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!movForm.amount || parseFloat(movForm.amount) <= 0) return;

    const data = {
      amount: parseFloat(movForm.amount),
      type: movForm.type,
      category: movForm.category,
      description: movForm.description || movForm.category,
      date: movForm.date
    };

    if (editingMovId) {
      onEditMovement(editingMovId, data);
    } else {
      onAddMovement(data);
      // Give points to user for good logging habit!
      onAddPoints(5);
    }

    // Reset
    setIsMovOpen(false);
    setEditingMovId(null);
    setMovForm({
      amount: '',
      type: 'expense',
      category: 'Alimentación',
      description: '',
      date: new Date().toISOString().split('T')[0]
    });
  };

  const handleEditMovClick = (m: FinancialMovement) => {
    setEditingMovId(m.id);
    setMovForm({
      amount: m.amount.toString(),
      type: m.type,
      category: m.category,
      description: m.description,
      date: m.date
    });
    setIsMovOpen(true);
  };

  const handleGoalSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!goalForm.name || !goalForm.targetAmount) return;

    const data = {
      name: goalForm.name,
      targetAmount: parseFloat(goalForm.targetAmount),
      currentAmount: parseFloat(goalForm.currentAmount) || 0,
      deadline: goalForm.deadline,
      category: goalForm.category
    };

    if (editingGoalId) {
      onEditGoal(editingGoalId, data);
    } else {
      onAddGoal(data);
      onAddPoints(15);
    }

    setIsGoalOpen(false);
    setEditingGoalId(null);
    setGoalForm({
      name: '',
      targetAmount: '',
      currentAmount: '',
      deadline: new Date().toISOString().split('T')[0],
      category: 'Educación'
    });
  };

  const handleEditGoalClick = (g: FinancialGoal) => {
    setEditingGoalId(g.id);
    setGoalForm({
      name: g.name,
      targetAmount: g.targetAmount.toString(),
      currentAmount: g.currentAmount.toString(),
      deadline: g.deadline,
      category: g.category
    });
    setIsGoalOpen(true);
  };

  const handleDepositSubmit = (e: React.FormEvent, goal: FinancialGoal) => {
    e.preventDefault();
    const amountVal = parseFloat(depositAmount);
    if (isNaN(amountVal) || amountVal <= 0) return;

    const updatedAmount = Math.min(goal.currentAmount + amountVal, goal.targetAmount);
    onEditGoal(goal.id, { currentAmount: updatedAmount });
    
    // Create corresponding expense movement to register as saved category or just a generic reference!
    onAddMovement({
      amount: amountVal,
      type: 'expense',
      category: 'Otros',
      description: `Aporte a meta: ${goal.name}`,
      date: new Date().toISOString().split('T')[0]
    });

    onAddPoints(10);
    setDepositGoalId(null);
    setDepositAmount('');
  };

  // Educational Hub Lessons Array
  const lessons = [
    {
      title: "1. ¿Qué es un presupuesto y cómo crearlo?",
      summary: "La base esencial para no quedarte sin dinero antes del fin de mes.",
      content: `Un presupuesto no es una limitación o jaula restrictiva; al contrario, es una herramienta de libertad que te permite saber con precisión a dónde va tu dinero antes de gastarlo.

Para armar tu primer presupuesto escolar, sigue estos pasos:
• Identifica tus ingresos: Ingresos mensuales seguros como becas, mesadas de tus padres o ingresos de trabajos de medio tiempo.
• Registra tus gastos inevitables de supervivencia: Transporte, copias académicas, renta de habitación o comidas obligatorias.
• Delimita un fondo discrecional: Cuánto puedes destinar a salidas con amigos, comidas divertidas o pasatiempos.
• Utiliza "Al Corriente" diariamente para registrar cada gasto, por más pequeño que sea. Te sorprenderá ver el volumen invertido en la cafetería.`,
      highlight: "Regla de oro: No gastes lo que no has ingresado aún."
    },
    {
      title: "2. La Regla de Presupuesto 50/30/20",
      summary: "Una guía de distribución automatizada pensada para dar estructura.",
      content: `Si no sabes cómo equilibrar tus finanzas, la regla de distribución clásica del 50/30/20 es tu mejor aliada internacional:

• 50% Necesidades Primarias: Vivienda obligada, comida básica semanal, transporte diario y deudas.
• 30% Deseos y Estilo de Vida: Salidas a comer o al cine, entretenimiento, nuevos tenis, suscripciones premium.
• 20% Ahorro e Inversión: Creación de tu fondo de emergencia de estudiante o ahorro para proyectos medianos (laptop nueva, viajes de graduación).

Adaptación recomendada de estudiante: Si tus ingresos son limitados, puedes ajustar la regla dinámicamente a un 60% Necesidades / 20% Deseos / 20% Ahorros, manteniendo intacto el ahorro para crear hábito firme desde joven.`,
      highlight: "Incluso si ahorras el 10%, el acto de persistir crea la fortaleza del mañana."
    },
    {
      title: "3. Cómo construir un Fondo de Emergencia",
      summary: "Tu escudo protector de tranquilidad contra imprevistos de salud o familiares.",
      content: `Un fondo de emergencia es una cantidad líquida guardada específicamente para solventar incidentes graves que no estaban programados en el mes, evitando caer en deudas innecesarias.

• ¿Cuán grande debe ser?: Para estudiantes, se recomienda acumular lo equivalente a 3 meses de tus gastos corrientes.
• Ejemplos de uso inmediato: Reemplazo Urgente de pantalla de tablet o laptop escolar dañada, medicamentos urgentes no previstos, pasaje imprevisto de transporte para visitar a un familiar lejano convaleciente.
• ¿Dónde ponerlo?: Siempre mantenlo en cuentas de fácil acceso pero independientes de tu tarjeta de consumo regular diario, de lo contrario podrías caer en la tentación de gastarlo.`,
      highlight: "El fondo de emergencia no se toca salvo emergencias tangibles de primer orden, nunca para compras recreativas."
    },
    {
      title: "4. Reglas básicas para invertir siendo estudiante",
      summary: "Aprovecha la herramienta más potente que tienes a tu favor: El Tiempo.",
      content: `Invertir suena complejo y técnico, pero hoy en día es accesible desde montos mínimos pequeños.

• El súper poder del Interés Compuesto: Las ganancias de tu dinero vuelven a generar más dinero con el tiempo. Diez dólares invertidos a los 18 años rinden el doble que invertidos a los 30 por el factor de capitalización continua.
• Alternativas de bajo riesgo para jóvenes: Cuentas de ahorro gubernamentales a plazos (Cetes en México, bonos en varios países, etc.) o cuentas reguladas que rindan rendimiento diario y mantengan liquidez.
• Regla primordial de las finanzas: Nunca inviertas dinero que vayas a necesitar para pagar la escuela o comida en el mes corriente. Destina una fracción del 20% de tus ahorros mensuales acumulados.`,
      highlight: "Aprender a invertir joven no se trata solo del retorno monetario primario, sino de dominar el funcionamiento de los mercados."
    },
    {
      title: "5. Cómo evitar deudas y trampas de crédito",
      summary: "Los peligros comunes de las tarjetas departamentales y los pagos a plazos sin intereses.",
      content: `La facilidad de comprar hoy y pagar después es sumamente atractiva, pero constituye un gran cuello de botella para tu futuro financiero.

• Tarjetas departamentales o universitarias: Es muy fácil rebasar tu límite de crédito. La tasa de interés suele ser desproporcionada.
• La regla de oro del uso de tarjetas de crédito: Trata tu plástico como si fuera efectivo real. No gastes dinero con crédito si no tienes el monto equivalente descansando en tu saldo líquido bancario real hoy.
• Los meses sin intereses: Pequeños pagos acumulativos parecen ridículos de forma individual, pero la suma de 5 pagos chiquitos en paralelo puede asfixiar por completo tu presupuesto mensual de estudiante.`,
      highlight: "Aprender a ser 'Totalero/a' (pagar el monto total exigido al final del corte de cobro) te evitará pagar intereses de por vida."
    },
    {
      title: "6. Consejos inteligentes de ahorro estudiantil",
      summary: "Minimizar gastos pequeños del día a día para que tu alcancía aumente rápidamente.",
      content: `Pequeños cambios acumulativos hacen una monumental diferencia estructural en tus capacidades de ahorro quincenal:

• El café y la comida rápida: Preparar tus alimentos y cargar termos de agua o café desde casa elimina los 'picos hormiga' que evaporan hasta un 35% de los presupuestos universitarios.
• Descuentos Oficiales de Estudiante: Exige descuentos preferentes en cines, transporte público oficial, suscripciones de software académico (Office, Canva, Spotify, Apple Music), museos y librerías.
• El mercado de segunda mano: Compra libros escolares usados o digitales, renta equipo especializado, o adquiere artículos de tecnología reconstruida/reparada de alta calidad con garantía.`,
      highlight: "Optimizar el consumo cotidiano no restringe la diversión, te dota de balance para disfrutar con inteligencia."
    }
  ];

  return (
    <div id="finances-module" className="space-y-6 animate-fade-in text-slate-800 dark:text-neutral-100">
      
      {/* Header visuals */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-3 border-b border-slate-100 dark:border-neutral-700/60">
        <div>
          <h2 className="text-2xl font-extrabold tracking-tight flex items-center gap-2">
            <DollarSign className="h-6 w-6 text-emerald-500 bg-emerald-500/10 p-1 rounded-lg" /> Finanzas al Corriente
          </h2>
          <p className="text-sm text-slate-500 dark:text-neutral-400 mt-1">Registra transacciones, planifica metas de mediano plazo y aprende los cimientos de la riqueza saludable.</p>
        </div>
        
        {/* Navigation tabs */}
        <div className="flex bg-slate-100 dark:bg-neutral-800 p-1 rounded-xl self-start md:self-auto">
          <button 
            onClick={() => setActiveTab('movements')}
            className={`cursor-pointer px-4 py-2 text-xs font-bold rounded-lg transition-all ${activeTab === 'movements' ? 'bg-white dark:bg-neutral-700 text-slate-800 dark:text-white shadow-sm' : 'text-slate-500 hover:text-slate-700 dark:text-neutral-400 dark:hover:text-neutral-200'}`}
          >
            Movimientos y Gastos
          </button>
          <button 
            onClick={() => setActiveTab('goals')}
            className={`cursor-pointer px-4 py-2 text-xs font-bold rounded-lg transition-all ${activeTab === 'goals' ? 'bg-white dark:bg-neutral-700 text-slate-800 dark:text-white shadow-sm' : 'text-slate-500 hover:text-slate-700 dark:text-neutral-400 dark:hover:text-neutral-200'}`}
          >
            Metas de Ahorro
          </button>
          <button 
            onClick={() => setActiveTab('learn')}
            className={`cursor-pointer px-4 py-2 text-xs font-bold rounded-lg transition-all ${activeTab === 'learn' ? 'bg-white dark:bg-neutral-700 text-slate-800 dark:text-white shadow-sm' : 'text-slate-500 hover:text-slate-700 dark:text-neutral-400 dark:hover:text-neutral-200'}`}
          >
            Aprende Finanzas 📚
          </button>
        </div>
      </div>

      {/* Primary stats widget for finances tab */}
      {activeTab !== 'learn' && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="bg-white dark:bg-neutral-800 p-5 rounded-2xl border border-slate-100 dark:border-neutral-700/60 shadow-sm">
            <span className="text-[11px] uppercase tracking-wider font-bold text-slate-400 dark:text-neutral-500">Saldo neto consolidado</span>
            <p className="text-2xl font-black mt-1 text-slate-800 dark:text-neutral-100">
              ${totalBalance.toLocaleString('es-MX', { minimumFractionDigits: 2 })}
            </p>
            <span className="text-[10px] text-slate-400 dark:text-neutral-500 mt-2 block">Diferencia neta total acumulada</span>
          </div>
          
          <div className="bg-white dark:bg-neutral-800 p-5 rounded-2xl border border-slate-100 dark:border-neutral-700/60 shadow-sm">
            <span className="text-[11px] uppercase tracking-wider font-bold text-slate-400 dark:text-neutral-500 flex items-center gap-1">
              <TrendingUp className="h-3.5 w-3.5 text-emerald-500" /> Ingresos totales
            </span>
            <p className="text-2xl font-black mt-1 text-emerald-500">
              +${totalIncome.toLocaleString('es-MX')}
            </p>
            <span className="text-[10px] text-slate-400 dark:text-neutral-500 mt-2 block">Por todo concepto este mes</span>
          </div>

          <div className="bg-white dark:bg-neutral-800 p-5 rounded-2xl border border-slate-100 dark:border-neutral-700/60 shadow-sm">
            <span className="text-[11px] uppercase tracking-wider font-bold text-slate-400 dark:text-neutral-500 flex items-center gap-1">
              <TrendingDown className="h-3.5 w-3.5 text-rose-500" /> Gastos del mes
            </span>
            <p className="text-2xl font-black mt-1 text-rose-500">
              -${totalExpense.toLocaleString('es-MX')}
            </p>
            <span className="text-[10px] text-slate-400 dark:text-neutral-500 mt-2 block">Últimos flujos de egreso registrados</span>
          </div>

          <div className="bg-white dark:bg-neutral-800 p-5 rounded-2xl border border-slate-100 dark:border-neutral-700/60 shadow-sm">
            <span className="text-[11px] uppercase tracking-wider font-bold text-slate-400 dark:text-neutral-500 flex items-center gap-1">
              <PiggyBank className="h-3.5 w-3.5 text-blue-500" /> Tasa de Ahorro
            </span>
            <p className={`text-2xl font-black mt-1 ${savingsRate >= 20 ? 'text-emerald-500' : savingsRate > 0 ? 'text-blue-500' : 'text-slate-400'}`}>
              {savingsRate > 0 ? `${savingsRate.toFixed(1)}%` : '0.0%'}
            </p>
            <span className="text-[10px] text-slate-400 dark:text-neutral-500 mt-2 block">Meta recomendada: 20% promedio</span>
          </div>
        </div>
      )}

      {/* TAB CONTENT: MOVEMENTS & HISTORY */}
      {activeTab === 'movements' && (
        <div className="space-y-6">
          <div className="flex flex-col md:flex-row gap-4 justify-between items-start md:items-center bg-slate-50 dark:bg-neutral-900/40 p-4 rounded-xl border border-slate-100 dark:border-neutral-700/50">
            <div className="flex flex-wrap gap-3 w-full md:w-auto">
              <div className="relative flex-1 md:w-60">
                <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                <input 
                  type="text" 
                  placeholder="Buscar conceptos..." 
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-9 pr-4 py-2 rounded-xl text-xs bg-white dark:bg-neutral-800 border border-slate-200 dark:border-neutral-700 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                />
              </div>

              <select 
                value={typeFilter}
                onChange={(e) => setTypeFilter(e.target.value as any)}
                className="px-3 py-2 rounded-xl text-xs bg-white dark:bg-neutral-800 border border-slate-200 dark:border-neutral-700 focus:outline-none"
              >
                <option value="all">Todo tipo</option>
                <option value="income">Ingresos</option>
                <option value="expense">Gastos</option>
              </select>

              <select 
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                className="px-3 py-2 rounded-xl text-xs bg-white dark:bg-neutral-800 border border-slate-200 dark:border-neutral-700 focus:outline-none"
              >
                <option value="all">Categorías (Todas)</option>
                {CATEGORIES.map(c => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>

            <button 
              onClick={() => {
                setEditingMovId(null);
                setMovForm({
                  amount: '',
                  type: 'expense',
                  category: 'Alimentación',
                  description: '',
                  date: new Date().toISOString().split('T')[0]
                });
                setIsMovOpen(true);
              }}
              className="px-4 py-2 bg-emerald-500 hover:bg-emerald-600 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-sm transition-all self-stretch md:self-auto cursor-pointer"
            >
              <Plus className="h-4.5 w-4.5" /> Registrar Movimiento
            </button>
          </div>

          {/* Form Modal backdrop */}
          {isMovOpen && (
            <div className="fixed inset-0 bg-slate-900/60 dark:bg-black/70 backdrop-blur-sm flex items-center justify-center p-4 z-50">
              <div className="bg-white dark:bg-neutral-800 rounded-2xl w-full max-w-md p-6 border border-slate-100 dark:border-neutral-700 shadow-xl animate-scale-in">
                <h3 className="text-base font-bold text-slate-800 dark:text-neutral-100 pb-3 border-b border-slate-100 dark:border-neutral-700">
                  {editingMovId ? "Editar Movimiento Financiero" : "Registrar Nuevo Movimiento"}
                </h3>
                
                <form onSubmit={handleMovSubmit} className="mt-4 space-y-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-500 dark:text-neutral-400 mb-1">Monto en Pesos ($)</label>
                    <div className="relative">
                      <span className="absolute left-3.5 top-2 text-slate-400 text-sm font-semibold">$</span>
                      <input 
                        type="number" 
                        step="0.01"
                        required
                        placeholder="0.00" 
                        value={movForm.amount}
                        onChange={(e) => setMovForm({ ...movForm, amount: e.target.value })}
                        className="w-full pl-8 pr-4 py-2 bg-slate-50 dark:bg-neutral-900 rounded-xl text-sm border border-slate-200 dark:border-neutral-700 text-slate-800 dark:text-neutral-100 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                        autoFocus
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-500 dark:text-neutral-400 mb-1">Tipo de Flujo</label>
                    <div className="grid grid-cols-2 gap-2">
                      <button 
                        type="button"
                        onClick={() => setMovForm({ ...movForm, type: 'expense' })}
                        className={`py-2 rounded-xl text-xs font-bold border transition-all ${movForm.type === 'expense' ? 'bg-rose-500/10 text-rose-500 border-rose-300' : 'bg-slate-50 dark:bg-neutral-950 text-slate-500 border-slate-200 dark:border-neutral-700/85'}`}
                      >
                        Gasto (-)
                      </button>
                      <button 
                        type="button"
                        onClick={() => setMovForm({ ...movForm, type: 'income' })}
                        className={`py-2 rounded-xl text-xs font-bold border transition-all ${movForm.type === 'income' ? 'bg-emerald-500/10 text-emerald-500 border-emerald-300' : 'bg-slate-50 dark:bg-neutral-950 text-slate-500 border-slate-200 dark:border-neutral-700/85'}`}
                      >
                        Ingreso (+)
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold text-slate-500 dark:text-neutral-400 mb-1">Categoría</label>
                      <select 
                        value={movForm.category}
                        onChange={(e) => setMovForm({ ...movForm, category: e.target.value })}
                        className="w-full py-2 px-3 bg-slate-50 dark:bg-neutral-900 rounded-xl text-xs border border-slate-200 dark:border-neutral-700 focus:outline-none"
                      >
                        {CATEGORIES.map(c => (
                          <option key={c} value={c}>{c}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-500 dark:text-neutral-400 mb-1">Fecha</label>
                      <input 
                        type="date" 
                        required
                        value={movForm.date}
                        onChange={(e) => setMovForm({ ...movForm, date: e.target.value })}
                        className="w-full py-2 px-3 bg-slate-50 dark:bg-neutral-900 rounded-xl text-xs border border-slate-200 dark:border-neutral-700 focus:outline-none text-slate-800 dark:text-neutral-100"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-500 dark:text-neutral-400 mb-1">Concepto / Descripción</label>
                    <input 
                      type="text" 
                      placeholder="Ej. Compra de libretas escolares o Beca académica"
                      value={movForm.description}
                      onChange={(e) => setMovForm({ ...movForm, description: e.target.value })}
                      className="w-full py-2 px-3.5 bg-slate-50 dark:bg-neutral-900 rounded-xl text-xs border border-slate-200 dark:border-neutral-700 text-slate-800 dark:text-neutral-100 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                    />
                  </div>

                  <div className="flex gap-2.5 pt-3">
                    <button 
                      type="button"
                      onClick={() => {
                        setIsMovOpen(false);
                        setEditingMovId(null);
                      }}
                      className="flex-1 py-2 rounded-xl text-xs font-bold bg-slate-100 hover:bg-slate-200 text-slate-500 dark:bg-neutral-700 dark:hover:bg-neutral-650 dark:text-neutral-300 transition-all cursor-pointer"
                    >
                      Cancelar
                    </button>
                    <button 
                      type="submit"
                      className="flex-1 py-2 rounded-xl text-xs font-bold bg-emerald-500 hover:bg-emerald-600 text-white transition-all shadow-sm cursor-pointer"
                    >
                      Guardar Movimiento
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}

          {/* Movements Listing Table/cards */}
          <div className="bg-white dark:bg-neutral-800 rounded-2xl border border-slate-100 dark:border-neutral-700/60 shadow-sm overflow-hidden">
            <div className="px-5 py-4 bg-slate-50/50 dark:bg-neutral-850 border-b border-slate-100 dark:border-neutral-750 flex items-center justify-between">
              <span className="text-xs font-bold tracking-wider text-slate-400 dark:text-neutral-550 uppercase">Historial completo</span>
              <span className="text-xs font-bold text-slate-500 dark:text-neutral-400">{filteredMovements.length} transacciones registradas</span>
            </div>

            {filteredMovements.length === 0 ? (
              <div className="p-8 text-center space-y-2">
                <AlertCircle className="h-8 w-8 text-slate-300 mx-auto" />
                <p className="text-sm font-semibold text-slate-500 dark:text-neutral-400">No se encontraron movimientos registrados</p>
                <p className="text-xs text-slate-400 dark:text-neutral-500">Prueba ajustando los filtros o registra tu primera transacción.</p>
              </div>
            ) : (
              <div className="divide-y divide-slate-100 dark:divide-neutral-700/50">
                {filteredMovements.map(m => {
                  const isIncome = m.type === 'income';
                  return (
                    <div key={m.id} className="p-4 flex items-center justify-between hover:bg-slate-50/50 dark:hover:bg-neutral-700/20 transition-all">
                      <div className="flex items-center gap-3.5 min-w-0">
                        <div className={`p-2 rounded-xl flex-shrink-0 ${isIncome ? 'bg-emerald-50 dark:bg-emerald-900/30 text-emerald-500' : 'bg-rose-50 dark:bg-rose-900/30 text-rose-500'}`}>
                          {isIncome ? <TrendingUp className="h-4.5 w-4.5" /> : <TrendingDown className="h-4.5 w-4.5" />}
                        </div>
                        <div className="min-w-0">
                          <p className="text-xs font-black text-slate-800 dark:text-neutral-100 truncate">{m.description}</p>
                          <g className="flex items-center gap-2 mt-0.5 text-[10px] text-slate-400 dark:text-neutral-500 font-semibold uppercase tracking-wider">
                            <span className="flex items-center gap-0.5"><Tag className="h-3 w-3" /> {m.category}</span>
                            <span>•</span>
                            <span className="flex items-center gap-0.5"><Calendar className="h-3 w-3" /> {m.date}</span>
                          </g>
                        </div>
                      </div>

                      <div className="flex items-center gap-4">
                        <span className={`text-sm font-black ${isIncome ? 'text-emerald-500' : 'text-slate-700 dark:text-neutral-200'}`}>
                          {isIncome ? `+$${m.amount.toLocaleString('es-MX')}` : `-$${m.amount.toLocaleString('es-MX')}`}
                        </span>
                        
                        <div className="flex items-center gap-1">
                          <button 
                            onClick={() => handleEditMovClick(m)}
                            className="p-1.5 hover:bg-slate-100 dark:hover:bg-neutral-700 text-slate-400 hover:text-slate-600 dark:hover:text-neutral-300 rounded"
                            title="Editar"
                          >
                            <Edit2 className="h-3.5 w-3.5" />
                          </button>
                          <button 
                            onClick={() => onDeleteMovement(m.id)}
                            className="p-1.5 hover:bg-rose-50 dark:hover:bg-rose-900/40 text-slate-400 hover:text-rose-500 rounded"
                            title="Eliminar"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB CONTENT: TARGET GOALS SAVINGS */}
      {activeTab === 'goals' && (
        <div className="space-y-6">
          <div className="flex justify-between items-center bg-slate-50 dark:bg-neutral-900/40 p-4 rounded-xl border border-slate-100 dark:border-neutral-700/50">
            <div>
              <h3 className="text-sm font-bold">Tus metas financieras agregadas</h3>
              <p className="text-xs text-slate-400 dark:text-neutral-500 mt-1">Suma capital poco a poco a tus propósitos importantes.</p>
            </div>
            
            <button 
              onClick={() => {
                setEditingGoalId(null);
                setGoalForm({
                  name: '',
                  targetAmount: '',
                  currentAmount: '',
                  deadline: new Date(new Date().getFullYear(), new Date().getMonth() + 6, 1).toISOString().split('T')[0],
                  category: 'Educación'
                });
                setIsGoalOpen(true);
              }}
              className="px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-xl text-xs font-bold flex items-center gap-1 shadow-sm transition-all cursor-pointer"
            >
              <Plus className="h-4 w-4" /> Crear Nueva Meta
            </button>
          </div>

          {/* Form Modal backdrop goal */}
          {isGoalOpen && (
            <div className="fixed inset-0 bg-slate-900/60 dark:bg-black/70 backdrop-blur-sm flex items-center justify-center p-4 z-50">
              <div className="bg-white dark:bg-neutral-800 rounded-2xl w-full max-w-md p-6 border border-slate-100 dark:border-neutral-700 shadow-xl animate-scale-in">
                <h3 className="text-base font-bold text-slate-800 dark:text-neutral-100 pb-3 border-b border-slate-100 dark:border-neutral-700">
                  {editingGoalId ? "Editar Meta de Ahorro" : "Establecer Nueva Meta de Ahorro"}
                </h3>
                
                <form onSubmit={handleGoalSubmit} className="mt-4 space-y-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-500 dark:text-neutral-400 mb-1">Nombre de la Meta</label>
                    <input 
                      type="text" 
                      required
                      placeholder="Ej. MacBook escolar o Fondo de Viaje"
                      value={goalForm.name}
                      onChange={(e) => setGoalForm({ ...goalForm, name: e.target.value })}
                      className="w-full py-2 px-3.5 bg-slate-50 dark:bg-neutral-900 rounded-xl text-xs border border-slate-200 dark:border-neutral-700 text-slate-800 dark:text-neutral-100 focus:outline-none focus:ring-1 focus:ring-blue-500"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold text-slate-500 dark:text-neutral-400 mb-1">Meta a acumular ($)</label>
                      <input 
                        type="number" 
                        required
                        placeholder="10000"
                        value={goalForm.targetAmount}
                        onChange={(e) => setGoalForm({ ...goalForm, targetAmount: e.target.value })}
                        className="w-full py-2 px-3.5 bg-slate-50 dark:bg-neutral-900 rounded-xl text-xs border border-slate-200 dark:border-neutral-700 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-500 dark:text-neutral-400 mb-1">Capital inicial ya guardado</label>
                      <input 
                        type="number" 
                        placeholder="0"
                        value={goalForm.currentAmount}
                        onChange={(e) => setGoalForm({ ...goalForm, currentAmount: e.target.value })}
                        className="w-full py-2 px-3.5 bg-slate-50 dark:bg-neutral-900 rounded-xl text-xs border border-slate-200 dark:border-neutral-700 focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold text-slate-500 dark:text-neutral-400 mb-1">Categoría asignada</label>
                      <select 
                        value={goalForm.category}
                        onChange={(e) => setGoalForm({ ...goalForm, category: e.target.value })}
                        className="w-full py-2 px-3 bg-slate-50 dark:bg-neutral-900 rounded-xl text-xs border border-slate-200 dark:border-neutral-700 focus:outline-none"
                      >
                        {CATEGORIES.map(c => (
                          <option key={c} value={c}>{c}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-500 dark:text-neutral-400 mb-1">Fecha Límite</label>
                      <input 
                        type="date" 
                        required
                        value={goalForm.deadline}
                        onChange={(e) => setGoalForm({ ...goalForm, deadline: e.target.value })}
                        className="w-full py-2 px-3 bg-slate-50 dark:bg-neutral-900 rounded-xl text-xs border border-slate-200 dark:border-neutral-700 focus:outline-none text-slate-800 dark:text-neutral-100"
                      />
                    </div>
                  </div>

                  <div className="flex gap-2.5 pt-3">
                    <button 
                      type="button"
                      onClick={() => {
                        setIsGoalOpen(false);
                        setEditingGoalId(null);
                      }}
                      className="flex-1 py-2 rounded-xl text-xs font-bold bg-slate-100 hover:bg-slate-200 text-slate-500 dark:bg-neutral-700 dark:hover:bg-neutral-650 dark:text-neutral-300 transition-all cursor-pointer"
                    >
                      Cancelar
                    </button>
                    <button 
                      type="submit"
                      className="flex-1 py-2 rounded-xl text-xs font-bold bg-blue-500 hover:bg-blue-600 text-white transition-all shadow-sm cursor-pointer"
                    >
                      Confirmar Meta
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}

          {/* Goals catalog layout list */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {goals.length === 0 ? (
              <div className="col-span-full bg-white dark:bg-neutral-800 p-8 rounded-2xl border border-slate-100 dark:border-neutral-700 text-center space-y-2 flat-shadow">
                <PiggyBank className="h-10 w-10 text-slate-300 mx-auto" />
                <p className="text-sm font-semibold text-slate-500 dark:text-neutral-400">¿No tienes metas planeadas?</p>
                <p className="text-xs text-slate-400 dark:text-neutral-500">Crea tu primer propósito de ahorro escolar para dar seguimiento visual.</p>
              </div>
            ) : (
              goals.map(g => {
                const percentage = Math.round((g.currentAmount / g.targetAmount) * 100);
                const remaining = g.targetAmount - g.currentAmount;
                const dateParts = g.deadline.split('-');
                const formattedDate = dateParts.length === 3 ? `${dateParts[2]}/${dateParts[1]}/${dateParts[0]}` : g.deadline;

                return (
                  <div key={g.id} className="bg-white dark:bg-neutral-800 p-5 rounded-2xl border border-slate-100 dark:border-neutral-700/60 shadow-sm flex flex-col justify-between">
                    <div>
                      <div className="flex justify-between items-start">
                        <div>
                          <g className="inline-block bg-blue-50 dark:bg-blue-900/30 text-blue-500 text-[9px] font-extrabold px-2 py-0.5 rounded-md uppercase tracking-wider">
                            {g.category}
                          </g>
                          <h4 className="text-sm font-black text-slate-800 dark:text-neutral-100 mt-1">{g.name}</h4>
                        </div>
                        <div className="flex gap-1.5">
                          <button 
                            onClick={() => handleEditGoalClick(g)}
                            className="p-1 hover:bg-slate-150 dark:hover:bg-neutral-700 rounded text-slate-400 hover:text-slate-600"
                          >
                            <Edit2 className="h-3.5 w-3.5" />
                          </button>
                          <button 
                            onClick={() => onDeleteGoal(g.id)}
                            className="p-1 hover:bg-rose-50 dark:hover:bg-rose-900/30 rounded text-slate-400 hover:text-rose-500"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>

                      {/* Percent counters */}
                      <div className="flex items-baseline justify-between mt-4">
                        <span className="text-[10px] font-bold text-slate-400">Progreso acumulado</span>
                        <span className="text-xs font-black text-blue-500">{percentage}%</span>
                      </div>

                      {/* Modern progress indicator */}
                      <div className="w-full bg-slate-100 dark:bg-neutral-700 rounded-full h-2.5 mt-1.5 overflow-hidden">
                        <div 
                          className="bg-blue-500 h-2.5 rounded-full transition-all duration-500"
                          style={{ width: `${Math.min(percentage, 100)}%` }}
                        ></div>
                      </div>

                      {/* Raw figures */}
                      <div className="grid grid-cols-2 gap-2 mt-4 text-xs">
                        <div>
                          <span className="text-slate-400 block text-[9px] uppercase tracking-wide">Ahorrado</span>
                          <span className="font-extrabold text-slate-700 dark:text-neutral-200">${g.currentAmount}</span>
                        </div>
                        <div className="text-right">
                          <span className="text-slate-400 block text-[9px] uppercase tracking-wide">Objetivo</span>
                          <span className="font-extrabold text-slate-700 dark:text-neutral-200">${g.targetAmount}</span>
                        </div>
                      </div>
                    </div>

                    <div className="pt-4 mt-4 border-t border-slate-100 dark:border-neutral-700/50 flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
                      <span className="text-[10px] text-slate-400 flex items-center gap-1">
                        <Calendar className="h-3 w-3" /> Límite: {formattedDate}
                      </span>

                      {depositGoalId === g.id ? (
                        <form 
                          onSubmit={(e) => handleDepositSubmit(e, g)} 
                          className="flex items-center gap-1.5 w-full sm:w-auto"
                        >
                          <input 
                            type="number"
                            required
                            placeholder="Monto"
                            value={depositAmount}
                            onChange={(e) => setDepositAmount(e.target.value)}
                            className="px-2 py-1 bg-slate-55 dark:bg-neutral-900 border border-slate-200 dark:border-neutral-700 rounded-lg text-xs w-20 focus:outline-none"
                            autoFocus
                          />
                          <button 
                            type="submit"
                            className="bg-blue-500 text-white rounded-lg p-1 hover:bg-blue-600 transition-all cursor-pointer"
                          >
                            <Check className="h-3.5 w-3.5" />
                          </button>
                          <button 
                            onClick={() => {
                              setDepositGoalId(null);
                              setDepositAmount('');
                            }}
                            className="text-xs text-slate-400 hover:text-slate-600 px-1"
                          >
                            X
                          </button>
                        </form>
                      ) : (
                        <button 
                          onClick={() => setDepositGoalId(g.id)}
                          className="w-full sm:w-auto px-3 py-1.5 bg-blue-500/10 hover:bg-blue-500/20 text-blue-500 dark:text-blue-400 font-bold rounded-lg text-xs transition-all cursor-pointer"
                        >
                          + Aportar Capital
                        </button>
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}

      {/* TAB CONTENT: LEARN FINANCES DEEP HUB */}
      {activeTab === 'learn' && (
        <div className="space-y-4 max-w-3xl mx-auto">
          <div className="flex items-center gap-3 bg-gradient-to-r from-emerald-500/10 to-blue-500/10 p-5 rounded-2xl border border-emerald-500/15 mb-2">
            <BookOpen className="h-8 w-8 text-emerald-500" />
            <div>
              <h3 className="text-base font-extrabold text-slate-800 dark:text-neutral-100">Guía Práctica Financiera de Estudiante</h3>
              <p className="text-xs text-slate-500 dark:text-neutral-400">Domina tu relación con el dinero desde hoy. Revisa módulos interactivos redactados de forma clara y aplicable.</p>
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
                    <div className="px-5 pb-5 pt-1.5 border-t border-slate-50 dark:border-neutral-700/50 text-xs text-slate-600 dark:text-neutral-300 space-y-4 animate-slide-down">
                      <p className="whitespace-pre-line leading-relaxed">{lesson.content}</p>
                      
                      <div className="bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 p-3 rounded-lg flex items-start gap-2.5 font-semibold">
                        <AlertCircle className="h-4 w-4 mt-0.5 flex-shrink-0" />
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
