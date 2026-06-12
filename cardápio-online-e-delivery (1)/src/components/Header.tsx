/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from "react";
import { Scissors, Sun, Moon, Sparkles, LogIn, LogOut, ShieldAlert, CalendarRange, UserCheck } from "lucide-react";
import { StoreConfig } from "../types";

interface HeaderProps {
  config: StoreConfig;
  isAdmin: boolean;
  onToggleAdmin: () => void;
  showCustomerPortal: boolean;
  onToggleCustomerPortal: () => void;
  isDarkMode: boolean;
  onToggleTheme: () => void;
  customerName?: string;
  onLogoutCustomer: () => void;
}

export function Header({
  config,
  isAdmin,
  onToggleAdmin,
  showCustomerPortal,
  onToggleCustomerPortal,
  isDarkMode,
  onToggleTheme,
  customerName,
  onLogoutCustomer,
}: HeaderProps) {
  return (
    <header className="relative w-full overflow-hidden transition-colors duration-300 bg-white/95 dark:bg-zinc-900/95 backdrop-blur-md border-b border-stone-200/80 dark:border-zinc-800/80 sticky top-0 z-40" id="main-header">
      <div className="max-w-6xl mx-auto px-4 py-3.5 flex items-center justify-between" id="header-inner">
        
        {/* Brand Logo and Title */}
        <div 
          className="flex items-center gap-3 cursor-pointer select-none" 
          onClick={() => {
            if (isAdmin) onToggleAdmin();
            if (showCustomerPortal) onToggleCustomerPortal();
          }}
          id="header-brand"
        >
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-amber-500 to-yellow-400 p-0.5 flex items-center justify-center shadow-md shadow-amber-500/10">
            <div className="w-full h-full bg-zinc-950 rounded-[10px] flex items-center justify-center text-amber-400">
              <Scissors className="w-5 h-5 stroke-[2.2]" />
            </div>
          </div>
          <div>
            <h1 className="text-base sm:text-lg font-black tracking-tight text-stone-900 dark:text-zinc-50 flex items-center gap-1">
              {config.name || "L'Étoile Studio"}
              <Sparkles className="w-3.5 h-3.5 text-amber-500 animate-pulse hidden sm:inline" />
            </h1>
            <p className="text-[10px] text-stone-400 dark:text-zinc-500 font-medium font-sans uppercase tracking-widest leading-none mt-0.5">
              Portal de Agendamento Online
            </p>
          </div>
        </div>

        {/* Action Triggers */}
        <div className="flex items-center gap-2 sm:gap-3" id="header-actions">
          
          {/* Dark Mode Switcher */}
          <button
            onClick={onToggleTheme}
            className="w-9 h-9 flex items-center justify-center rounded-xl transition bg-stone-100 hover:bg-stone-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-stone-700 dark:text-zinc-200 border border-stone-200/50 dark:border-zinc-700/50 cursor-pointer"
            title="Alterar Tema Claro/Escuro"
            id="theme-toggler"
          >
            {isDarkMode ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-zinc-650" />}
          </button>

          {/* Customer Portal Button */}
          {customerName ? (
            <div className="flex items-center gap-2" id="customer-identity-pill">
              <button
                onClick={onToggleCustomerPortal}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold border transition cursor-pointer ${
                  showCustomerPortal
                    ? "bg-amber-500 text-zinc-950 border-amber-500 shadow-sm"
                    : "bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20 hover:bg-amber-500/15"
                }`}
                id="header-user-portal"
              >
                <UserCheck className="w-3.5 h-3.5 shrink-0" />
                <span className="max-w-[70px] sm:max-w-[120px] truncate">Olá, {customerName}!</span>
              </button>
              
              <button 
                onClick={onLogoutCustomer}
                className="p-1.5 text-stone-400 hover:text-rose-500 dark:text-zinc-500 dark:hover:text-rose-400 rounded-lg hover:bg-stone-100 dark:hover:bg-zinc-800 cursor-pointer"
                title="Sair da Conta"
                id="header-user-logout"
              >
                <LogOut className="w-3.5 h-3.5" />
              </button>
            </div>
          ) : (
            <button
              onClick={onToggleCustomerPortal}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold border transition cursor-pointer ${
                showCustomerPortal
                  ? "bg-stone-900 border-stone-900 text-white dark:bg-white dark:border-white dark:text-zinc-950"
                  : "bg-white border-stone-200 hover:bg-stone-50 text-stone-700 dark:bg-zinc-850 dark:border-zinc-750 dark:text-zinc-200 dark:hover:bg-zinc-800"
              }`}
              id="header-portal-signin"
            >
              <CalendarRange className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Meus Agendamentos</span>
            </button>
          )}

          {/* Separator */}
          <span className="h-6 w-px bg-stone-200 dark:bg-zinc-800 hidden sm:inline" />

          {/* Back-Office Admin Button */}
          <button
            onClick={onToggleAdmin}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold border transition cursor-pointer ${
              isAdmin
                ? "bg-rose-500 text-white border-rose-500 shadow-md shadow-rose-500/15"
                : "bg-stone-900 border-stone-900 text-white hover:bg-stone-850 dark:bg-zinc-800 dark:border-zinc-750 dark:text-zinc-100 dark:hover:bg-zinc-750"
            }`}
            id="admin-panel-switch"
          >
            <ShieldAlert className="w-3.5 h-3.5.5 shrink-0 text-amber-400" />
            <span>{isAdmin ? "Sair do Painel" : "Painel Gestor"}</span>
          </button>

        </div>
      </div>
    </header>
  );
}
