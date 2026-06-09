/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { 
  User, Shield, Smartphone, 
  Trash2, RefreshCw, Sun, Moon, 
  Settings as LucideSettings, AlertTriangle, 
  CheckCircle2, Star, Save
} from 'lucide-react';
import { UserProfile } from '../types';

interface SettingsProps {
  profile: UserProfile;
  theme: 'light' | 'dark';
  onUpdateProfile: (p: Partial<UserProfile>) => void;
  onThemeToggle: () => void;
  onResetData: () => void;
  onReloadMockData: () => void;
  onAddPoints: (points: number) => void;
}

const AVATAR_POOL = ["🦊", "🐸", "🎓", "💼", "🥑", "🚀", "🍕", "🐯", "🐱", "🐶"];

export default function Settings({
  profile,
  theme,
  onUpdateProfile,
  onThemeToggle,
  onResetData,
  onReloadMockData,
  onAddPoints
}: SettingsProps) {
  const handleNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    onUpdateProfile({ name: e.target.value });
  };

  const handleAvatarSelect = (emoji: string) => {
    onUpdateProfile({ avatar: emoji });
    onAddPoints(5); // points for updating details
  };

  const toggleNotifications = () => {
    onUpdateProfile({ notificationsEnabled: !profile.notificationsEnabled });
  };

  return (
    <div id="settings-module" className="max-w-2xl mx-auto space-y-6 animate-fade-in text-slate-800 dark:text-neutral-100">
      
      {/* Header */}
      <div className="pb-3 border-b border-slate-100 dark:border-neutral-700/60">
        <h2 className="text-2xl font-extrabold tracking-tight flex items-center gap-2">
          <LucideSettings className="h-6 w-6 text-slate-500 bg-slate-100 dark:bg-neutral-800 p-1 rounded-lg" /> Configuración General
        </h2>
        <p className="text-sm text-slate-500 dark:text-neutral-400 mt-1">Personaliza tu perfil de estudiante, ajusta las variables visuales del tema y mantén la soberanía de tu base de datos local.</p>
      </div>

      {/* Profile Section Card */}
      <div className="bg-white dark:bg-neutral-800 p-6 rounded-2xl border border-slate-100 dark:border-neutral-700/60 shadow-sm space-y-5">
        <h3 className="text-sm font-black uppercase text-slate-400 dark:text-neutral-500 tracking-wider flex items-center gap-2">
          <User className="h-4.5 w-4.5" /> Perfil del Estudiante
        </h3>

        <div className="flex flex-col sm:flex-row gap-5 items-start sm:items-center">
          {/* Avatar display frame */}
          <div className="h-20 w-20 rounded-2xl bg-slate-50 border border-slate-100 dark:bg-neutral-900/60 dark:border-neutral-700 overflow-hidden flex items-center justify-center text-4xl shadow-xs self-center sm:self-auto">
            {profile.avatar}
          </div>

          <div className="space-y-4 flex-1 w-full">
            <div>
              <label className="block text-xs font-bold text-slate-500 dark:text-neutral-400 mb-1">Nombre de Usuario Al Corriente</label>
              <input 
                type="text" 
                value={profile.name}
                onChange={handleNameChange}
                className="w-full py-2 px-3.5 bg-slate-50 dark:bg-neutral-900 rounded-xl text-sm border border-slate-200 dark:border-neutral-700 focus:outline-none focus:ring-1 focus:ring-blue-500 text-slate-800 dark:text-neutral-100 font-semibold"
              />
            </div>
            
            {/* Avatar emojis choice list */}
            <div>
              <label className="block text-xs font-bold text-slate-500 dark:text-neutral-400 mb-1.5">Elige tu Avatar Emoji</label>
              <div className="flex flex-wrap gap-2">
                {AVATAR_POOL.map((emo) => (
                  <button
                    key={emo}
                    onClick={() => handleAvatarSelect(emo)}
                    className={`h-9 w-9 rounded-xl text-lg flex items-center justify-center transition-all border cursor-pointer ${
                      profile.avatar === emo 
                        ? 'bg-blue-500/10 border-blue-400 scale-105' 
                        : 'bg-slate-50 hover:bg-slate-100 border-transparent dark:bg-neutral-900 dark:hover:bg-neutral-750'
                    }`}
                  >
                    {emo}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

 

      {/* Database control cards */}
      <div className="bg-white dark:bg-neutral-800 p-6 rounded-2xl border border-slate-100 dark:border-neutral-700/60 shadow-sm space-y-4">
        <h3 className="text-sm font-black text-rose-500 uppercase tracking-wider flex items-center gap-2">
          <AlertTriangle className="h-4.5 w-4.5" /> Zona de Seguridad de Datos
        </h3>
        <p className="text-xs text-slate-450 leading-relaxed">
          Nuestra aplicación funciona enteramente en tu ordenador local empleando LocalStorage. Eres soberano/a absoluto/a de la base de datos de Al Corriente.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4.5 pt-2">
          <button
            onClick={onReloadMockData}
            className="cursor-pointer p-4 bg-blue-500/10 hover:bg-blue-500/15 text-blue-500 border border-blue-200/40 rounded-xl text-xs font-bold flex flex-col items-center justify-center gap-2 transition-all group text-center"
          >
            <RefreshCw className="h-5 w-5 group-hover:rotate-180 transition-transform duration-500 text-blue-500" />
            <div>
              <span className="block">Restaurar Datos Demonstrativos</span>
              <span className="text-[10px] text-blue-400 font-semibold block mt-0.5">Sobrescribe con un catálogo escolar completo de ejemplo</span>
            </div>
          </button>

          <button
            onClick={onResetData}
            className="cursor-pointer p-4 bg-rose-500/10 hover:bg-rose-500/15 text-rose-500 border border-rose-200/40 rounded-xl text-xs font-bold flex flex-col items-center justify-center gap-2 transition-all text-center"
          >
            <Trash2 className="h-5 w-5 text-rose-500" />
            <div>
              <span className="block">Borrado Absoluto Base de Datos</span>
              <span className="text-[10px] text-rose-400 font-semibold block mt-0.5">Vacía balances, metas, tareas y borra todo avance permanentemente</span>
            </div>
          </button>
        </div>
      </div>

      {/* Future roadmap card integrations */}
      <div className="bg-slate-50 dark:bg-neutral-900/65 border border-slate-150 p-5 rounded-2xl space-y-1 bg-opacity-70">
        <span className="text-[9px] bg-emerald-500/10 text-emerald-600 font-bold px-2 py-0.5 rounded-full inline-block">TODO EN ORDEN QUERIDO ESTUDIANTE</span>
        <h4 className="text-xs font-black text-slate-700 dark:text-neutral-300 mt-1 flex items-center gap-1.5">
          <CheckCircle2 className="h-4 w-4 text-emerald-500" />
        </h4>
        <p className="text-[11px] text-slate-450 leading-relaxed">
          
        </p>
      </div>

    </div>
  );
}
