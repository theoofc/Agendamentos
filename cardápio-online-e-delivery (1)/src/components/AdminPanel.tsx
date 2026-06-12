/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { 
  TrendingUp, Coins, Users, Scissors, Database, CalendarClock, CalendarX, 
  BarChart3, PlusCircle, Trash2, Settings, Key, Award, Clock, Lock, 
  Unlock, Mail, Phone, ChevronRight, CheckSquare, Square, RefreshCw
} from "lucide-react";
import { Service, Professional, BlockedDate, DashboardStats, Category } from "../types";

interface AdminPanelProps {
  products: any[]; // mapped as services
  categories: Category[];
  config: any;
  onRefreshData: () => void;
  onClose: () => void;
}

export function AdminPanel({
  products,
  categories,
  config,
  onRefreshData,
  onClose
}: AdminPanelProps) {
  // Authentication states
  const [isAuthenticated, setIsAuthenticated] = useState(() => {
    const saved = sessionStorage.getItem("admin-authed");
    return saved === "true";
  });
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loginError, setLoginError] = useState("");
  const [loggingIn, setLoggingIn] = useState(false);

  // Stats loaded from fetch
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loadingStats, setLoadingStats] = useState(false);
  const [adminTab, setAdminTab] = useState<"dashboard" | "professionals" | "services" | "blocks" | "customers">("dashboard");

  // Operational states (Lists populated from server)
  const [servicesList, setServicesList] = useState<Service[]>([]);
  const [professionalsList, setProfessionalsList] = useState<Professional[]>([]);
  const [blockedDatesList, setBlockedDatesList] = useState<BlockedDate[]>([]);
  const [customersList, setCustomersList] = useState<any[]>([]);

  // Form states - Service creation
  const [newSvcName, setNewSvcName] = useState("");
  const [newSvcPrice, setNewSvcPrice] = useState("");
  const [newSvcDuration, setNewSvcDuration] = useState("");
  const [newSvcDesc, setNewSvcDesc] = useState("");
  const [newSvcCategory, setNewSvcCategory] = useState("");
  const [newSvcImage, setNewSvcImage] = useState("");

  // Form states - Professional creation
  const [newProfName, setNewProfName] = useState("");
  const [newProfRole, setNewProfRole] = useState("");
  const [newProfBio, setNewProfBio] = useState("");
  const [newProfAvatar, setNewProfAvatar] = useState("");
  const [newProfServices, setNewProfServices] = useState<string[]>([]);

  // Form states - Block dates creation
  const [newBlockDate, setNewBlockDate] = useState("");
  const [newBlockReason, setNewBlockReason] = useState("");

  useEffect(() => {
    if (isAuthenticated) {
      loadStats();
      loadAllResourceLists();
    }
  }, [isAuthenticated]);

  const loadStats = async () => {
    setLoadingStats(true);
    try {
      const res = await fetch("/api/admin/stats", {
        headers: { "Authorization": "Bearer admin-token-123" }
      });
      if (res.ok) {
        const data = await res.json();
        setStats(data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingStats(false);
    }
  };

  const loadAllResourceLists = async () => {
    try {
      // 1. Services
      const sRes = await fetch("/api/services");
      const sData = await sRes.json();
      setServicesList(sData);

      // 2. Professionals
      const pRes = await fetch("/api/professionals");
      const pData = await pRes.json();
      setProfessionalsList(pData);

      // 3. Blocked dates
      const bRes = await fetch("/api/blocked-dates");
      const bData = await bRes.json();
      setBlockedDatesList(bData);

      // 4. Customers profiles
      const cRes = await fetch("/api/customers", {
        headers: { "Authorization": "Bearer admin-token-123" }
      });
      const cData = await cRes.json();
      setCustomersList(cData);
    } catch (err) {
      console.error("Error loading resources:", err);
    }
  };

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoggingIn(true);
    setLoginError("");

    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password })
      });

      const data = await res.json();
      if (res.ok && data.success) {
        sessionStorage.setItem("admin-authed", "true");
        setIsAuthenticated(true);
        onRefreshData();
      } else {
        setLoginError(data.error || "Acesso negado. Credenciais inválidas.");
      }
    } catch (err) {
      setLoginError("Erro de comunicação com o servidor.");
    } finally {
      setLoggingIn(false);
    }
  };

  const handleLogout = () => {
    sessionStorage.removeItem("admin-authed");
    setIsAuthenticated(false);
  };

  // SERVICES CRUD OPERATION
  const handleCreateService = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSvcName || !newSvcPrice || !newSvcDuration || !newSvcCategory) {
      alert("Preencha todos os campos obrigatórios da ficha do serviço!");
      return;
    }

    try {
      const res = await fetch("/api/services", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": "Bearer admin-token-123"
        },
        body: JSON.stringify({
          name: newSvcName,
          price: Number(newSvcPrice),
          durationMinutes: Number(newSvcDuration),
          description: newSvcDesc,
          categoryId: newSvcCategory,
          image: newSvcImage
        })
      });

      if (res.ok) {
        // Reset states
        setNewSvcName("");
        setNewSvcPrice("");
        setNewSvcDuration("");
        setNewSvcDesc("");
        setNewSvcCategory("");
        setNewSvcImage("");
        loadAllResourceLists();
        loadStats();
        onRefreshData();
        alert("Serviço adicionado à grade com sucesso!");
      }
    } catch (err) {
      alert("Não foi possível salvar o novo serviço.");
    }
  };

  const handleDeleteService = async (id: string) => {
    if (!confirm("Remover este serviço definitivamente da grade?")) return;
    try {
      const res = await fetch(`/api/services/${id}`, {
        method: "DELETE",
        headers: { "Authorization": "Bearer admin-token-123" }
      });
      if (res.ok) {
        loadAllResourceLists();
        onRefreshData();
      }
    } catch (e) {
      alert("Erro ao excluir.");
    }
  };

  // PROFESSIONALS CRUD OPERATION
  const handleToggleProfServiceSelection = (svcId: string) => {
    setNewProfServices(prev => 
      prev.includes(svcId) ? prev.filter(id => id !== svcId) : [...prev, svcId]
    );
  };

  const handleCreateProfessional = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newProfName || !newProfRole) {
      alert("Informe Nome e Cargo do profissional!");
      return;
    }

    try {
      const res = await fetch("/api/professionals", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": "Bearer admin-token-123"
        },
        body: JSON.stringify({
          name: newProfName,
          role: newProfRole,
          bio: newProfBio,
          avatar: newProfAvatar,
          servicesHandled: newProfServices
        })
      });

      if (res.ok) {
        setNewProfName("");
        setNewProfRole("");
        setNewProfBio("");
        setNewProfAvatar("");
        setNewProfServices([]);
        loadAllResourceLists();
        onRefreshData();
        alert("Especialista adicionado com sucesso!");
      }
    } catch (e) {
      alert("Erro ao salvar.");
    }
  };

  const handleDeleteProf = async (id: string) => {
    if (!confirm("Remover este profissional do time?")) return;
    try {
      const res = await fetch(`/api/professionals/${id}`, {
        method: "DELETE",
        headers: { "Authorization": "Bearer admin-token-123" }
      });
      if (res.ok) {
        loadAllResourceLists();
        onRefreshData();
      }
    } catch (e) {
      alert("Erro ao arquivar profissional.");
    }
  };

  // BLOCK DATES CRUD OPERATION
  const handleCreateBlockDate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newBlockDate || !newBlockReason) {
      alert("Preencha data e a justificativado bloqueio.");
      return;
    }

    try {
      const res = await fetch("/api/blocked-dates", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": "Bearer admin-token-123"
        },
        body: JSON.stringify({
          date: newBlockDate,
          reason: newBlockReason,
          allDay: true
        })
      });

      if (res.ok) {
        setNewBlockDate("");
        setNewBlockReason("");
        loadAllResourceLists();
        alert("Data bloqueada com sucesso! Nenhum cliente conseguirá reservar este dia.");
      }
    } catch (e) {
      alert("Erro ao salvar o bloqueio.");
    }
  };

  const handleDeleteBlockDate = async (id: string) => {
    if (!confirm("Remover o bloqueio desta data?")) return;
    try {
      const res = await fetch(`/api/blocked-dates/${id}`, {
        method: "DELETE",
        headers: { "Authorization": "Bearer admin-token-123" }
      });
      if (res.ok) {
        loadAllResourceLists();
      }
    } catch (e) {
      alert("Erro ao remover recesso.");
    }
  };

  // AUTHENTICATION LOGIN BOX DISPLAY
  if (!isAuthenticated) {
    return (
      <section className="py-16 px-4 max-w-sm mx-auto" id="admin-login-holder">
        <div className="bg-white dark:bg-zinc-900 border border-stone-200 dark:border-zinc-805 shadow-2xl p-7 rounded-3xl text-center space-y-6 animate-fade-in" id="admin-login-card">
          <div className="w-12 h-12 bg-rose-500/15 text-rose-500 rounded-2xl flex items-center justify-center mx-auto border border-rose-500/20 shadow-md">
            <Key className="w-6 h-6 stroke-[2.2]" />
          </div>

          <div>
            <h3 className="font-extrabold text-stone-900 dark:text-zinc-50 text-lg tracking-tight">Painel Gestor</h3>
            <p className="text-xxs text-stone-500 dark:text-zinc-400 mt-1 uppercase tracking-widest font-bold">Acesso Administrativo Restrito</p>
          </div>

          <form onSubmit={handleLoginSubmit} className="space-y-4 text-left" id="admin-form">
            <div>
              <label className="block text-[10px] uppercase font-bold text-stone-400 tracking-wider mb-1">Usuário de Acesso</label>
              <input
                type="text"
                required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Ex: admin"
                className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-stone-200 dark:border-zinc-800 bg-stone-50 dark:bg-zinc-850 text-stone-900 dark:text-zinc-50 focus:outline-none focus:border-rose-500 font-medium"
                id="admin-username-input"
              />
            </div>

            <div>
              <label className="block text-[10px] uppercase font-bold text-stone-400 tracking-wider mb-1">Senha de Entrada</label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Dica: Use 123"
                className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-stone-200 dark:border-zinc-800 bg-stone-50 dark:bg-zinc-850 text-stone-900 dark:text-zinc-50 focus:outline-none focus:border-rose-500 font-mono"
                id="admin-password-input"
              />
            </div>

            {loginError && (
              <p className="text-xxs font-bold text-rose-500 leading-normal" id="admin-login-error">
                ⚠️ {loginError}
              </p>
            )}

            <button
              type="submit"
              disabled={loggingIn}
              className="w-full py-2.5 bg-zinc-950 text-white dark:bg-white dark:text-zinc-950 font-black rounded-xl text-xs uppercase tracking-wider transition duration-150 scale-100 hover:scale-[1.01] cursor-pointer cursor-pointers shadow"
              id="admin-submit-btn"
            >
              {loggingIn ? "Efetuando Login..." : "Entrar no Sistema"}
            </button>
          </form>

          <p className="text-[10px] text-zinc-500">
            Acesso padronizado de desenvolvedor permitido: (<strong>admin</strong> | <strong>123</strong>)
          </p>
        </div>
      </section>
    );
  }

  return (
    <section className="py-6 px-4 max-w-6xl mx-auto space-y-6 animate-fade-in" id="admin-console">
      
      {/* Upper header section */}
      <div className="bg-white dark:bg-zinc-900 rounded-3xl border border-stone-200/80 dark:border-zinc-855 p-5 flex flex-col sm:flex-row justify-between items-center gap-3 shadow-sm" id="admin-header-dock">
        <div className="text-left" id="admin-intro">
          <h2 className="font-black text-stone-900 dark:text-zinc-50 text-lg tracking-tight flex items-center gap-2">
            ⚙️ Console de Controle Operacional
            <span className="bg-rose-500/10 text-rose-500 border border-rose-500/20 text-[9px] font-bold uppercase tracking-widest px-2.5 py-0.5 rounded-md">
              Modo Administrador
            </span>
          </h2>
          <p className="text-xs text-stone-400 dark:text-zinc-500 mt-1">Status e controle geral de L'Étoile Studio e equipe visagista.</p>
        </div>

        <div className="flex gap-2" id="admin-header-actions">
          <button 
            onClick={loadStats} 
            className="p-2 text-stone-400 hover:text-stone-900 dark:text-zinc-400 dark:hover:text-zinc-100 bg-stone-50 dark:bg-zinc-800 border dark:border-zinc-700/50 rounded-xl cursor-pointer"
            title="Sincronizar Métricas"
          >
            <RefreshCw className={`w-4 h-4 ${loadingStats ? 'animate-spin' : ''}`} />
          </button>
          <button
            onClick={handleLogout}
            className="px-4 py-2 bg-rose-50 hover:bg-rose-100 text-rose-600 dark:bg-rose-950/15 dark:hover:bg-rose-950/30 rounded-xl text-xs font-bold cursor-pointer"
          >
            Sair Administração
          </button>
        </div>
      </div>

      {/* Numerical Metrics Grid Row */}
      {stats && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4" id="stats-dashboard-grid">
          
          <div className="bg-white dark:bg-zinc-900 border border-stone-200/60 dark:border-zinc-850 p-4.5 rounded-2xl shadow-sm text-left relative overflow-hidden" id="metric-monthly-rev">
            <div className="w-9 h-9 bg-emerald-500/10 text-emerald-600 rounded-xl flex items-center justify-center border border-emerald-500/15">
              <Coins className="w-5 h-5" />
            </div>
            <p className="text-[10px] uppercase font-bold text-stone-400 tracking-wider mt-3">Receita Mensal Estimada</p>
            <h3 className="text-xl sm:text-2xl font-black text-stone-900 dark:text-zinc-50 tracking-tighter mt-1 font-mono">
              R$ {stats.monthlyRevenue.toFixed(2)}
            </h3>
            <span className="text-[9px] text-emerald-500 font-bold flex items-center gap-0.5 mt-1 font-sans">
              ★ 100% faturamento real
            </span>
          </div>

          <div className="bg-white dark:bg-zinc-900 border border-stone-200/60 dark:border-zinc-850 p-4.5 rounded-2xl shadow-sm text-left relative overflow-hidden" id="metric-total-appt">
            <div className="w-9 h-9 bg-amber-500/10 text-amber-500 rounded-xl flex items-center justify-center border border-amber-500/15">
              <CalendarClock className="w-5 h-5" />
            </div>
            <p className="text-[10px] uppercase font-bold text-stone-400 tracking-wider mt-3">Agendamentos Totais</p>
            <h3 className="text-xl sm:text-2xl font-black text-stone-900 dark:text-zinc-50 tracking-tighter mt-1 font-mono">
              {stats.totalBookings}
            </h3>
            <span className="text-[9px] text-amber-500 font-bold flex items-center gap-0.5 mt-1 font-sans">
              🕒 {stats.pendingBookingsCount} por processar
            </span>
          </div>

          <div className="bg-white dark:bg-zinc-900 border border-stone-200/60 dark:border-zinc-850 p-4.5 rounded-2xl shadow-sm text-left relative overflow-hidden" id="metric-total-clients">
            <div className="w-9 h-9 bg-sky-500/10 text-sky-500 rounded-xl flex items-center justify-center border border-sky-500/15">
              <Users className="w-5 h-5" />
            </div>
            <p className="text-[10px] uppercase font-bold text-stone-400 tracking-wider mt-3">Clientes Cadastrados</p>
            <h3 className="text-xl sm:text-2xl font-black text-stone-900 dark:text-zinc-50 tracking-tighter mt-1 font-mono">
              {stats.totalClients}
            </h3>
            <span className="text-[9px] text-sky-500 font-bold flex items-center gap-0.5 mt-1 font-sans">
              ✓ Clientes integrados
            </span>
          </div>

          <div className="bg-white dark:bg-zinc-900 border border-stone-200/60 dark:border-zinc-850 p-4.5 rounded-2xl shadow-sm text-left relative overflow-hidden" id="metric-segment-type">
            <div className="w-9 h-9 bg-rose-500/10 text-rose-500 rounded-xl flex items-center justify-center border border-rose-500/15">
              <Scissors className="w-5 h-5" />
            </div>
            <p className="text-[10px] uppercase font-bold text-stone-400 tracking-wider mt-3">Plataforma Ativa</p>
            <h3 className="text-xs sm:text-sm font-black text-stone-900 dark:text-zinc-50 tracking-wide mt-2 font-sans truncate">
              {config.segment || "Visagismo Estúdio"}
            </h3>
            <span className="text-[9px] text-rose-500 font-black mt-1 uppercase tracking-wide flex items-center gap-0.5">
              ● ATIVA & CONFIRMADA
            </span>
          </div>

        </div>
      )}

      {/* Tab Select Navigation bar */}
      <div className="border-b border-stone-250 dark:border-zinc-800 flex gap-1.5 overflow-x-auto no-scrollbar pb-px" id="admin-tabs">
        {[
          { key: "dashboard", label: "Dashboard Financeiro", icon: BarChart3 },
          { key: "professionals", label: "Ficha de Especialistas", icon: Award },
          { key: "services", label: "Grade de Serviços", icon: Scissors },
          { key: "blocks", label: "Bloqueio de Agenda/Recessos", icon: CalendarX },
          { key: "customers", label: "Ficha de Clientes", icon: Users }
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = adminTab === tab.key;
          return (
            <button
              key={tab.key}
              onClick={() => setAdminTab(tab.key as any)}
              className={`px-4 py-2.5 rounded-t-xl transition-all text-xs font-bold shrink-0 flex items-center gap-2 border-t border-x cursor-pointer ${
                isActive
                  ? "bg-white dark:bg-zinc-900 border-stone-200 dark:border-zinc-800 text-amber-500 border-b-2 border-b-white dark:border-b-zinc-900"
                  : "bg-transparent border-transparent text-stone-500 dark:text-zinc-400 hover:text-stone-700"
              }`}
              id={`tab-nav-${tab.key}`}
            >
              <Icon className="w-3.5 h-3.5" />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Core Dynamic Tab view content */}
      <div className="min-h-[400px]" id="tab-holder-container">
        
        {/* TAB 1: FINANCIAL GRAPHIC DASHBOARDS AND RANKINGS */}
        {adminTab === "dashboard" && stats && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 animate-fade-in" id="dashboard-tab-view">
            
            {/* Custom high fidelity Bar Timeline graph constructed purely out of responsive SVG/Tailwind */}
            <div className="lg:col-span-2 bg-white dark:bg-zinc-900 p-5 rounded-2xl border border-stone-200/60 dark:border-zinc-850 text-left space-y-4" id="revenue-graph-card">
              <div>
                <h4 className="font-extrabold text-stone-900 dark:text-zinc-100 text-sm tracking-tight uppercase tracking-wider text-[11px] text-stone-450">Histórico de Receita Diária (7 Dias passados)</h4>
                <p className="text-xxs text-stone-400 dark:text-zinc-500">Fluxo demonstrativo de caixas capturadas em tempo real.</p>
              </div>

              {/* Graphical Box */}
              <div className="h-64 flex items-end justify-between pt-6 px-4 border-b border-l border-stone-150 dark:border-zinc-850" id="weekly-svg-chart">
                {stats.bookingsByDay.map((item, index) => {
                  const maxVal = Math.max(...stats.bookingsByDay.map(b => b.revenue)) || 200;
                  const ratio = (item.revenue / maxVal) * 100;
                  return (
                    <div key={index} className="flex-1 flex flex-col items-center justify-end h-full group" id={`bar-column-${index}`}>
                      {/* Price indicator on hover */}
                      <span className="text-[9px] font-mono font-black text-emerald-600 dark:text-emerald-400 opacity-0 group-hover:opacity-100 transition-opacity mb-1 shrink-0">
                        R$ {item.revenue.toFixed(0)}
                      </span>
                      
                      {/* Bar fill element */}
                      <div 
                        className="w-8 sm:w-12 bg-gradient-to-t from-amber-500 to-amber-300 dark:from-amber-600 dark:to-yellow-400 rounded-t-lg shadow-md hover:scale-103 transition-transform" 
                        style={{ height: `${Math.max(12, ratio)}%` }}
                      />
                      
                      {/* Label under Column */}
                      <span className="text-[10px] font-bold text-stone-550 dark:text-zinc-500 mt-2 shrink-0 h-4">
                        {item.day}
                      </span>
                    </div>
                  );
                })}
              </div>
              <div className="text-xxs text-stone-400 flex items-center justify-between font-mono" id="graph-limits">
                <span>Eixo Y min: R$ 0.00</span>
                <span>Eixo Y max auto: R$ {Math.max(...stats.bookingsByDay.map(b => b.revenue)).toFixed(2)}</span>
              </div>
            </div>

            {/* Right column: Best requested services */}
            <div className="bg-white dark:bg-zinc-900 p-5 rounded-2xl border border-stone-200/60 dark:border-zinc-850 text-left space-y-4" id="top-services-card">
              <div>
                <h4 className="font-extrabold text-stone-850 dark:text-zinc-100 text-sm tracking-tight uppercase tracking-wider text-[11px] text-stone-450">Serviços Mais Procurados</h4>
                <p className="text-xxs text-stone-400">Classificação com base na preferência consolidada.</p>
              </div>

              <div className="space-y-3.5" id="demand-ranking-list">
                {stats.topServices.length === 0 ? (
                  <p className="text-xs text-stone-450 dark:text-zinc-500">Nenhum dado de serviço disponível ainda.</p>
                ) : (
                  stats.topServices.map((svc, i) => (
                    <div key={i} className="space-y-1.5 text-xs text-left" id={`rank-line-${i}`}>
                      <div className="flex justify-between font-bold text-stone-800 dark:text-zinc-200">
                        <span className="truncate max-w-[170px]">{svc.name}</span>
                        <span className="font-mono text-amber-500">{svc.count} pedidos</span>
                      </div>
                      <div className="w-full h-2 bg-stone-100 dark:bg-zinc-950 rounded-full overflow-hidden flex" id={`progress-wrapper-${i}`}>
                        <div 
                          className="h-full bg-gradient-to-r from-amber-500 to-yellow-400 rounded-full" 
                          style={{ width: `${Math.min(100, (svc.count / stats.totalBookings) * 100)}%` }}
                        />
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

          </div>
        )}

        {/* TAB 2: PROFESSIONALS EDIT & CONTROL CREATOR */}
        {adminTab === "professionals" && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 animate-fade-in" id="professionals-view">
            
            {/* Left side: Register Form */}
            <div className="bg-white dark:bg-zinc-900 border border-stone-200/60 dark:border-zinc-850 p-5 rounded-2xl text-left shadow-sm space-y-4" id="prof-register-form-box">
              <div>
                <h4 className="font-extrabold text-stone-900 dark:text-zinc-50 text-sm tracking-tight uppercase">Cadastrar Profissional</h4>
                <p className="text-xxs text-stone-400">Insira um novo estilista, visagista ou barbeiro no time operacional.</p>
              </div>

              <form onSubmit={handleCreateProfessional} className="space-y-3" id="professionals-creation-form">
                <div>
                  <label className="block text-[10px] font-black uppercase text-stone-400">Nome Completo *</label>
                  <input
                    type="text"
                    required
                    value={newProfName}
                    onChange={(e) => setNewProfName(e.target.value)}
                    placeholder="Ex: Adriano Oliveira"
                    className="w-full text-xs p-2 rounded-lg border border-stone-200 dark:border-zinc-800 bg-stone-50 dark:bg-zinc-850 text-stone-900 dark:text-zinc-50 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-black uppercase text-stone-400">Cargo / Segmento *</label>
                  <input
                    type="text"
                    required
                    value={newProfRole}
                    onChange={(e) => setNewProfRole(e.target.value)}
                    placeholder="Ex: Barbeiro Master & Visagista"
                    className="w-full text-xs p-2 rounded-lg border border-stone-200 dark:border-zinc-800 bg-stone-50 dark:bg-zinc-850 text-stone-900 dark:text-zinc-50 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-black uppercase text-stone-400">Foto / Avatar URL (Opcional)</label>
                  <input
                    type="text"
                    value={newProfAvatar}
                    onChange={(e) => setNewProfAvatar(e.target.value)}
                    placeholder="Cole link de imagem para o rosto"
                    className="w-full text-xs p-2 rounded-lg border border-stone-200 dark:border-zinc-800 bg-stone-50 dark:bg-zinc-850 text-stone-900 dark:text-zinc-50 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-black uppercase text-stone-400">Mini Biografia</label>
                  <textarea
                    rows={2}
                    value={newProfBio}
                    onChange={(e) => setNewProfBio(e.target.value)}
                    placeholder="Qualificações profissionais..."
                    className="w-full text-xs p-2 rounded-lg border border-stone-200 dark:border-zinc-800 bg-stone-50 dark:bg-zinc-850 text-stone-900 dark:text-zinc-50 focus:outline-none resize-none"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-black uppercase text-stone-400 mb-1">Serviços que atende (Selecione)</label>
                  <div className="max-h-[140px] overflow-y-auto border border-stone-200 dark:border-zinc-805 p-2 rounded-xl bg-stone-50 dark:bg-zinc-950 space-y-1 text-xs" id="prof-services-picker">
                    {servicesList.map(s => {
                      const isChecked = newProfServices.includes(s.id);
                      return (
                        <button
                          key={s.id}
                          type="button"
                          onClick={() => handleToggleProfServiceSelection(s.id)}
                          className="flex items-center gap-2 text-left w-full py-1 border-b border-stone-150/50 dark:border-zinc-900/50"
                        >
                          {isChecked ? <CheckSquare className="w-4 h-4 text-amber-500" /> : <Square className="w-4 h-4 text-stone-400" />}
                          <span className="truncate">{s.name}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full py-2.5 bg-amber-500 text-zinc-950 font-black rounded-lg text-xs tracking-wide uppercase transition cursor-pointer"
                >
                  Registrar Especialista ✓
                </button>
              </form>
            </div>

            {/* Right side: list and actions */}
            <div className="lg:col-span-2 bg-white dark:bg-zinc-900 p-5 rounded-2xl border border-stone-200/60 dark:border-zinc-850 text-left space-y-4" id="prof-list-sec">
              <h4 className="font-extrabold text-stone-900 dark:text-zinc-50 text-sm tracking-tight uppercase">Equipe Registrada ({professionalsList.length})</h4>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5" id="admins-prof-list">
                {professionalsList.map((prof) => (
                  <div 
                    key={prof.id} 
                    className="p-3.5 bg-gray-50/50 dark:bg-zinc-950/20 rounded-xl border border-stone-100 dark:border-zinc-805 flex items-start gap-3 justify-between"
                  >
                    <div className="flex gap-3 min-w-0">
                      <img src={prof.avatar} className="w-10 h-10 rounded-xl object-cover shrink-0" />
                      <div className="min-w-0 text-left">
                        <h5 className="font-black text-xs text-stone-900 dark:text-zinc-100 truncate">{prof.name}</h5>
                        <p className="text-[10px] text-amber-500 font-bold leading-none mt-0.5 truncate">{prof.role}</p>
                        <p className="text-[10px] text-stone-400 mt-2 font-mono">ID: {prof.id}</p>
                      </div>
                    </div>

                    <button
                      onClick={() => handleDeleteProf(prof.id)}
                      className="p-1 px-1.5 text-stone-400 hover:text-rose-500 dark:text-zinc-500 transition hover:bg-stone-150/40 dark:hover:bg-zinc-800 rounded"
                      title="Excluir profissional"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>

          </div>
        )}

        {/* TAB 3: SERVICES GRADE CATALOG MANAGER */}
        {adminTab === "services" && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 animate-fade-in" id="services-view">
            
            {/* Left side: Register Service */}
            <div className="bg-white dark:bg-zinc-900 border border-stone-200/60 dark:border-zinc-850 p-5 rounded-2xl text-left shadow-sm space-y-4" id="service-register-form-box">
              <div>
                <h4 className="font-extrabold text-stone-900 dark:text-zinc-50 text-sm tracking-tight uppercase">Criar Serviço</h4>
                <p className="text-xxs text-stone-400">Insira um novo procedimento de beleza ou estética capilar com preço tabelado.</p>
              </div>

              <form onSubmit={handleCreateService} className="space-y-3" id="services-creation-form">
                <div>
                  <label className="block text-[10px] font-black uppercase text-stone-400">Nome do Procedimento *</label>
                  <input
                    type="text"
                    required
                    value={newSvcName}
                    onChange={(e) => setNewSvcName(e.target.value)}
                    placeholder="Ex: Corte Artístico Degradê"
                    className="w-full text-xs p-2 rounded-lg border border-stone-200 dark:border-zinc-800 bg-stone-50 dark:bg-zinc-850 text-stone-900 dark:text-zinc-50 focus:outline-none"
                  />
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-[10px] font-black uppercase text-stone-400">Preço (R$) *</label>
                    <input
                      type="number"
                      required
                      value={newSvcPrice}
                      onChange={(e) => setNewSvcPrice(e.target.value)}
                      placeholder="60.00"
                      className="w-full text-xs p-2 rounded-lg border border-stone-200 dark:border-zinc-800 bg-stone-50 dark:bg-zinc-850 text-stone-900 dark:text-zinc-50 focus:outline-none font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-black uppercase text-stone-400">Duração (Minutos) *</label>
                    <input
                      type="number"
                      required
                      value={newSvcDuration}
                      onChange={(e) => setNewSvcDuration(e.target.value)}
                      placeholder="45"
                      className="w-full text-xs p-2 rounded-lg border border-stone-200 dark:border-zinc-800 bg-stone-50 dark:bg-zinc-850 text-stone-900 dark:text-zinc-50 focus:outline-none font-mono"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] font-black uppercase text-stone-400">Categoria do Serviço *</label>
                  <select
                    required
                    value={newSvcCategory}
                    onChange={(e) => setNewSvcCategory(e.target.value)}
                    className="w-full text-xs p-2 rounded-lg border border-stone-200 dark:border-zinc-800 bg-stone-50 dark:bg-zinc-850 text-stone-900 dark:text-zinc-100 focus:outline-none"
                  >
                    <option value="">Selecione categoria...</option>
                    {categories.map(c => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] font-black uppercase text-stone-400">Foto Ilustrativa URL</label>
                  <input
                    type="text"
                    value={newSvcImage}
                    onChange={(e) => setNewSvcImage(e.target.value)}
                    placeholder="https://images.unsplash.com/..."
                    className="w-full text-xs p-2 rounded-lg border border-stone-200 dark:border-zinc-800 bg-stone-50 dark:bg-zinc-850 text-stone-900 dark:text-zinc-50 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-black uppercase text-stone-400 font-sans">Decrição Detalhada</label>
                  <textarea
                    rows={2}
                    value={newSvcDesc}
                    onChange={(e) => setNewSvcDesc(e.target.value)}
                    placeholder="Explicação do serviço para visualização do cliente..."
                    className="w-full text-xs p-2 rounded-lg border border-stone-200 dark:border-zinc-800 bg-stone-50 dark:bg-zinc-850 text-stone-900 dark:text-zinc-50 focus:outline-none resize-none"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-2.5 bg-amber-500 text-zinc-950 font-black rounded-lg text-xs tracking-wide uppercase transition cursor-pointer"
                >
                  Registrar Serviço ✓
                </button>
              </form>
            </div>

            {/* Right side: service catalog view */}
            <div className="lg:col-span-2 bg-white dark:bg-zinc-900 p-5 rounded-2xl border border-stone-200/60 dark:border-zinc-850 text-left space-y-4 font-sans" id="services-list-panel">
              <h4 className="font-extrabold text-stone-900 dark:text-zinc-50 text-sm tracking-tight uppercase">Serviços Cadastrados na Grade ({servicesList.length})</h4>

              <div className="space-y-2 max-h-[450px] overflow-y-auto pr-1" id="services-admin-row">
                {servicesList.map((svc) => (
                  <div 
                    key={svc.id}
                    className="p-3 bg-stone-50 dark:bg-zinc-950/20 border border-stone-150 dark:border-zinc-850 rounded-xl flex items-center justify-between gap-3 text-xs"
                  >
                    <div className="flex items-center gap-3 text-left min-w-0">
                      <img src={svc.image} className="w-10 h-10 rounded-lg object-cover shrink-0" />
                      <div className="min-w-0">
                        <h5 className="font-extrabold text-stone-850 dark:text-zinc-100 truncate">{svc.name}</h5>
                        <p className="text-xxs text-stone-400 mt-0.5 font-mono">
                          Valor: <strong className="text-emerald-600 dark:text-emerald-450">R$ {svc.price.toFixed(2)}</strong> • Tempo: <strong>{svc.durationMinutes} min</strong>
                        </p>
                      </div>
                    </div>

                    <button
                      onClick={() => handleDeleteService(svc.id)}
                      className="p-1 px-1.5 text-stone-400 hover:text-rose-500 dark:text-zinc-500 rounded hover:bg-stone-200/50 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>

          </div>
        )}

        {/* TAB 4: CALENDAR HOLIDAYS / DATA BLOCKER CONSOLE */}
        {adminTab === "blocks" && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 animate-fade-in" id="blocks-view">
            
            {/* Form */}
            <div className="bg-white dark:bg-zinc-900 border border-stone-200/60 dark:border-zinc-850 p-5 rounded-2xl text-left shadow-sm space-y-4" id="blocks-form-box">
              <div>
                <h4 className="font-extrabold text-stone-900 dark:text-zinc-50 text-sm tracking-tight uppercase">Bloquear Data na Agenda</h4>
                <p className="text-xxs text-stone-400">Evite agendamentos em feriados, folgas coletivas, congressos ou treinamentos.</p>
              </div>

              <form onSubmit={handleCreateBlockDate} className="space-y-4" id="blocks-form">
                <div>
                  <label className="block text-[10px] font-black uppercase text-stone-400 mb-1">Selecione o Dia Útil</label>
                  <input
                    type="date"
                    required
                    value={newBlockDate}
                    onChange={(e) => setNewBlockDate(e.target.value)}
                    className="w-full text-xs p-2.5 rounded-lg border border-stone-200 dark:border-zinc-800 bg-stone-50 dark:bg-zinc-850 text-stone-900 dark:text-zinc-100 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-black uppercase text-stone-400 mb-1">Justificativa do Recesso</label>
                  <input
                    type="text"
                    required
                    value={newBlockReason}
                    onChange={(e) => setNewBlockReason(e.target.value)}
                    placeholder="Ex: Feriado de Corpus Christi"
                    className="w-full text-xs p-2.5 rounded-lg border border-stone-200 dark:border-zinc-800 bg-stone-50 dark:bg-zinc-850 text-stone-950 dark:text-zinc-50 focus:outline-none"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-2 bg-rose-500 text-white font-black rounded-lg text-xs uppercase cursor-pointer"
                >
                  Confirmar Bloqueio Especial ✓
                </button>
              </form>
            </div>

            {/* List */}
            <div className="lg:col-span-2 bg-white dark:bg-zinc-900 p-5 rounded-2xl border border-stone-200/60 dark:border-zinc-850 text-left space-y-4" id="blocks-list-sec">
              <h4 className="font-extrabold text-stone-900 dark:text-zinc-50 text-sm tracking-tight uppercase">Datas Bloqueadas ({blockedDatesList.length})</h4>

              <div className="space-y-2.5" id="blocked-items">
                {blockedDatesList.length === 0 ? (
                  <p className="text-xs text-stone-450 dark:text-zinc-500 py-6 text-center bg-stone-50 dark:bg-zinc-950/20 rounded-2xl border">
                    Nenhum recesso planejado cadastrado neste momento.
                  </p>
                ) : (
                  blockedDatesList.map((block) => {
                    const cleanDate = new Date(block.date + "T00:00:00").toLocaleDateString("pt-BR", { day: "numeric", month: "long" });
                    return (
                      <div 
                        key={block.id}
                        className="p-3.5 rounded-xl border bg-stone-50 dark:bg-zinc-950/30 border-rose-500/10 flex items-center justify-between gap-3 text-xs"
                      >
                        <div className="text-left font-sans">
                          <p className="font-extrabold text-stone-900 dark:text-zinc-100 flex items-center gap-1.5">
                            <span className="w-2 h-2 rounded-full bg-rose-500" />
                            {cleanDate}
                          </p>
                          <p className="text-xxs text-stone-400 mt-1">Motivo: "{block.reason}"</p>
                        </div>

                        <button 
                          onClick={() => handleDeleteBlockDate(block.id)}
                          className="px-2.5 py-1 text-[10px] font-black text-rose-550 hover:bg-rose-50 dark:hover:bg-rose-955/20 rounded-lg cursor-pointer"
                        >
                          Remover Bloqueio
                        </button>
                      </div>
                    );
                  })
                )}
              </div>
            </div>

          </div>
        )}

        {/* TAB 5: CUSTOMER DIRECTORY REGISTRIES */}
        {adminTab === "customers" && (
          <div className="bg-white dark:bg-zinc-900 p-5 rounded-2xl border border-stone-200/60 dark:border-zinc-850 text-left space-y-4 animate-fade-in" id="customers-view font-sans">
            <div>
              <h4 className="font-extrabold text-stone-900 dark:text-zinc-50 text-sm tracking-tight uppercase">Fichas de Clientes Ativos ({customersList.length})</h4>
              <p className="text-xxs text-stone-450">Listagem de perfis sincronizados pelo formulário de agendamento.</p>
            </div>

            <div className="overflow-x-auto" id="customers-table-wrapper">
              <table className="w-full text-xs text-left text-stone-600 dark:text-zinc-300 border-collapse" id="customers-data-table">
                <thead>
                  <tr className="border-b border-stone-200 dark:border-zinc-805 text-stone-450 uppercase text-[10px] font-bold">
                    <th className="py-2.5 px-3">Cliente</th>
                    <th className="py-2.5 px-3">Cadastro Canal E-mail</th>
                    <th className="py-2.5 px-3">WhatsApp / Telefone</th>
                    <th className="py-2.5 px-3">Alertas WhatsApp</th>
                  </tr>
                </thead>
                <tbody>
                  {customersList.map((customer) => (
                    <tr 
                      key={customer.id} 
                      className="border-b border-stone-100 dark:border-zinc-805/60 hover:bg-stone-50 dark:hover:bg-zinc-950/20"
                    >
                      <td className="py-3 px-3 font-extrabold text-stone-900 dark:text-zinc-150">{customer.name}</td>
                      <td className="py-3 px-3 font-mono">{customer.email}</td>
                      <td className="py-3 px-3 font-mono">{customer.phone}</td>
                      <td className="py-3 px-3">
                        <span className="bg-emerald-100 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-400 font-bold px-2 py-0.5 rounded text-[9px] uppercase tracking-wide">
                          Ativo
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

      </div>

    </section>
  );
}
