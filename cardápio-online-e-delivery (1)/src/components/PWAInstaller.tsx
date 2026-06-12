/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { Download, Smartphone, Share, PlusSquare, X } from "lucide-react";

export function PWAInstaller() {
  const [showPrompt, setShowPrompt] = useState(false);
  const [platform, setPlatform] = useState<"ios" | "android" | "other">("other");

  useEffect(() => {
    // Detect OS
    const userAgent = window.navigator.userAgent.toLowerCase();
    const isIos = /iphone|ipad|ipod/.test(userAgent);
    const isAndroid = /android/.test(userAgent);

    if (isIos) {
      setPlatform("ios");
    } else if (isAndroid) {
      setPlatform("android");
    }

    // Check if or already in standalone (installed)
    const isStandalone = window.matchMedia("(display-mode: standalone)").matches || 
                          (window.navigator as any).standalone === true;

    // Show popup after 3 seconds if not installed already
    if (!isStandalone) {
      const timer = setTimeout(() => {
        setShowPrompt(true);
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, []);

  if (!showPrompt) return null;

  return (
    <div className="fixed bottom-4 left-4 right-4 md:left-auto md:right-4 md:max-w-sm z-30 animate-in slide-in-from-bottom duration-300" id="pwa-widget-wrapper">
      <div className="bg-zinc-950 dark:bg-zinc-900 text-white rounded-2xl shadow-2xl p-4 border border-zinc-800 flex items-start gap-3 relative" id="pwa-container-box">
        {/* Close */}
        <button
          onClick={() => setShowPrompt(false)}
          className="absolute top-2.5 right-2 text-zinc-400 hover:text-white cursor-pointer transition text-xs font-bold"
          id="close-pwa-btn"
        >
          ✕
        </button>

        {/* Brand Icon */}
        <div className="w-11 h-11 bg-amber-500 text-black rounded-xl flex items-center justify-center shrink-0 shadow-lg" id="pwa-logo-container">
          <Smartphone className="w-6 h-6 stroke-[2px]" />
        </div>

        {/* Information text */}
        <div className="flex-1 min-w-0 pr-4" id="pwa-details">
          <span className="bg-amber-500/10 text-amber-400 font-extrabold text-[9px] uppercase tracking-wider px-2 py-0.5 rounded-full inline-block mb-1">
            Cardápio Instalável
          </span>
          <h4 className="font-extrabold text-sm tracking-tight mb-1 text-zinc-100 flex items-center gap-1">
            Instalar no seu celular!
          </h4>
          <p className="text-zinc-400 text-xxs leading-relaxed mb-2.5">
            Baixe nosso aplicativo para pedidos ultra-rápidos, cupons exclusivos e navegação sem internet.
          </p>

          {/* Platform Specific custom guide lines */}
          {platform === "ios" ? (
            <div className="text-xxs text-amber-500 font-medium flex items-center gap-1.5 flex-wrap" id="pwa-ios-instructions">
              <span>Toque em</span>
              <Share className="w-3.5 h-3.5 inline inline-block text-zinc-300" />
              <span>depois selecione</span>
              <span className="font-bold border border-zinc-850 px-1 py-0.5 rounded flex items-center gap-1 bg-zinc-900">
                <PlusSquare className="w-3 h-3 text-zinc-100 inline" /> Adicionar à Tela Inicial
              </span>
            </div>
          ) : platform === "android" ? (
            <div className="text-xxs text-amber-500 font-medium flex items-center gap-2" id="pwa-android-instructions">
              <span>Toque em</span>
              <span className="font-bold">••• (Menu)</span>
              <span>e clique em</span>
              <span className="font-extrabold underline uppercase tracking-wide">"Instalar aplicativo"</span>
            </div>
          ) : (
            <div className="text-xxs text-amber-500 font-medium" id="pwa-desktop-instructions">
              Adicione aos seus favoritos ou instale diretamente pelas configurações de seu navegador Chrome/Edge!
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
