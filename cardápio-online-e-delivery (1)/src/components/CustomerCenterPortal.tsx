/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { 
  Calendar, Clock, Trash2, Edit2, History, AlertCircle, ShieldCheck, 
  MessageSquare, User, Mail, Phone, Bookmark, CheckCircle2, Star 
} from "lucide-react";
import { Booking, CustomerProfile, Service, Professional } from "../types";

interface CustomerPortalProps {
  customer: CustomerProfile | null;
  onLogin: (email: string, phone?: string) => Promise<boolean>;
  onLogout: () => void;
  professionals: Professional[];
  services: Service[];
  onTriggerNewAppt: () => void;
}

export function CustomerCenterPortal({
  customer,
  onLogin,
  onLogout,
  professionals,
  services,
  onTriggerNewAppt
}: CustomerPortalProps) {
  const [emailInput, setEmailInput] = useState("");
  const [phoneInput, setPhoneInput] = useState("");
  const [nameInput, setNameInput] = useState(""); // auto filled name simulated
  const [loggingIn, setLoggingIn] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loadingBookings, setLoadingBookings] = useState(false);

  // Reschedule state
  const [reschedulingId, setReschedulingId] = useState<string | null>(null);
  const [newDate, setNewDate] = useState("");
  const [newTime, setNewTime] = useState("");
  const [inlineError, setInlineError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  // Review state
  const [reviewedBookingId, setReviewedBookingId] = useState<string | null>(null);
  const [ratingInput, setRatingInput] = useState(5);
  const [commentInput, setCommentInput] = useState("");

  // Load customer bookings on login
  useEffect(() => {
    if (customer) {
      loadCustomerBookings();
    }
  }, [customer]);

  const loadCustomerBookings = async () => {
    if (!customer) return;
    setLoadingBookings(true);
    try {
      const res = await fetch(`/api/bookings?email=${encodeURIComponent(customer.email)}`);
      if (res.ok) {
        const sortedBookings = await res.json();
        setBookings(sortedBookings);
      }
    } catch (err) {
      console.error("Error loading customer bookings:", err);
    } finally {
      setLoadingBookings(false);
    }
  };

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!emailInput.trim()) {
      setErrorMessage("Informe seu e-mail cadastrado!");
      return;
    }
    setLoggingIn(true);
    setErrorMessage("");
    try {
      const success = await onLogin(emailInput.trim(), phoneInput.trim());
      if (!success) {
        setErrorMessage("Erro de autenticação no servidor.");
      }
    } catch (err) {
      setErrorMessage("Não foi possível conectar ao servidor.");
    } finally {
      setLoggingIn(false);
    }
  };

  const handleCancelBooking = async (id: string) => {
    if (!confirm("Tem certeza que deseja CANCELAR este agendamento? Esta ação liberará a vaga para outros clientes.")) {
      return;
    }
    try {
      const res = await fetch(`/api/bookings/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: "cancelled" })
      });
      if (res.ok) {
        setSuccessMsg("Agendamento cancelado com sucesso!");
        loadCustomerBookings();
        setTimeout(() => setSuccessMsg(""), 4000);
      }
    } catch (e) {
      alert("Não foi possível processar o cancelamento.");
    }
  };

  const handleRescheduleSubmit = async (id: string) => {
    if (!newDate || !newTime) {
      setInlineError("Preencha nova data e horário!");
      return;
    }
    setInlineError("");
    try {
      const res = await fetch(`/api/bookings/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ date: newDate, time: newTime })
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setSuccessMsg("Agendamento reagendado com sucesso e sincronizado!");
        setReschedulingId(null);
        setNewDate("");
        setNewTime("");
        loadCustomerBookings();
        setTimeout(() => setSuccessMsg(""), 4000);
      } else {
        setInlineError(data.error || "Colisão de horários détectada.");
      }
    } catch (err) {
      setInlineError("Erro de comunicação com o servidor.");
    }
  };

  const handlePostReviewSubmit = async (b: Booking) => {
    if (!commentInput.trim()) {
      alert("Por favor insira um breve comentário sobre a experiência!");
      return;
    }
    try {
      const res = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userName: customer?.name || b.customerName,
          rating: ratingInput,
          comment: commentInput,
          serviceName: b.serviceName
        })
      });
      if (res.ok) {
        alert("Sua avaliação foi publicada! Muito obrigado.");
        setReviewedBookingId(null);
        setCommentInput("");
        setRatingInput(5);
        // Refresh
        loadCustomerBookings();
      }
    } catch (e) {
      alert("Erro ao enviar avaliação.");
    }
  };

  const isUpcoming = (dateStr: string) => {
    const today = new Date().toISOString().split("T")[0];
    return dateStr >= today;
  };

  const nextAppts = bookings.filter(b => b.status === "confirmed" && isUpcoming(b.date));
  const pastAppts = bookings.filter(b => b.status === "cancelled" || !isUpcoming(b.date));

  if (!customer) {
    return (
      <section className="py-12 px-4 max-w-4xl mx-auto" id="client-area-anonymous">
        <div className="bg-white dark:bg-zinc-900 rounded-3xl border border-stone-200/80 dark:border-zinc-800 shadow-xl p-8 max-w-md mx-auto text-center space-y-6" id="client-login-card">
          <div className="w-14 h-14 bg-amber-500/10 text-amber-500 rounded-2xl flex items-center justify-center mx-auto border border-amber-500/15">
            <User className="w-7 h-7" />
          </div>

          <div>
            <h3 className="font-extrabold text-stone-900 dark:text-zinc-50 text-xl tracking-tight">Acesse Sua Área de Cliente</h3>
            <p className="text-xs text-stone-500 dark:text-zinc-400 mt-1 max-w-xs mx-auto">
              Consulte seu histórico, configure suas preferências de lembretes e faça reagendamento fácil de datas.
            </p>
          </div>

          <form onSubmit={handleLoginSubmit} className="space-y-3.5 text-left" id="login-form">
            <div>
              <label className="block text-[10px] uppercase font-bold text-stone-400 tracking-wider mb-1">E-mail Cadastrado *</label>
              <div className="relative">
                <Mail className="absolute left-3 top-3 w-4 h-4 text-stone-400" />
                <input
                  type="email"
                  required
                  value={emailInput}
                  onChange={(e) => setEmailInput(e.target.value)}
                  placeholder="Ex: seu.email@gmail.com"
                  className="w-full text-xs pl-10 pr-4 py-2.5 rounded-xl border border-stone-200 dark:border-zinc-800 bg-stone-50 dark:bg-zinc-850 text-stone-900 dark:text-zinc-100 focus:outline-none focus:border-amber-500"
                  id="login-email-input"
                />
              </div>
            </div>

            <div>
              <label className="block text-[10px] uppercase font-bold text-stone-400 tracking-wider mb-1">Celular / WhatsApp (Para novos clientes)</label>
              <div className="relative">
                <Phone className="absolute left-3 top-3 w-4 h-4 text-stone-400" />
                <input
                  type="tel"
                  value={phoneInput}
                  onChange={(e) => setPhoneInput(e.target.value)}
                  placeholder="Ex: 11999998888"
                  className="w-full text-xs pl-10 pr-4 py-2.5 rounded-xl border border-stone-200 dark:border-zinc-800 bg-stone-50 dark:bg-zinc-850 text-stone-900 dark:text-zinc-100 focus:outline-none focus:border-amber-500"
                  id="login-phone-input"
                />
              </div>
            </div>

            {errorMessage && (
              <p className="text-xxs font-bold text-rose-500 leading-normal" id="login-error">
                ⚠️ {errorMessage}
              </p>
            )}

            <button
              type="submit"
              disabled={loggingIn}
              className="w-full py-2.5 bg-amber-500 hover:bg-amber-600 disabled:bg-stone-200 text-zinc-950 font-black rounded-xl text-xs uppercase tracking-wider transition duration-150 cursor-pointer"
              id="login-submit-btn"
            >
              {loggingIn ? "Verificando..." : "Entrar ou Se Registrar"}
            </button>
          </form>

          <p className="text-[10px] text-stone-450 dark:text-zinc-500">
            Dica: Se for sua primeira vez, digite seu e-mail e telefone para criarmos sua conta instantaneamente.
          </p>
        </div>
      </section>
    );
  }

  return (
    <section className="py-8 px-4 max-w-6xl mx-auto space-y-6 animate-fade-in" id="client-area-authenticated">
      
      {/* Customer profile banner header */}
      <div className="bg-white dark:bg-zinc-900 rounded-3xl border border-stone-200/80 dark:border-zinc-850 p-6 flex flex-col md:flex-row items-center justify-between gap-4 shadow-sm" id="client-banner">
        <div className="flex items-center gap-4 text-left" id="client-profile-dock">
          <div className="w-14 h-14 rounded-full bg-amber-500/10 border border-amber-500/20 text-amber-500 flex items-center justify-center font-black text-xl font-mono">
            {customer.name.slice(0, 2).toUpperCase()}
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <h2 className="font-extrabold text-stone-900 dark:text-zinc-100 text-lg tracking-tight">Sua Agenda de Cuidados</h2>
              <span className="bg-emerald-150 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400 text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full flex items-center gap-0.5">
                <ShieldCheck className="w-3 h-3" /> Verificado
              </span>
            </div>
            <p className="text-xs text-stone-400 dark:text-zinc-500 flex items-center gap-2 mt-1">
              <span>E-mail: <strong>{customer.email}</strong></span>
              <span>•</span>
              <span>Contato: <strong>{customer.phone}</strong></span>
            </p>
          </div>
        </div>

        <div className="flex gap-2" id="client-banner-actions">
          <button
            onClick={onTriggerNewAppt}
            className="px-4 py-2 bg-amber-500 hover:bg-amber-600 text-zinc-950 font-black rounded-xl text-xs tracking-tight shadow cursor-pointer transform hover:scale-[1.01] transition-transform"
          >
            + Agendar Novo Serviço
          </button>
          <button
            onClick={onLogout}
            className="px-3.5 py-2 bg-stone-100 hover:bg-stone-200 hover:text-rose-500 dark:bg-zinc-800 dark:hover:bg-zinc-750 text-stone-600 dark:text-zinc-400 rounded-xl text-xs font-bold cursor-pointer"
          >
            Alternar Conta
          </button>
        </div>
      </div>

      {successMsg && (
        <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-500/25 text-emerald-700 text-xs font-bold font-sans animate-fade-in">
          ✓ {successMsg}
        </div>
      )}

      {/* Main Grid: list of appointments vs. notification preferences */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6" id="client-portals-split">
        
        {/* Left/Center side: upcoming appointments and historic visits */}
        <div className="lg:col-span-2 space-y-6" id="appointments-status-columns">
          
          {/* Upcoming Section */}
          <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-stone-200/60 dark:border-zinc-850 p-5 space-y-4 shadow-sm" id="upcoming-portlet">
            <div className="flex justify-between items-center pb-2 border-b border-stone-100 dark:border-zinc-800">
              <h3 className="font-extrabold text-stone-900 dark:text-zinc-50 text-sm tracking-tight flex items-center gap-1.5 uppercase tracking-widest text-[11.5px]">
                <Calendar className="w-4 h-4 text-amber-500" /> Próximos Atendimentos ({nextAppts.length})
              </h3>
            </div>

            {loadingBookings ? (
              <p className="text-xs text-stone-400 py-6 text-center animate-pulse">Sincronizando agendas...</p>
            ) : nextAppts.length === 0 ? (
              <div className="p-8 text-center bg-stone-50 dark:bg-zinc-950/20 rounded-2xl border border-stone-100 dark:border-zinc-850 space-y-2">
                <p className="text-xs text-stone-500 dark:text-zinc-400">Você não possui nenhum agendamento confirmado ativo para os próximos dias.</p>
                <button
                  onClick={onTriggerNewAppt}
                  className="text-xs text-amber-500 hover:underline font-bold"
                >
                  Agendar agora pelo calendário
                </button>
              </div>
            ) : (
              <div className="space-y-3.5" id="upcoming-list">
                {nextAppts.map((booking) => {
                  const toReschedule = reschedulingId === booking.id;
                  return (
                    <div 
                      key={booking.id}
                      className="p-4 rounded-xl border border-stone-200/60 dark:border-zinc-800 bg-stone-50 dark:bg-zinc-950/30 flex flex-col sm:flex-row sm:items-center justify-between gap-3 relative overflow-hidden"
                      id={`next-booking-${booking.id}`}
                    >
                      {/* Left Side */}
                      <div className="space-y-1 text-left min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          <h4 className="font-extrabold text-stone-900 dark:text-zinc-150 text-sm truncate">{booking.serviceName}</h4>
                          <span className="bg-amber-500/10 text-amber-600 dark:text-amber-400 font-bold uppercase py-0.5 px-2 rounded-full text-[8.5px] leading-tight">
                            {booking.time} hrs
                          </span>
                        </div>
                        <p className="text-xs text-stone-500 dark:text-zinc-400">
                          Profissional: <strong>{booking.professionalName}</strong> • Preço: <strong>R$ {booking.servicePrice.toFixed(2)}</strong>
                        </p>
                        
                        <div className="flex items-center gap-3.5 pt-1.5 text-[11px] text-amber-600 dark:text-amber-400 font-bold font-mono">
                          <span className="flex items-center gap-1">
                            <Clock className="w-3.5 h-3.5" /> {booking.durationMinutes} minutos
                          </span>
                          <span>•</span>
                          <span className="text-stone-400 font-sans">
                            Dia: {new Date(booking.date + "T00:00:00").toLocaleDateString("pt-BR", { day: "numeric", month: "long" })}
                          </span>
                        </div>
                        {booking.notes && (
                          <p className="text-xxs text-stone-400 border-l-2 border-stone-300 dark:border-zinc-700 pl-2 py-0.5 mt-2 italic leading-tight">
                            Nota: "{booking.notes}"
                          </p>
                        )}
                      </div>

                      {/* Right side actions or inline reschedule form */}
                      <div className="shrink-0 flex sm:flex-col justify-end gap-1.5 pt-2 sm:pt-0 border-t sm:border-t-0 border-stone-150/40 dark:border-zinc-805" id="upcoming-actions">
                        {!toReschedule ? (
                          <>
                            <button
                              onClick={() => {
                                setReschedulingId(booking.id);
                                setNewDate(booking.date);
                                setNewTime(booking.time);
                              }}
                              className="px-3 py-1.5 bg-stone-100 hover:bg-stone-200 dark:bg-zinc-800 dark:hover:bg-zinc-750 text-stone-700 dark:text-zinc-300 rounded-lg text-[10.5px] font-bold flex items-center gap-1 cursor-pointer"
                              title="Reagendar data e hora"
                            >
                              <Edit2 className="w-3 h-3 text-amber-500" /> Reagendar
                            </button>
                            <button
                              onClick={() => handleCancelBooking(booking.id)}
                              className="px-3 py-1.5 bg-rose-50 hover:bg-rose-100 dark:bg-rose-950/10 dark:hover:bg-rose-950/20 text-rose-600 dark:text-rose-450 rounded-lg text-[10.5px] font-bold flex items-center gap-1 cursor-pointer"
                              title="Desistir do agendamento"
                            >
                              <Trash2 className="w-3 h-3" /> Desistir
                            </button>
                          </>
                        ) : (
                          <div className="space-y-2 p-3 bg-amber-500/5 dark:bg-amber-500/1 border border-amber-500/15 rounded-xl text-left" id="inline-reschedule-form">
                            <p className="text-[10px] uppercase font-bold text-amber-500">Alterar Horário</p>
                            
                            <div className="grid grid-cols-2 gap-1" id="inline-fields">
                              <input 
                                type="date" 
                                value={newDate} 
                                onChange={(e) => setNewDate(e.target.value)}
                                className="p-1 px-1.5 text-xxs bg-white dark:bg-zinc-900 border text-stone-900 dark:text-zinc-100 focus:outline-none rounded-lg"
                              />
                              <input 
                                type="text"
                                placeholder="09:00"
                                value={newTime} 
                                onChange={(e) => setNewTime(e.target.value)}
                                className="p-1 px-1.5 text-xxs bg-white dark:bg-zinc-900 border text-stone-900 dark:text-zinc-100 placeholder-stone-400 focus:outline-none rounded-lg text-center font-mono font-bold"
                              />
                            </div>

                            {inlineError && <p className="text-[9px] text-rose-500 font-bold leading-normal">{inlineError}</p>}
                            
                            <div className="flex gap-1 justify-end pt-1" id="inline-actions">
                              <button 
                                onClick={() => setReschedulingId(null)}
                                className="px-2 py-1 text-xxs bg-stone-100 text-stone-500 rounded-md cursor-pointer"
                              >
                                Cancelar
                              </button>
                              <button 
                                onClick={() => handleRescheduleSubmit(booking.id)}
                                className="px-2 py-1 text-xxs bg-amber-500 text-zinc-950 font-black rounded-md cursor-pointer"
                              >
                                Salvar ✓
                              </button>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Past/Historic Visited section */}
          <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-stone-200/60 dark:border-zinc-850 p-5 space-y-4 shadow-sm" id="historic-portlet">
            <div className="flex justify-between items-center pb-2 border-b border-stone-100 dark:border-zinc-850">
              <h3 className="font-extrabold text-stone-400 dark:text-zinc-550 text-sm tracking-tight flex items-center gap-1.5 uppercase tracking-widest text-[11.5px]">
                <History className="w-4 h-4 text-stone-400" /> Histórico & Avaliações ({pastAppts.length})
              </h3>
            </div>

            {loadingBookings ? (
              <p className="text-xs text-stone-400 py-6 text-center animate-pulse">Consultando visitas passadas...</p>
            ) : pastAppts.length === 0 ? (
              <p className="text-xs text-stone-450 dark:text-zinc-500 py-4 text-center">Nenhum atendimento finalizado registrado na sua conta.</p>
            ) : (
              <div className="space-y-2.5 max-h-[250px] overflow-y-auto pr-1" id="historic-list">
                {pastAppts.map((booking) => {
                  const hasReviewed = reviewedBookingId === booking.id;
                  return (
                    <div 
                      key={booking.id}
                      className="p-3 rounded-lg border border-stone-100 dark:border-zinc-805 bg-gray-50/50 dark:bg-zinc-950/10 flex justify-between items-center gap-3"
                      id={`past-booking-${booking.id}`}
                    >
                      <div className="text-left">
                        <h5 className="font-bold text-xs text-stone-700 dark:text-zinc-300 flex items-center gap-1.5">
                          {booking.serviceName}
                          <span className={`text-[8px] uppercase tracking-wider px-1.5 py-0.25 rounded ${
                            booking.status === 'cancelled' ? 'bg-rose-100 text-rose-700 dark:bg-rose-950/20 dark:text-rose-450' : 'bg-stone-200 text-stone-600 dark:bg-zinc-800 dark:text-zinc-400'
                          }`}>
                            {booking.status === 'cancelled' ? 'Cancelado' : 'Realizado'}
                          </span>
                        </h5>
                        <p className="text-xxs text-stone-400 mt-0.5">
                          Profissional: {booking.professionalName} • Dia: {new Date(booking.date + "T00:00:00").toLocaleDateString("pt-BR", { day: "numeric", month: "short" })} às {booking.time} hrs
                        </p>
                      </div>

                      {/* Drop Feedback */}
                      {booking.status !== "cancelled" && (
                        <div>
                          {!hasReviewed ? (
                            <button
                              onClick={() => {
                                setReviewedBookingId(booking.id);
                                setCommentInput("");
                              }}
                              className="px-2.5 py-1 text-[10px] text-amber-500 border border-amber-500/20 hover:bg-amber-500/10 rounded font-bold cursor-pointer"
                            >
                              Avaliar Atendimento
                            </button>
                          ) : (
                            <div className="p-3 bg-white dark:bg-zinc-900 border border-amber-500/25 rounded-md text-left space-y-2 max-w-[200px]" id="inline-review-card">
                              <p className="text-[9px] uppercase font-bold text-amber-500">Deixar Avaliação</p>
                              <div className="flex gap-1" id="review-stars-selection">
                                {[1, 2, 3, 4, 5].map((star) => (
                                  <button
                                    key={star}
                                    type="button"
                                    onClick={() => setRatingInput(star)}
                                    className="text-xs text-amber-400 focus:outline-none"
                                  >
                                    ★
                                  </button>
                                ))}
                                <span className="text-[10px] font-mono text-stone-500 font-bold">({ratingInput}/5)</span>
                              </div>

                              <textarea
                                value={commentInput}
                                onChange={(e) => setCommentInput(e.target.value)}
                                placeholder="Como foi o atendimento?"
                                className="w-full text-[10px] p-1 border rounded resize-none"
                                rows={2}
                              />
                              
                              <div className="flex gap-1.5 justify-end">
                                <button onClick={() => setReviewedBookingId(null)} className="text-[9px] text-stone-400">Fechar</button>
                                <button 
                                  onClick={() => handlePostReviewSubmit(booking)} 
                                  className="text-[9px] bg-amber-500 text-zinc-950 font-black px-1.5 py-0.5 rounded cursor-pointer"
                                >
                                  Publicar ✓
                                </button>
                              </div>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>

        </div>

        {/* Right side: persistent user configuration/preferences regarding notification streams */}
        <div className="space-y-6" id="client-preferences-column">
          
          <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-stone-200/60 dark:border-zinc-850 p-5 space-y-4 shadow-sm text-left" id="notification-channels-card">
            <div>
              <h3 className="font-extrabold text-stone-900 dark:text-zinc-50 text-sm tracking-tight flex items-center gap-1.5 uppercase tracking-widest text-[11.5px]">
                <MessageSquare className="w-4 h-4 text-emerald-500" /> Canais de Aviso & Lembretes
              </h3>
              <p className="text-xxs text-stone-500 dark:text-zinc-400 mt-1">Como você gostaria de receber os avisos prévios de agendamento do l'Étoile Studio?</p>
            </div>

            <div className="space-y-3 pt-2" id="preference-triggers">
              
              <div className="flex items-center justify-between p-3 rounded-xl bg-stone-50 dark:bg-zinc-950/20 border border-stone-100 dark:border-zinc-805" id="notif-wp">
                <div>
                  <p className="text-xs font-bold text-stone-850 dark:text-zinc-200">Notificação WhatsApp</p>
                  <p className="text-[9.5px] text-stone-400 leading-tight">Disparos de templates pré-agendamento e atrasos.</p>
                </div>
                <div className="w-9 h-5 bg-emerald-500 rounded-full p-0.5 flex items-center justify-end cursor-pointer shadow-inner">
                  <div className="w-4 h-4 bg-white rounded-full p-0.3" />
                </div>
              </div>

              <div className="flex items-center justify-between p-3 rounded-xl bg-stone-50 dark:bg-zinc-950/20 border border-stone-100 dark:border-zinc-805" id="notif-sms">
                <div>
                  <p className="text-xs font-bold text-stone-850 dark:text-zinc-200">Aviso SMS Integrado</p>
                  <p className="text-[9.5px] text-stone-400 leading-tight">Lembretes por torpedo 2 horas antes da reserva.</p>
                </div>
                <div className="w-9 h-5 bg-stone-200 dark:bg-zinc-800 rounded-full p-0.5 flex items-center justify-start cursor-pointer shadow-inner">
                  <div className="w-4 h-4 bg-white rounded-full p-0.3" />
                </div>
              </div>

              <div className="flex items-center justify-between p-3 rounded-xl bg-stone-50 dark:bg-zinc-950/20 border border-stone-100 dark:border-zinc-805" id="notif-email">
                <div>
                  <p className="text-xs font-bold text-stone-850 dark:text-zinc-200">Recibo em E-mail</p>
                  <p className="text-[9.5px] text-stone-400 leading-tight">Envio de PDF ou cupom de checkout após finalizado.</p>
                </div>
                <div className="w-9 h-5 bg-emerald-500 rounded-full p-0.5 flex items-center justify-end cursor-pointer shadow-inner">
                  <div className="w-4 h-4 bg-white rounded-full p-0.3" />
                </div>
              </div>

            </div>

            <div className="p-3 rounded-xl bg-amber-500/5 border border-amber-500/20 text-xxs text-stone-500 dark:text-zinc-400 flex items-start gap-2 leading-relaxed" id="security-warning">
              <AlertCircle className="w-4 h-4 text-amber-500 shrink-0" />
              <span>Nós protegemos e respeitamos seus dados de agendamento em conformidade estrita com a LGPD Br. Nunca vendemos ou enviamos anúncios unsolicited.</span>
            </div>
          </div>

        </div>

      </div>

    </section>
  );
}
