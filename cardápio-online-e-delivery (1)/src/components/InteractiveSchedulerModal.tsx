/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { 
  X, Calendar, Clock, User, CheckCircle2, ChevronRight, ChevronLeft, 
  MessageSquare, Sparkles, Shield, DollarSign, ArrowRight, Copy 
} from "lucide-react";
import { Service, Professional, BlockedDate, Booking } from "../types";

interface InteractiveSchedulerProps {
  isOpen: boolean;
  onClose: () => void;
  services: Service[];
  professionals: Professional[];
  blockedDates: BlockedDate[];
  initialSelectedService?: Service | null;
  initialCustomer?: { name: string; email: string; phone: string } | null;
  onBookingComplete: (newBooking: any) => Promise<boolean>;
}

export function InteractiveSchedulerModal({
  isOpen,
  onClose,
  services,
  professionals,
  blockedDates,
  initialSelectedService,
  initialCustomer,
  onBookingComplete
}: InteractiveSchedulerProps) {
  // Navigation steps: 1=Service, 2=Professional, 3=Date & Time, 4=Contact Details, 5=Success Confirmed
  const [step, setStep] = useState(1);
  const [selectedService, setSelectedService] = useState<Service | null>(null);
  const [selectedProfessional, setSelectedProfessional] = useState<Professional | null>(null);
  const [selectedDate, setSelectedDate] = useState<string>("");
  const [selectedTime, setSelectedTime] = useState<string>("");
  
  // Client details
  const [clientName, setClientName] = useState("");
  const [clientPhone, setClientPhone] = useState("");
  const [clientEmail, setClientEmail] = useState("");
  const [clientNotes, setClientNotes] = useState("");

  // Loading and error states
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [completedBooking, setCompletedBooking] = useState<Booking | null>(null);
  const [existingBookingsThisProf, setExistingBookingsThisProf] = useState<string[]>([]);
  const [copiedText, setCopiedText] = useState(false);

  // Set default state parameters on load
  useEffect(() => {
    if (initialSelectedService) {
      setSelectedService(initialSelectedService);
      setStep(2); // If service selected from the catalog, skip to professional selector directly
    } else {
      setStep(1);
    }
  }, [initialSelectedService, isOpen]);

  useEffect(() => {
    if (initialCustomer) {
      setClientName(initialCustomer.name || "");
      setClientEmail(initialCustomer.email || "");
      setClientPhone(initialCustomer.phone || "");
    }
  }, [initialCustomer, isOpen]);

  // Load existing reservations for selected professional on selected date
  useEffect(() => {
    if (selectedProfessional && selectedDate) {
      fetchExistingSlots();
    }
  }, [selectedProfessional, selectedDate]);

  const fetchExistingSlots = async () => {
    try {
      const res = await fetch(`/api/bookings?professionalId=${selectedProfessional?.id}`);
      if (res.ok) {
        const bookingsList: Booking[] = await res.json();
        // Extract locked/booked hour indicators just for selected date
        const bookedTimes = bookingsList
          .filter(b => b.date === selectedDate && b.status !== "cancelled")
          .map(b => b.time);
        setExistingBookingsThisProf(bookedTimes);
      }
    } catch (e) {
      console.error("Error loading professional schedules:", e);
    }
  };

  // Pre-fill next 14 calendar dates available for appointment bookings
  const generateAvailableDates = () => {
    const list = [];
    const weekdaysName = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];
    for (let i = 0; i < 14; i++) {
      const day = new Date();
      day.setDate(day.getDate() + i);
      const isToday = i === 0;
      const formattedDate = day.toISOString().split("T")[0]; // YYYY-MM-DD
      const wDayIndex = day.getDay();
      
      // Determine if date is blocked or holiday
      const isBlocked = blockedDates.some((b) => b.date === formattedDate && b.allDay);
      // If professional selected, check if professional is active and works this weekday
      const isDayOff = selectedProfessional?.workingHours
        ? !selectedProfessional.workingHours[wDayIndex.toString()]?.active
        : false;

      list.push({
        formattedDate,
        dayNum: day.getDate(),
        month: day.toLocaleDateString("pt-BR", { month: "short" }),
        weekday: weekdaysName[wDayIndex],
        isToday,
        isBlocked: isBlocked || isDayOff,
        wDayIndex
      });
    }
    return list;
  };

  // Generate hourly slots based on the professional working boundaries
  const generateTimeSlots = () => {
    if (!selectedProfessional || !selectedDate) return [];

    const dObj = new Date(selectedDate + "T00:00:00");
    const weekdayKey = dObj.getDay().toString();
    const schedule = selectedProfessional.workingHours?.[weekdayKey];

    if (!schedule || !schedule.active) return [];

    const startHr = parseInt(schedule.start.split(":")[0]);
    const startMin = parseInt(schedule.start.split(":")[1]);
    const endHr = parseInt(schedule.end.split(":")[0]);

    const slots = [];
    let currentHour = startHr;
    let currentMin = startMin;

    while (currentHour < endHr) {
      const hourStr = currentHour.toString().padStart(2, "0");
      const minStr = currentMin.toString().padStart(2, "0");
      const timeLabel = `${hourStr}:${minStr}`;
      
      // Filter out slots already past, if selected day is today
      let isPast = false;
      const todayString = new Date().toISOString().split("T")[0];
      if (selectedDate === todayString) {
        const timeNow = new Date();
        const currentHourNow = timeNow.getHours();
        const currentMinNow = timeNow.getMinutes();
        if (currentHour < currentHourNow || (currentHour === currentHourNow && currentMin < currentMinNow)) {
          isPast = true;
        }
      }

      const isBooked = existingBookingsThisProf.includes(timeLabel);

      slots.push({
        timeLabel,
        isAvailable: !isBooked && !isPast
      });

      // Advance by 30-minute intervals
      currentMin += 30;
      if (currentMin >= 60) {
        currentMin = 0;
        currentHour += 1;
      }
    }

    return slots;
  };

  // Execute booking submission to back-end APIs
  const handleFinalSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!clientName || !clientPhone || !clientEmail) {
      setErrorMessage("Por favor, preencha todos os campos obrigatórios.");
      return;
    }

    setSubmitting(true);
    setErrorMessage("");

    try {
      const payload = {
        customerName: clientName,
        customerPhone: clientPhone,
        customerEmail: clientEmail,
        serviceId: selectedService?.id,
        professionalId: selectedProfessional?.id,
        date: selectedDate,
        time: selectedTime,
        notes: clientNotes
      };

      const res = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });

      const responseVal = await res.json();
      if (res.ok && responseVal.success) {
        setCompletedBooking(responseVal.booking);
        // Sync parent profile state with latest schedule submission
        await onBookingComplete(responseVal.booking);
        setStep(5); // Go to checkout confirmation success view
      } else {
        setErrorMessage(responseVal.error || "Ocorreu um erro ao registrar este agendamento.");
      }
    } catch (e) {
      setErrorMessage("Não foi possível conectar com o servidor. Verifique e tente novamente.");
    } finally {
      setSubmitting(false);
    }
  };

  const getWppTemplateMessage = () => {
    if (!completedBooking) return "";
    const cleanDate = new Date(completedBooking.date + "T00:00:00").toLocaleDateString("pt-BR", { day: "numeric", month: "long" });
    return `Olá *${completedBooking.customerName}*! Seu agendamento de *${completedBooking.serviceName}* com *${completedBooking.professionalName}* no l'Étoile Studio foi CONFIRMADO com sucesso para o dia *${cleanDate} às ${completedBooking.time} hrs*. Te aguardamos em nosso endereço: Alameda Lorena, 1540. Dúvidas pelo (11) 99999-9999.`;
  };

  const copyWppMessage = () => {
    const rawMsg = getWppTemplateMessage();
    navigator.clipboard.writeText(rawMsg);
    setCopiedText(true);
    setTimeout(() => setCopiedText(false), 3000);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-zinc-950/70 dark:bg-zinc-950/85 backdrop-blur-sm z-50 flex items-center justify-center p-2 sm:p-4 animate-fade-in" id="scheduler-overlay-backdrop">
      <div 
        className="bg-white dark:bg-zinc-900 w-full max-w-2xl rounded-3xl overflow-hidden shadow-2xl flex flex-col max-h-[92vh] sm:max-h-[85vh] border border-stone-100 dark:border-zinc-800"
        id="scheduler-card"
      >
        
        {/* Header Title Bar */}
        <div className="px-6 py-4 border-b border-stone-100 dark:border-zinc-805 flex justify-between items-center bg-gray-50 dark:bg-zinc-950" id="scheduler-header">
          <div className="flex items-center gap-2">
            <div className="w-2.5 h-2.5 rounded-full bg-amber-500 animate-pulse" />
            <h3 className="font-extrabold text-stone-900 dark:text-zinc-50 font-sans tracking-tight">
              {step === 5 ? "Agendamento Realizado!" : "Confirme Seu Novo Agendamento"}
            </h3>
          </div>
          <button 
            onClick={onClose} 
            className="p-1 text-stone-400 hover:text-stone-900 dark:text-zinc-500 dark:hover:text-zinc-200 transition cursor-pointer"
            id="scheduler-close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Steps Progress Visual Indicator (Hide on Success step) */}
        {step < 5 && (
          <div className="px-6 py-3.5 bg-amber-500/5 dark:bg-amber-500/1 border-b border-stone-100/60 dark:border-zinc-800/60 flex justify-between items-center text-xs" id="scheduler-indicators">
            <span className="font-bold text-amber-500 font-mono uppercase tracking-widest text-[9px]">
              Passo {step} de 4
            </span>
            <div className="flex gap-1.5" id="step-dots">
              {[1, 2, 3, 4].map((s) => (
                <div 
                  key={s} 
                  className={`w-5 h-1.5 rounded-full transition-all ${
                    s === step 
                      ? "bg-amber-500 w-8" 
                      : s < step 
                        ? "bg-stone-400 dark:bg-zinc-700" 
                        : "bg-stone-200 dark:bg-zinc-805"
                  }`} 
                />
              ))}
            </div>
          </div>
        )}

        {/* Core Multi-Step Content */}
        <div className="p-6 overflow-y-auto flex-1 h-full" id="scheduler-body">
          
          {/* STEP 1: SELECT SERVICE */}
          {step === 1 && (
            <div className="space-y-4 animate-fade-in" id="step-1-services">
              <div>
                <h4 className="font-black text-stone-900 dark:text-zinc-100 tracking-tight text-lg">Qual serviço você gostaria de realizar?</h4>
                <p className="text-xs text-stone-500 dark:text-zinc-400">Escolha uma das opções premium fornecidas por nossa equipe.</p>
              </div>

              <div className="grid grid-cols-1 gap-2.5 max-h-[300px] overflow-y-auto pr-1" id="services-grid">
                {services.filter(s => s.active).map((service) => (
                  <button
                    key={service.id}
                    onClick={() => {
                      setSelectedService(service);
                      setStep(2);
                    }}
                    className={`p-3.5 rounded-2xl border text-left flex justify-between items-center transition cursor-pointer ${
                      selectedService?.id === service.id
                        ? "bg-amber-500/10 border-amber-500 dark:bg-amber-500/5"
                        : "bg-stone-50 dark:bg-zinc-850 hover:bg-stone-100 dark:hover:bg-zinc-800 border-stone-200 dark:border-zinc-800"
                    }`}
                    id={`service-select-card-${service.id}`}
                  >
                    <div className="min-w-0 pr-4">
                      <h5 className="font-bold text-sm text-stone-900 dark:text-zinc-100 truncate">{service.name}</h5>
                      <p className="text-xs text-stone-500 dark:text-zinc-400 line-clamp-1 mt-0.5 leading-tight">{service.description}</p>
                      
                      <div className="flex items-center gap-3 mt-2 text-[11px] text-stone-400 font-mono">
                        <span className="flex items-center gap-1">
                          <Clock className="w-3.5 h-3.5 text-amber-500" />
                          {service.durationMinutes} minutos
                        </span>
                      </div>
                    </div>
                    
                    <div className="text-right shrink-0">
                      <span className="text-sm font-black text-amber-600 dark:text-amber-400 font-mono">
                        R$ {service.price.toFixed(2)}
                      </span>
                      <div className="text-[9px] uppercase tracking-wider font-bold text-stone-400 flex items-center justify-end gap-1 mt-1 font-sans">
                        Selecionar <ChevronRight className="w-3 h-3" />
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* STEP 2: SELECT TEAM PROFESSIONAL */}
          {step === 2 && (
            <div className="space-y-4 animate-fade-in" id="step-2-professionals">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="font-black text-stone-900 dark:text-zinc-100 tracking-tight text-lg">Selecione seu profissional de preferência</h4>
                  <p className="text-xs text-stone-500 dark:text-zinc-400">Trabalhamos com especialistas credenciados pelo visagismo moderno.</p>
                </div>
                {selectedService && (
                  <div className="bg-stone-100 dark:bg-zinc-800 px-3 py-1.5 rounded-xl border border-stone-200 dark:border-zinc-700 text-xs text-right">
                    <p className="font-bold text-[10px] text-stone-400 uppercase leading-none">Serviço Selecionado</p>
                    <p className="font-extrabold text-stone-900 dark:text-zinc-100 truncate max-w-[140px] mt-0.5">{selectedService.name}</p>
                  </div>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3" id="professionals-choices">
                {professionals
                  .filter((p) => p.active && (!selectedService || p.servicesHandled.includes(selectedService.id)))
                  .map((prof) => (
                    <button
                      key={prof.id}
                      onClick={() => {
                        setSelectedProfessional(prof);
                        setStep(3);
                      }}
                      className={`p-4 rounded-2xl border text-left flex flex-col justify-between transition h-full cursor-pointer hover:border-amber-500 ${
                        selectedProfessional?.id === prof.id
                          ? "bg-amber-500/10 border-amber-500 dark:bg-amber-500/5"
                          : "bg-stone-50 dark:bg-zinc-850 hover:bg-stone-100 dark:hover:bg-zinc-800 border-stone-200 dark:border-zinc-800"
                      }`}
                      id={`prof-select-card-${prof.id}`}
                    >
                      <div className="flex items-center gap-3.5 mb-2.5">
                        <img 
                          src={prof.avatar} 
                          referrerPolicy="no-referrer" 
                          alt={prof.name} 
                          className="w-12 h-12 rounded-xl object-cover border-2 border-stone-200 dark:border-zinc-700 shrink-0 shadow-sm" 
                        />
                        <div className="min-w-0">
                          <h5 className="font-bold text-sm text-stone-900 dark:text-zinc-100 truncate">{prof.name}</h5>
                          <p className="text-[11px] text-amber-600 dark:text-amber-400 font-semibold truncate leading-none mt-0.5">{prof.role}</p>
                        </div>
                      </div>

                      <p className="text-[11px] text-stone-500 dark:text-zinc-400 line-clamp-2 leading-relaxed min-h-[32px] mb-3">{prof.bio}</p>

                      <div className="flex border-t border-stone-150/50 dark:border-zinc-800/50 pt-2.5 items-center justify-between text-xxs font-mono text-stone-400 w-full">
                        <span className="flex items-center gap-1.5" title="Média de satisfação geral">
                          ★ <strong className="text-yellow-500">{prof.rating.toFixed(1)}</strong> ({prof.ratingCount} avaliações)
                        </span>
                        <span className="font-extrabold uppercase text-[9px] text-amber-500 tracking-wide font-sans flex items-center gap-0.5">
                          Agendar <ArrowRight className="w-3 h-3" />
                        </span>
                      </div>
                    </button>
                ))}
              </div>
            </div>
          )}

          {/* STEP 3: DATE & TIME SELECTOR LOOP */}
          {step === 3 && (
            <div className="space-y-4 animate-fade-in" id="step-3-calendars">
              <div>
                <h4 className="font-black text-stone-900 dark:text-zinc-100 tracking-tight text-lg">Quando você gostaria de vir?</h4>
                <p className="text-xs text-stone-500 dark:text-zinc-400">Escolha o dia e o horário perfeito em tempo real na agenda do profissional.</p>
              </div>

              {/* Day selection timeline carousel */}
              <div className="space-y-2">
                <p className="text-[10px] uppercase font-bold text-stone-400 tracking-wider">Passo A: Selecione o Dia</p>
                <div className="flex gap-2 overflow-x-auto pb-2 no-scrollbar" id="dates-carousel">
                  {generateAvailableDates().map((day) => (
                    <button
                      key={day.formattedDate}
                      disabled={day.isBlocked}
                      onClick={() => {
                        setSelectedDate(day.formattedDate);
                        setSelectedTime(""); // Reset time on date change
                      }}
                      className={`p-2.5 rounded-xl flex flex-col items-center justify-center min-w-[65px] h-[78px] shrink-0 border transition-all ${
                        day.isBlocked 
                          ? "bg-stone-100 text-stone-300 dark:bg-zinc-950/20 dark:text-zinc-800 border-stone-150 dark:border-zinc-850 cursor-not-allowed opacity-50"
                          : selectedDate === day.formattedDate
                            ? "bg-amber-500 border-amber-500 text-zinc-950 shadow-md shadow-amber-500/10 scale-103 font-bold"
                            : "bg-stone-50 border-stone-200 text-stone-700 dark:bg-zinc-850 dark:border-zinc-800 dark:text-zinc-200 hover:border-amber-400"
                      }`}
                      id={`day-selector-btn-${day.formattedDate}`}
                    >
                      <span className="text-[10px] uppercase tracking-wider font-semibold opacity-85 leading-none">{day.weekday}</span>
                      <span className="text-lg font-black tracking-tighter leading-none my-1">{day.dayNum}</span>
                      <span className="text-[9px] uppercase font-bold leading-none">{day.month}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Time grid selection based on selectedDate */}
              {selectedDate && (
                <div className="space-y-2 pt-2 border-t border-stone-100 dark:border-zinc-805" id="time-hours-grid">
                  <p className="text-[10px] uppercase font-bold text-stone-400 tracking-wider">Passo B: Horários Livres para {new Date(selectedDate + "T00:00:00").toLocaleDateString("pt-BR", { day: "numeric", month: "long" })}</p>
                  
                  {generateTimeSlots().length === 0 ? (
                    <div className="p-8 text-center text-xs text-stone-400 bg-stone-50 dark:bg-zinc-850 rounded-2xl border border-stone-150 dark:border-zinc-800">
                      Nenhum slot livre localizado para esta data com o profissional. Tente selecionar outro dia no carrossel acima.
                    </div>
                  ) : (
                    <div className="grid grid-cols-4 sm:grid-cols-6 gap-2" id="slots-holder">
                      {generateTimeSlots().map((slot) => (
                        <button
                          key={slot.timeLabel}
                          disabled={!slot.isAvailable}
                          onClick={() => setSelectedTime(slot.timeLabel)}
                          className={`py-2 px-1 text-xs font-mono font-bold rounded-lg border transition text-center ${
                            !slot.isAvailable
                              ? "bg-stone-100 text-stone-300 dark:bg-zinc-950/10 dark:text-zinc-800 border-stone-150 dark:border-zinc-850 cursor-not-allowed line-through"
                              : selectedTime === slot.timeLabel
                                ? "bg-amber-500 border-amber-500 text-zinc-950 shadow-md shadow-amber-500/10 font-bold"
                                : "bg-white border-stone-200 text-stone-700 dark:bg-zinc-900 dark:border-zinc-800 dark:text-zinc-200 hover:border-amber-400"
                          }`}
                          id={`time-slot-btn-${slot.timeLabel}`}
                        >
                          {slot.timeLabel}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {/* STEP 4: CUSTOMER CONTACT FORM AND NOTES */}
          {step === 4 && (
            <form onSubmit={handleFinalSubmit} className="space-y-4 animate-fade-in" id="step-4-form">
              <div>
                <h4 className="font-black text-stone-900 dark:text-zinc-100 tracking-tight text-lg">Excelente! Forneça seus dados de contato</h4>
                <p className="text-xs text-stone-500 dark:text-zinc-400">Necessário para manter o envio de atualizações e confirmações automáticas do seu agendamento.</p>
              </div>

              {/* Review summary box */}
              <div className="p-4 rounded-2xl bg-amber-500/5 border border-amber-500/15 text-xs text-stone-700 dark:text-zinc-300 grid grid-cols-2 gap-3" id="appointment-summary">
                <div>
                  <p className="font-bold text-[10px] uppercase text-stone-450 tracking-wider">Serviço</p>
                  <p className="font-extrabold text-stone-900 dark:text-zinc-100">{selectedService?.name}</p>
                  <p className="font-mono text-[10px] text-stone-400 mt-0.5">R$ {selectedService?.price.toFixed(2)} - {selectedService?.durationMinutes} min</p>
                </div>
                <div>
                  <p className="font-bold text-[10px] uppercase text-stone-450 tracking-wider">Profissional & Data</p>
                  <p className="font-extrabold text-stone-900 dark:text-zinc-100 truncate">{selectedProfessional?.name}</p>
                  <p className="font-mono text-[10px] text-stone-400 mt-0.5">
                    {new Date(selectedDate + "T00:00:00").toLocaleDateString("pt-BR", { day: "numeric", month: "short" })} às {selectedTime} hrs
                  </p>
                </div>
              </div>

              <div className="space-y-3" id="client-fields">
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-stone-500 mb-1.5">Nome Completo *</label>
                  <input
                    type="text"
                    required
                    value={clientName}
                    onChange={(e) => setClientName(e.target.value)}
                    placeholder="Ex: Carlos Eduardo de Oliveira"
                    className="w-full text-sm bg-stone-50 dark:bg-zinc-850 px-4 py-2.5 rounded-xl border border-stone-200 dark:border-zinc-800 text-stone-950 dark:text-zinc-50 focus:outline-none focus:border-amber-500"
                    id="client-name-input"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold uppercase tracking-wider text-stone-500 mb-1.5">E-mail Cadastrado *</label>
                    <input
                      type="email"
                      required
                      value={clientEmail}
                      onChange={(e) => setClientEmail(e.target.value)}
                      placeholder="seu.email@exemplo.com"
                      className="w-full text-sm bg-stone-50 dark:bg-zinc-850 px-4 py-2.5 rounded-xl border border-stone-200 dark:border-zinc-800 text-stone-950 dark:text-zinc-50 focus:outline-none focus:border-amber-500"
                      id="client-email-input"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold uppercase tracking-wider text-stone-500 mb-1.5">WhatsApp / Celular com DDD *</label>
                    <input
                      type="tel"
                      required
                      value={clientPhone}
                      onChange={(e) => setClientPhone(e.target.value)}
                      placeholder="Ex: 11999998888"
                      className="w-full text-sm bg-stone-50 dark:bg-zinc-850 px-4 py-2.5 rounded-xl border border-stone-200 dark:border-zinc-800 text-stone-950 dark:text-zinc-50 focus:outline-none focus:border-amber-500"
                      id="client-phone-input"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-stone-500 mb-1.5">Observações ou Preferências Especiais (Informativo)</label>
                  <textarea
                    rows={2}
                    value={clientNotes}
                    onChange={(e) => setClientNotes(e.target.value)}
                    placeholder="Ex: Tenho alergia a loção pós-barba mentolada, prefiro cortador mais suave."
                    className="w-full text-xs bg-stone-50 dark:bg-zinc-850 px-4 py-2.5 rounded-xl border border-stone-200 dark:border-zinc-800 text-stone-950 dark:text-zinc-50 focus:outline-none focus:border-amber-500 resize-none"
                    id="client-notes-input"
                  />
                </div>
              </div>

              {errorMessage && (
                <div className="p-3 rounded-xl bg-rose-50 text-rose-600 dark:bg-rose-950/20 dark:text-rose-400 text-xs font-bold leading-relaxed">
                  ⚠️ {errorMessage}
                </div>
              )}
            </form>
          )}

          {/* STEP 5: SUCCESS / CHECKOUT COMPLETION DISPLAY */}
          {step === 5 && completedBooking && (
            <div className="text-center space-y-5 py-4 animate-scale-up" id="success-view-content">
              <div className="w-16 h-16 rounded-full bg-emerald-100 dark:bg-emerald-950/30 flex items-center justify-center text-emerald-500 mx-auto mb-2.5 border border-emerald-500/20 shadow-md">
                <CheckCircle2 className="w-9 h-9 animate-bounce" />
              </div>
              
              <div>
                <h4 className="font-black text-stone-900 dark:text-zinc-100 text-xl tracking-tight">Tudo pronto para o seu atendimento!</h4>
                <p className="text-xs text-stone-500 dark:text-zinc-400 mt-1 max-w-sm mx-auto">
                  Agendamento confirmado. O profissional <strong>{completedBooking.professionalName}</strong> estará te aguardando no horário programado.
                </p>
              </div>

              {/* Detailed Summary ticket */}
              <div className="p-5 rounded-2xl bg-stone-50 dark:bg-zinc-950 text-xs text-left max-w-md mx-auto border border-stone-200 dark:border-zinc-850 shadow-inner space-y-2" id="ticket-receipt">
                <div className="flex justify-between border-b border-dashed border-stone-200 dark:border-zinc-800 pb-2">
                  <span className="text-stone-400 font-medium">Protocolo</span>
                  <span className="font-mono font-bold uppercase text-[10px] text-stone-500 dark:text-zinc-400">{completedBooking.id}</span>
                </div>
                
                <div className="space-y-1 pt-1 text-stone-700 dark:text-zinc-100 font-sans">
                  <p className="flex justify-between">
                    <span>Serviço:</span>
                    <strong className="text-stone-900 dark:text-white">{completedBooking.serviceName}</strong>
                  </p>
                  <p className="flex justify-between">
                    <span>Profissional:</span>
                    <span className="font-bold">{completedBooking.professionalName}</span>
                  </p>
                  <p className="flex justify-between">
                    <span>Data Escolhida:</span>
                    <span className="font-bold text-amber-600 dark:text-amber-400">
                      {new Date(completedBooking.date + "T00:00:00").toLocaleDateString("pt-BR", { weekday: "long", day: "numeric", month: "long" })}
                    </span>
                  </p>
                  <p className="flex justify-between">
                    <span>Horário do Atendimento:</span>
                    <span className="font-bold text-amber-600 dark:text-amber-400 font-mono text-sm">{completedBooking.time} hrs</span>
                  </p>
                  <p className="flex justify-between pt-1 border-t border-stone-200/50 dark:border-zinc-800/50 mt-1">
                    <span>Preço Médio Estimado:</span>
                    <span className="font-mono font-black text-emerald-600 dark:text-emerald-400">R$ {completedBooking.servicePrice.toFixed(2)}</span>
                  </p>
                </div>
              </div>

              {/* Simulated messaging dispatcher notification templates */}
              <div className="max-w-md mx-auto p-4 rounded-xl bg-emerald-500/5 border border-emerald-500/20 text-xxs leading-relaxed text-stone-600 dark:text-zinc-300 text-left space-y-2.5" id="simulated-notification">
                <div className="flex items-center gap-2 text-emerald-600 dark:text-emerald-400 font-bold uppercase tracking-wider text-[9px] font-sans">
                  <MessageSquare className="w-4 h-4" />
                  Notificação WhatsApp Automática (Simulado)
                </div>
                <p className="text-[11px] text-stone-550 dark:text-zinc-400 leading-normal">
                  Seu telefone cadastrado (<strong>{completedBooking.customerPhone}</strong>) receberá um aviso prévio no WhatsApp. Copie o template da notificação abaixo:
                </p>
                <div className="bg-white dark:bg-zinc-900 p-2.5 rounded-lg border border-emerald-500/20 font-sans text-xs italic text-stone-500 dark:text-zinc-400 relative">
                  "{getWppTemplateMessage()}"
                  <button 
                    onClick={copyWppMessage}
                    className="absolute bottom-1 right-1 p-1 bg-emerald-500 hover:bg-emerald-600 font-bold text-white text-[9px] rounded-md tracking-wider flex items-center gap-1 cursor-pointer"
                  >
                    <Copy className="w-3 h-3" />
                    {copiedText ? "Copiado!" : "Copiar"}
                  </button>
                </div>
                <p className="text-[10px] text-amber-600 dark:text-amber-400 flex items-center gap-1 mt-1 font-semibold">
                  <Shield className="w-3.5 h-3.5 fill-amber-500 text-stone-900" />
                  Atualizamos o painel administrativo e seu histórico local com esta reserva.
                </p>
              </div>
            </div>
          )}

        </div>

        {/* Modal Controls Footer bar */}
        <div className="px-6 py-4.5 bg-gray-50 dark:bg-zinc-950 border-t border-stone-100 dark:border-zinc-805 flex justify-between items-center" id="scheduler-footer">
          {step > 1 && step < 5 ? (
            <button
              onClick={() => setStep(step - 1)}
              className="px-4 py-2 bg-stone-100 hover:bg-stone-200 dark:bg-zinc-850 dark:hover:bg-zinc-805 rounded-xl text-xs font-bold text-stone-700 dark:text-zinc-300 flex items-center gap-1 cursor-pointer"
              id="scheduler-back-btn"
            >
              <ChevronLeft className="w-4 h-4" /> Voltar
            </button>
          ) : (
            <button
              onClick={onClose}
              className="px-4 py-2 bg-stone-100 hover:bg-stone-200 dark:bg-zinc-850 dark:hover:bg-zinc-805 rounded-xl text-xs font-bold text-stone-700 dark:text-zinc-300 cursor-pointer"
              id="scheduler-cancel-btn"
            >
              {step === 5 ? "Fechar" : "Cancelar"}
            </button>
          )}

          {step < 4 && (
            <button
              disabled={(step === 1 && !selectedService) || (step === 2 && !selectedProfessional) || (step === 3 && (!selectedDate || !selectedTime))}
              onClick={() => setStep(step + 1)}
              className="px-5 py-2 rounded-xl bg-amber-500 disabled:bg-stone-200 dark:disabled:bg-zinc-805 disabled:text-stone-400 text-zinc-950 font-black text-xs transition flex items-center gap-1 cursor-pointer"
              id="scheduler-next-btn"
            >
              Avançar <ChevronRight className="w-4 h-4" />
            </button>
          )}

          {step === 4 && (
            <button
              onClick={handleFinalSubmit}
              disabled={submitting}
              className="px-5 py-2 rounded-xl bg-amber-500 disabled:bg-stone-200 text-zinc-950 font-black text-xs transition flex items-center gap-1 cursor-pointer"
              id="scheduler-confirm-btn"
            >
              {submitting ? "Confirmando..." : "Confirmar Agendamento ✓"}
            </button>
          )}

          {step === 5 && (
            <button
              onClick={onClose}
              className="px-6 py-2 rounded-xl bg-amber-500 text-zinc-950 font-black text-xs cursor-pointer"
              id="scheduler-finish-btn"
            >
              Pronto, Fechar!
            </button>
          )}
        </div>

      </div>
    </div>
  );
}
