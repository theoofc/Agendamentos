/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { Search, Clock, Sparkles, Scissors, CornerDownRight, CheckSquare } from "lucide-react";
import { Service, Category } from "../types";

interface ServiceSectionProps {
  services: Service[];
  categories: Category[];
  onSelectService: (service: Service) => void;
}

export function ServiceSection({
  services,
  categories,
  onSelectService
}: ServiceSectionProps) {
  const [selectedCategoryId, setSelectedCategoryId] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState("");

  const filteredServices = services.filter((s) => {
    const matchesCategory = selectedCategoryId === "all" || s.categoryId === selectedCategoryId;
    const matchesSearch = s.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          s.description.toLowerCase().includes(searchQuery.toLowerCase());
    return s.active && matchesCategory && matchesSearch;
  });

  return (
    <section className="py-6 px-4 max-w-6xl mx-auto space-y-6" id="services-catalog-view">
      
      {/* Search and Categories row */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white dark:bg-zinc-900 p-5 rounded-2xl border border-stone-200/65 dark:border-zinc-850 shadow-sm text-left" id="filters-dock">
        <div className="space-y-1" id="filters-intro">
          <h3 className="font-extrabold text-stone-900 dark:text-zinc-50 text-base tracking-tight flex items-center gap-1.5 uppercase tracking-wide">
            <Scissors className="w-5 h-5 text-amber-500 shrink-0" /> Grade de Serviços
          </h3>
          <p className="text-xxs text-stone-450 dark:text-zinc-400">Classificados por categoria. Encontre e agende no melhor horário.</p>
        </div>

        {/* Action input search */}
        <div className="relative w-full md:max-w-xs" id="search-input-box">
          <Search className="absolute left-3.5 top-3.5 w-4 h-4 text-stone-400 dark:text-zinc-500" />
          <input
            type="text"
            placeholder="Pesquisar serviço..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full text-xs pl-10 pr-4 py-3 rounded-xl border border-stone-250 dark:border-zinc-800 bg-stone-50 dark:bg-zinc-950 text-stone-900 dark:text-zinc-50 focus:outline-none focus:border-amber-500 font-sans"
            id="product-search-input"
          />
        </div>
      </div>

      {/* Horizontal categories list tabs */}
      <div className="flex gap-2 overflow-x-auto pb-1.5 no-scrollbar px-1" id="catalog-tags">
        <button
          onClick={() => setSelectedCategoryId("all")}
          className={`px-4.5 py-2 rounded-xl text-xs font-bold transition whitespace-nowrap border cursor-pointer ${
            selectedCategoryId === "all"
              ? "bg-amber-500 text-zinc-950 border-amber-500 font-extrabold shadow-sm"
              : "bg-white border-stone-200 text-stone-600 dark:bg-zinc-900 dark:border-zinc-800 dark:text-zinc-300 hover:border-amber-500"
          }`}
          id="category-tag-all"
        >
          🗂️ Ver todos
        </button>

        {categories.map((cat) => (
          <button
            key={cat.id}
            onClick={() => setSelectedCategoryId(cat.id)}
            className={`px-4.5 py-2 rounded-xl text-xs font-bold transition whitespace-nowrap border cursor-pointer ${
              selectedCategoryId === cat.id
                ? "bg-amber-500 text-zinc-950 border-amber-500 font-extrabold shadow-sm"
                : "bg-white border-stone-200 text-stone-600 dark:bg-zinc-900 dark:border-zinc-800 dark:text-zinc-300 hover:border-amber-500"
            }`}
            id={`category-tag-${cat.id}`}
          >
            {cat.icon || "★"} {cat.name}
          </button>
        ))}
      </div>

      {/* Services Grid cards */}
      {filteredServices.length === 0 ? (
        <div className="text-center py-12 p-8 bg-white dark:bg-zinc-900 border border-stone-200/50 dark:border-zinc-850 rounded-2xl" id="services-fallback">
          <p className="text-sm text-stone-400">Nenhum serviço correspondente localizado. Tente outra busca ou categoria!</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4.5" id="services-cards-grid">
          {filteredServices.map((service) => (
            <div
              key={service.id}
              className="bg-white dark:bg-zinc-900 border border-stone-200/50 dark:border-zinc-850 p-5 rounded-3xl flex flex-col sm:flex-row items-center gap-5 hover:shadow-lg transition-all text-left relative overflow-hidden"
              id={`service-card-${service.id}`}
            >
              {/* Service Picture */}
              <div className="w-[110px] h-[110px] rounded-2xl overflow-hidden shrink-0 border border-stone-100 dark:border-zinc-800 relative bg-stone-50 md:shadow-inner">
                <img 
                  src={service.image} 
                  referrerPolicy="no-referrer" 
                  alt={service.name} 
                  className="w-full h-full object-cover transform hover:scale-105 transition-transform" 
                />
              </div>

              {/* Service description details */}
              <div className="flex-1 space-y-1 text-center sm:text-left min-w-0" id={`service-info-${service.id}`}>
                <h4 className="font-extrabold text-stone-900 dark:text-zinc-100 text-[15px] tracking-tight truncate flex items-center justify-center sm:justify-start gap-1">
                  {service.name}
                </h4>
                <p className="text-xs text-stone-550 dark:text-zinc-400 leading-relaxed font-normal line-clamp-2 min-h-[32px]">
                  {service.description}
                </p>

                {/* Grid stats dur & tags */}
                <div className="flex items-center justify-center sm:justify-start gap-3 text-xxs font-mono text-stone-400 dark:text-zinc-500 pt-1">
                  <span className="flex items-center gap-1.5 bg-stone-50 dark:bg-zinc-950 px-2.5 py-1 rounded-lg border dark:border-zinc-850 font-bold">
                    <Clock className="w-3.5 h-3.5 text-amber-500" /> {service.durationMinutes} minutos
                  </span>
                  <span className="flex items-center gap-1 bg-amber-500/5 text-amber-600 dark:text-amber-400 px-2 py-1.5 rounded-lg border border-amber-500/10 font-sans font-bold">
                    ★ Premium
                  </span>
                </div>

                {/* Pricing row with CTA */}
                <div className="flex items-center justify-between pt-2">
                  <span className="text-base font-black text-amber-600 dark:text-amber-400 font-mono">
                    R$ {service.price.toFixed(2)}
                  </span>
                  <button
                    onClick={() => onSelectService(service)}
                    className="px-4 py-2 bg-amber-500 hover:bg-amber-400 text-zinc-950 font-extrabold rounded-full text-xs transition duration-150 transform hover:scale-[1.01] flex items-center gap-1 shadow-md shadow-amber-500/10 cursor-pointer"
                    id={`btn-agendar-${service.id}`}
                  >
                    Agendar Horário
                  </button>
                </div>
              </div>

            </div>
          ))}
        </div>
      )}

    </section>
  );
}
