/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface FinancialMovement {
  id: string;
  amount: number;
  type: 'income' | 'expense';
  category: string;
  description: string;
  date: string; // YYYY-MM-DD
}

export interface FinancialGoal {
  id: string;
  name: string;
  targetAmount: number;
  currentAmount: number;
  deadline: string; // YYYY-MM-DD
  category: string;
}

export interface Habit {
  id: string;
  name: string;
  category: string;
  streak: number;
  completions: string[]; // List of YYYY-MM-DD strings when completed
  createdAt: string;
}

export interface Task {
  id: string;
  title: string;
  description: string;
  subject: string;
  dueDate: string; // YYYY-MM-DD
  priority: 'high' | 'medium' | 'low';
  status: 'pending' | 'in_progress' | 'completed';
}

export interface UserProfile {
  name: string;
  avatar: string;
  points: number;
  level: number;
  notificationsEnabled: boolean;
}

export interface Achievement {
  id: string;
  title: string;
  description: string;
  unlockedAt?: string;
  icon: string;
  points: number;
  unlocked: boolean;
}
