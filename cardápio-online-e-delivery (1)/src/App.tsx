/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { 
  Scissors, Sparkles, Star, Calendar, Clock, MapPin, Phone, 
  MessageSquare, ChevronRight, User, ShieldAlert, Award, CalendarCheck, Check 
} from "lucide-react";
import { StoreConfig, Service, Category, Professional, BlockedDate, Review, CustomerProfile } from "./types";
import { Header } from "./components/Header";
import { ServiceSection } from "./components/ServiceSection";
import { InteractiveSchedulerModal } from "./components/InteractiveSchedulerModal";
import { CustomerCenterPortal } from "./components/CustomerCenterPortal";
import { AdminPanel } from "./components/AdminPanel";
import { ReviewSection } from "./components/ReviewSection";
import { PWAInstaller } from "./components/PWAInstaller";

export default function App() {
  // Database datasets loaded from back-end
  const [config, setConfig] = useState<StoreConfig | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [services, setServices] = useState<Service[]>([]);
  const [professionals, setProfessionals] = useState<Professional[]>([]);
  const [blockedDates, setBlockedDates] = useState<BlockedDate[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);

  // Navigation tabs state: "home" | "services" | "client-area" | "admin"
  const [activeTab, setActiveTab] = useState<"home" | "services" | "client-area" | "admin">("home");

  // Client authentication state
  const [currentUser, setCurrentUser] = useState<CustomerProfile | null>(() => {
    const saved = localStorage.getItem("toro-customer-profile");
    return saved ? JSON.parse(saved) : null;
  });

  // Modal flow controllers
  const [selectedServiceToBook, setSelectedServiceToBook] = useState<Service | null>(null);
  const [isSchedulerOpen, setIsSchedulerOpen] = useState(false);

  // App Theme dark state manager
  const [isDarkMode, setIsDarkMode] = useState<boolean>(() => {
    const saved = localStorage.getItem("toro-dark-mode");
    if (saved !== null) return saved === "true";
    return window.matchMedia("(prefers-color-scheme: dark)").matches;
  });

  // Sync state variables on load
  useEffect(() => {
    localStorage.setItem("toro-dark-mode", String(isDarkMode));
    const root = window.document.documentElement;
    if (isDarkMode) {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }
  }, [isDarkMode]);

  // Save/clean customer profiles on changes
  useEffect(() => {
    if (currentUser) {
      localStorage.setItem("toro-customer-profile", JSON.stringify(currentUser));
    } else {
      localStorage.removeItem("toro-customer-profile");
    }
  }, [currentUser]);

  // Initial database call
  useEffect(() => {
    fetchDataset();
  }, []);

  const fetchDataset = async () => {
    try {
      // 1. Config
      const configRes = await fetch("/api/config");
      const configData = await configRes.json();
      setConfig(configData);

      // 2. Categories
      const categoriesRes = await fetch("/api/categories");
      const categoriesData = await categoriesRes.json();
      setCategories(categoriesData);

      // 3. Services
      const servicesRes = await fetch("/api/services");
      const servicesData = await servicesRes.json();
      setServices(servicesData);

      // 4. Professionals
      const profsRes = await fetch("/api/professionals");
      const profsData = await profsRes.json();
      setProfessionals(profsData);

      // 5. Blocked Dates
      const blocksRes = await fetch("/api/blocked-dates");
      const blocksData = await blocksRes.json();
      setBlockedDates(blocksData);

      // 6. Reviews
      const revsRes = await fetch("/api/reviews");
      const revsData = await revsRes.json();
      setReviews(revsData);

    } catch (err) {
      console.error("Critical error parsing booking datasets:", err);
    }
  };

  // Login handler
  const handleCustomerLogin = async (email: string, phone?: string): Promise<boolean> => {
    try {
      const res = await fetch("/api/customers/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, phone })
      });
      if (res.ok) {
        const profileResponse: CustomerProfile = await res.json();
        setCurrentUser(profileResponse);
        return true;
      }
      return false;
    } catch (e) {
      console.error(e);
      return false;
    }
  };

  const handleCustomerLogout = () => {
    setCurrentUser(null);
    setActiveTab("home");
  };

  const handleBookingCompletedFeedback = async (booking: any): Promise<boolean> => {
    // Re-fetch database stats for consistency
    await fetchDataset();
    return true;
  };

  const handleAddReviewCallback = async (newRev: { userName: string; rating: number; comment: string }) => {
    try {
      const res = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newRev)
      });
      if (res.ok) {
        // Sync
        const reviewsRes = await fetch("/api/reviews");
        const reviewsData = await reviewsRes.json();
        setReviews(reviewsData);
      }
    } catch (e) {
      console.error(e);
    }
  };

  const triggerSelectedServiceBooking = (service: Service) => {
    setSelectedServiceToBook(service);
    setIsSchedulerOpen(true);
  };

  const triggerEmptySchedulerBooking = () => {
    setSelectedServiceToBook(null);
    setIsSchedulerOpen(true);
  };

  // Get highlights from services
  const featuredServices = services.filter((s) => s.featured && s.active);

  if (!config) {
    return (
      <div className="min-h-screen bg-stone-50 dark:bg-zinc-950 flex flex-col items-center justify-center font-sans">
        <div className="text-center" id="global-loading">
          <div className="w-14 h-14 rounded-2xl bg-amber-500/15 border border-amber-500/20 flex items-center justify-center animate-bounce text-amber-500 mx-auto mb-4">
            <Scissors className="w-7 h-7" />
          </div>
          <h3 className="font-extrabold text-zinc-900 dark:text-zinc-50 tracking-tight text-lg">Carregando estúdio de beleza...</h3>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1 max-w-xs mx-auto leading-relaxed">
            Preparando cadeiras e higienizando acessórios premium...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FBFBFA] dark:bg-zinc-950 text-stone-900 dark:text-zinc-100 transition-colors duration-300 relative pb-12" id="root-theme-wrapper">
      
      {/* HEADER COMPONENT */}
      <Header
        config={config}
        isAdmin={activeTab === "admin"}
        onToggleAdmin={() => setActiveTab(activeTab === "admin" ? "home" : "admin")}
        showCustomerPortal={activeTab === "client-area"}
        onToggleCustomerPortal={() => setActiveTab(activeTab === "client-area" ? "home" : "client-area")}
        isDarkMode={isDarkMode}
        onToggleTheme={() => setIsDarkMode(!isDarkMode)}
        customerName={currentUser?.name}
        onLogoutCustomer={handleCustomerLogout}
      />

      {/* Dynamic Tab screens routing */}
      
      {/* 1. LAYOUT FOR HOME LANDING PAGE */}
      {activeTab === "home" && (
        <div className="space-y-12 animate-fade-in" id="home-landing-content">
          
          {/* AESTHETIC HERO PRESENTATION */}
          <section className="relative overflow-hidden pt-12 pb-16 px-4 max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 items-center text-left" id="home-hero">
            <div className="lg:col-span-7 space-y-6" id="hero-pitch">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-505/20 text-xs font-bold text-amber-600 dark:text-amber-400">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Estilo, Alinhamento e Bem-Estar Estético</span>
              </div>

              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black tracking-tight leading-[1.1] text-stone-900 dark:text-zinc-50 font-sans">
                Seu visual de alto padrão no <span className="text-amber-500 z-10 font-bold underline decoration-amber-500 decoration-wavy underline-offset-4">l'Étoile Studio</span>.
              </h1>
              
              <p className="text-sm sm:text-base text-stone-500 dark:text-zinc-400 font-medium leading-relaxed max-w-xl">
                Agende cortes, barba estilizada e tratamentos dermocosméticos de forma 100% online com confirmações automáticas por WhatsApp em segundos.
              </p>

              {/* Instant metrics or badgings under hero */}
              <div className="pt-2 flex flex-wrap gap-4" id="hero-actions">
                <button
                  onClick={triggerEmptySchedulerBooking}
                  className="px-6 py-3 rounded-2xl bg-amber-500 hover:bg-amber-400 text-zinc-950 font-black text-xs uppercase tracking-wider flex items-center gap-2 shadow-lg shadow-amber-500/15 cursor-pointer transform active:scale-98 transition"
                >
                  <CalendarCheck className="w-4 h-4" />
                  Agendar online agora
                </button>
                <button
                  onClick={() => setActiveTab("services")}
                  className="px-5 py-3 rounded-2xl bg-white border border-stone-250 hover:bg-stone-50 dark:bg-zinc-900 dark:border-zinc-800 dark:hover:bg-zinc-800 text-stone-700 dark:text-zinc-200 font-extrabold text-xs uppercase tracking-wider cursor-pointer"
                >
                  Explorar todos serviços
                </button>
              </div>

              {/* Info checklist grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-4 text-xs font-medium text-stone-550 dark:text-zinc-400" id="hero-checklist">
                <div className="flex items-center gap-2">
                  <span className="w-5 h-5 rounded-full bg-emerald-100 dark:bg-emerald-900/30 flex items-center justify-center text-emerald-600 dark:text-emerald-400"><Check className="w-3 h-3 stroke-[2.5]" /></span>
                  <span>Especialistas credenciados em Visagismo</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-5 h-5 rounded-full bg-emerald-100 dark:bg-emerald-900/30 flex items-center justify-center text-emerald-600 dark:text-emerald-400"><Check className="w-3 h-3 stroke-[2.5]" /></span>
                  <span>Ambiente climatizado e bar integrado</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-5 h-5 rounded-full bg-emerald-100 dark:bg-emerald-900/30 flex items-center justify-center text-emerald-600 dark:text-emerald-400"><Check className="w-3 h-3 stroke-[2.5]" /></span>
                  <span>Sem filas! Agendamento garantido com hora certa</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-5 h-5 rounded-full bg-emerald-100 dark:bg-emerald-900/30 flex items-center justify-center text-emerald-600 dark:text-emerald-400"><Check className="w-3 h-3 stroke-[2.5]" /></span>
                  <span>Lembretes automáticos no celular</span>
                </div>
              </div>
            </div>

            {/* Premium visual image mock representing barbershop aesthetic */}
            <div className="lg:col-span-5 relative mt-6 lg:mt-0" id="hero-image-mockup">
              <div className="absolute inset-0 bg-gradient-to-tr from-amber-500/10 to-transparent rounded-3xl" />
              <img 
                src="https://images.unsplash.com/photo-1503951914875-452162b0f3f1?auto=format&fit=crop&q=80&w=600" 
                referrerPolicy="no-referrer"
                className="w-full h-[360px] object-cover rounded-3xl border border-stone-200 dark:border-zinc-800 shadow-2xl shadow-stone-500/10" 
                alt="Aesthetic Barbershop Layout"
              />
              
              {/* Overlay card for credentials */}
              <div className="absolute -bottom-5 -left-5 bg-white dark:bg-zinc-900 p-4 rounded-2xl border dark:border-zinc-800 shadow-xl max-w-xs text-left hidden sm:flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-amber-500/15 flex items-center justify-center text-amber-500 shrink-0">
                  <Award className="w-5 h-5" />
                </div>
                <div>
                  <p className="font-sans font-black text-xs text-stone-900 dark:text-zinc-100">Avaliação do Google</p>
                  <p className="text-[10px] text-stone-400 dark:text-zinc-500">Média extraordinária de ★ 4.9</p>
                </div>
              </div>
            </div>
          </section>

          {/* BRONZE PROMOTIONAL HIGHLIGHT CAROLINE SECTION */}
          {featuredServices.length > 0 && (
            <section className="py-6 px-4 max-w-6xl mx-auto text-left space-y-4" id="promoted-shelf">
              <div className="flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-amber-500" />
                <h3 className="font-extrabold text-xs uppercase tracking-widest text-stone-400">Combos & Tratamentos em Destaque</h3>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6" id="promoted-grid">
                {featuredServices.slice(0, 3).map((service) => (
                  <div
                    key={service.id}
                    className="bg-white dark:bg-zinc-900 rounded-2xl border border-stone-200/50 dark:border-zinc-850 p-5 flex flex-col justify-between shadow-sm hover:shadow-md transition text-left"
                    id={`featured-card-${service.id}`}
                  >
                    <div>
                      <div className="h-40 w-full rounded-xl overflow-hidden mb-4 relative border">
                        <img src={service.image} className="w-full h-full object-cover" />
                        <span className="absolute top-2.5 left-2.5 bg-amber-500 text-zinc-950 font-black text-[9px] px-2 py-0.5 rounded-md uppercase tracking-wide">
                          Recomendado
                        </span>
                      </div>
                      
                      <h4 className="font-extrabold text-sm text-stone-900 dark:text-zinc-50">{service.name}</h4>
                      <p className="text-[11px] text-stone-500 dark:text-zinc-400 mt-1 line-clamp-2 leading-relaxed h-8">{service.description}</p>
                    </div>

                    <div className="flex items-center justify-between mt-4 pt-4 border-t border-stone-100 dark:border-zinc-850">
                      <div className="text-left font-sans">
                        <p className="font-mono font-black text-amber-600 dark:text-amber-400">R$ {service.price.toFixed(2)}</p>
                        <p className="text-[9px] text-stone-400 font-mono">🕒 {service.durationMinutes} min de sessão</p>
                      </div>
                      
                      <button
                        onClick={() => triggerSelectedServiceBooking(service)}
                        className="px-3 py-1.5 bg-zinc-950 dark:bg-white text-white dark:text-zinc-950 font-black text-[10px] rounded-lg tracking-wide uppercase hover:scale-101 cursor-pointer"
                      >
                        Agendar Horário
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* STORE CONFIG, LOCAL BADGES & OPERATIONAL SCHEDULES */}
          <section className="py-6 px-4 max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-6" id="location-hours-anchor">
            
            <div className="bg-white dark:bg-zinc-900 p-5 rounded-2xl border border-stone-200/50 dark:border-zinc-815 text-left space-y-3 shadow-sm" id="hours-card">
              <div className="w-9 h-9 bg-amber-500/10 text-amber-500 rounded-xl flex items-center justify-center border border-amber-500/15">
                <Clock className="w-5 h-5" />
              </div>
              <div>
                <h4 className="font-extrabold text-stone-850 dark:text-zinc-150 text-xs uppercase tracking-wider">Horários de Atendimento</h4>
                <p className="text-[11px] text-stone-400 mt-0.5">Segunda a Sábado de forma ininterrupta.</p>
              </div>
              <div className="space-y-1.5 pt-1 text-xs text-stone-600 dark:text-zinc-300 font-sans leading-relaxed">
                <p className="flex justify-between"><span>Segunda a Sexta:</span> <strong>09:00 às 20:00 hrs</strong></p>
                <p className="flex justify-between"><span>Sábado:</span> <strong>09:00 às 18:00 hrs</strong></p>
                <p className="flex justify-between text-rose-500 dark:text-rose-400"><span>Domingo:</span> <strong>Fechado</strong></p>
              </div>
            </div>

            <div className="bg-white dark:bg-zinc-900 p-5 rounded-2xl border border-stone-200/50 dark:border-zinc-815 text-left space-y-3 shadow-sm" id="address-card">
              <div className="w-9 h-9 bg-amber-500/10 text-amber-500 rounded-xl flex items-center justify-center border border-amber-500/15">
                <MapPin className="w-5 h-5" />
              </div>
              <div>
                <h4 className="font-extrabold text-stone-850 dark:text-zinc-150 text-xs uppercase tracking-wider">Como Chegar</h4>
                <p className="text-[11px] text-stone-400 mt-0.5">Estamos localizados em região nobre de São Paulo.</p>
              </div>
              <p className="text-xs text-stone-600 dark:text-zinc-300 leading-normal font-sans pt-1">
                {config.address || "Alameda Lorena, 1540 - Bairro Jardins, São Paulo (SP), CEP 01424-001"}
              </p>
              <a 
                href="https://maps.google.com" 
                target="_blank" 
                rel="noreferrer" 
                className="text-[10px] text-amber-500 font-bold hover:underline inline-flex items-center gap-1 font-sans"
              >
                Abrir direções no Waze ou Google Maps <ChevronRight className="w-3" />
              </a>
            </div>

            <div className="bg-white dark:bg-zinc-900 p-5 rounded-2xl border border-stone-200/50 dark:border-zinc-815 text-left space-y-3 shadow-sm" id="phone-card">
              <div className="w-9 h-9 bg-emerald-500/10 text-emerald-500 rounded-xl flex items-center justify-center border border-emerald-500/15">
                <Phone className="w-5 h-5" />
              </div>
              <div>
                <h4 className="font-extrabold text-stone-850 dark:text-zinc-150 text-xs uppercase tracking-wider">Contato Express</h4>
                <p className="text-[11px] text-stone-400 mt-0.5">Diga alô para tirar dúvidas do nosso espaço diretamente.</p>
              </div>
              <p className="text-xs text-stone-600 dark:text-zinc-300 leading-normal font-sans pt-1">
                WhatsApp Suporte: <strong className="text-emerald-500 font-mono">{config.phone || "(11) 99999-9999"}</strong>
              </p>
              <p className="text-[10px] text-stone-450 leading-relaxed dark:text-zinc-500">
                Lembrete: Agendamentos devem ser solicitados via botão "Agendar Online" acima.
              </p>
            </div>

          </section>

          {/* SOCIAL TRUST REVIEWS PORTLET CONTAINER */}
          <ReviewSection
            reviews={reviews}
            onAddReview={handleAddReviewCallback}
          />

        </div>
      )}

      {/* 2. SERVICES CATALOG GRID SCREEN */}
      {activeTab === "services" && (
        <ServiceSection
          services={services}
          categories={categories}
          onSelectService={triggerSelectedServiceBooking}
        />
      )}

      {/* 3. CONSUMER HISTORIC PORTAL ACCESS AREA */}
      {activeTab === "client-area" && (
        <CustomerCenterPortal
          customer={currentUser}
          onLogin={handleCustomerLogin}
          onLogout={handleCustomerLogout}
          professionals={professionals}
          services={services}
          onTriggerNewAppt={triggerEmptySchedulerBooking}
        />
      )}

      {/* 4. PRIVATE ADMINISTRATOR BACKOFFICE INTERFACES */}
      {activeTab === "admin" && (
        <AdminPanel
          products={services}
          categories={categories}
          config={config}
          onRefreshData={fetchDataset}
          onClose={() => setActiveTab("home")}
        />
      )}

      {/* DETAILED BOOKING GRID STEP MODAL OVERLAY */}
      <InteractiveSchedulerModal
        isOpen={isSchedulerOpen}
        onClose={() => setIsSchedulerOpen(false)}
        services={services}
        professionals={professionals}
        blockedDates={blockedDates}
        initialSelectedService={selectedServiceToBook}
        initialCustomer={currentUser}
        onBookingComplete={handleBookingCompletedFeedback}
      />

      {/* PWA AUTOMATION DESKTOP PROMPTER */}
      {activeTab !== "admin" && <PWAInstaller />}

      {/* PERSISTENT GENERAL FLOATING ACTION POINT SUPPORT */}
      {activeTab !== "admin" && (
        <div className="fixed bottom-6 right-6 flex flex-col gap-3.5 z-30" id="floating-actions">
          
          <a
            href={`https://wa.me/${config.phone || '5511999999999'}?text=Ol%C3%A1%2C+preciso+de+suporte+para+um+agendamento%21`}
            target="_blank"
            rel="noopener noreferrer"
            className="w-13 h-13 bg-emerald-500 hover:bg-emerald-600 text-white rounded-full flex items-center justify-center shadow-2xl border border-emerald-400 hover:scale-[1.05] transition-transform cursor-pointer"
            title="Suporte direto no WhatsApp"
            id="floating-wpp"
          >
            <MessageSquare className="w-5.5 h-5.5 stroke-[2.2px]" />
          </a>

          <button
            onClick={triggerEmptySchedulerBooking}
            className="w-15 h-15 bg-amber-500 hover:bg-amber-600 text-zinc-950 rounded-full flex flex-col items-center justify-center shadow-2xl hover:scale-[1.03] active:scale-97 transition border border-amber-450 cursor-pointer"
            title="Agendar horário no estúdio"
            id="floating-reserve-trigger"
          >
            <Calendar className="w-5 h-5" />
            <span className="text-[8px] font-black uppercase mt-0.5 tracking-wider font-sans">Agendar</span>
          </button>

        </div>
      )}

      {/* COMPREHENSIVE LANDING FOOTER */}
      <footer className="text-center text-zinc-400 text-xxs py-12 border-t border-stone-200 dark:border-zinc-900 bg-white dark:bg-zinc-950 font-sans mt-12" id="footer-copyright">
        <div className="max-w-6xl mx-auto px-4 flex flex-col sm:flex-row justify-between items-center gap-4">
          <div className="text-left">
            <p className="font-extrabold text-stone-850 dark:text-zinc-300 text-xs flex items-center gap-1">
              ✨ {config.name || "L'Étoile Studio"}
            </p>
            <p className="text-xxs text-stone-400 dark:text-zinc-550 mt-0.5">Segurança digital garantida com persistência local de dados.</p>
          </div>
          <p className="text-stone-400 dark:text-zinc-500">
            © 2026 {config.name || "L'Étoile Studio"}. Todos os direitos reservados.
          </p>
        </div>
      </footer>

    </div>
  );
}
