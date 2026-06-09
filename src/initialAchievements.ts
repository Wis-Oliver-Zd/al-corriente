/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Achievement } from './types';

export const initialAchievements: Achievement[] = [
  {
    id: "ach-1",
    title: "Primer Gasto/Ingreso",
    description: "Registraste tu primer movimiento en la bitácora financiera.",
    icon: "💵",
    points: 15,
    unlocked: true
  },
  {
    id: "ach-2",
    title: "Soberanía del Presupuesto",
    description: "Alcanza un historial firme de más de 5 transacciones registradas.",
    icon: "📈",
    points: 30,
    unlocked: true
  },
  {
    id: "ach-3",
    title: "Ahorrador de Excelencia",
    description: "Estableciste tu primer propósito de ahorro formal de largo plazo.",
    icon: "🐷",
    points: 25,
    unlocked: true
  },
  {
    id: "ach-4",
    title: "Héroe de la Voluntad",
    description: "Marcaste completado tu primer hábito saludable del día.",
    icon: "🔥",
    points: 15,
    unlocked: false
  },
  {
    id: "ach-5",
    title: "Maestría en Constancia",
    description: "Suma un acumulado histórico de 15 hábitos completados exitosamente.",
    icon: "🧠",
    points: 40,
    unlocked: false
  },
  {
    id: "ach-6",
    title: "Estudiante al Corriente",
    description: "Completaste tu primera tarea escolar o examen calendarizado.",
    icon: "🎓",
    points: 30,
    unlocked: true
  },
  {
    id: "ach-7",
    title: "Cazador de Estrellas",
    description: "Alcanza acumulado histórico superior a 250 puntos de hábito de estudiante.",
    icon: "⭐",
    points: 50,
    unlocked: false
  }
];
