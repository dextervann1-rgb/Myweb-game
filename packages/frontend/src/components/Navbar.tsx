"use client";

import React, { useState } from "react";
import { Menu, X, Shield } from "lucide-react";

interface NavbarProps {
  onEnterRealm?: () => void;
}

const NAV_ITEMS = [
  { label: "Play", id: "play-alpha" },
  { label: "Vision", id: "abba-vision" },
  { label: "Stories", id: "survivor-stories" },
];

export default function Navbar({ onEnterRealm }: NavbarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleNavClick = (id: string) => {
    setMobileMenuOpen(false);
    const element = document.getElementById(id);
    if (element) element.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const handlePlayClick = () => {
    onEnterRealm?.();
    handleNavClick("play-alpha");
  };

  return (
    <header className="sticky top-0 z-50 border-b border-[#D4AF37]/20 bg-[#080B12]/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <button type="button" onClick={() => handleNavClick("play-alpha")} className="group flex items-center gap-3 text-left" aria-label="Go to ÒMEGA play area">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-br from-[#D4AF37] to-[#8A6A1C] p-px shadow-[0_0_15px_rgba(212,175,55,0.3)]">
            <div className="flex h-full w-full items-center justify-center rounded-[7px] bg-[#090D16]">
              <span className="text-lg font-bold tracking-tighter text-[#D4AF37]">Ω</span>
            </div>
          </div>
          <div>
            <span className="text-xl font-black tracking-wider text-[#F5F1E8] transition-colors group-hover:text-[#D4AF37]">ÒMEGA</span>
            <span className="-mt-1 block text-[9px] font-semibold uppercase tracking-widest text-[#0052FF]">On BASE</span>
          </div>
        </button>

        <nav className="hidden items-center gap-7 text-xs font-bold uppercase tracking-[0.16em] text-[#F5F1E8]/80 md:flex" aria-label="Primary navigation">
          {NAV_ITEMS.map((item) => (
            <button key={item.id} type="button" onClick={() => item.id === "play-alpha" ? handlePlayClick() : handleNavClick(item.id)} className="cursor-pointer transition-colors hover:text-[#D4AF37]">
              {item.label}
            </button>
          ))}
        </nav>

        <button type="button" onClick={() => setMobileMenuOpen((open) => !open)} className="inline-flex items-center gap-2 rounded-lg border border-[#D4AF37]/30 px-3 py-2 text-xs font-bold uppercase tracking-wider text-[#F5F1E8] transition-colors hover:border-[#D4AF37] hover:text-[#D4AF37] md:hidden" aria-expanded={mobileMenuOpen} aria-controls="mobile-primary-menu">
          {mobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          <span>Menu</span>
        </button>
      </div>

      {mobileMenuOpen && (
        <nav id="mobile-primary-menu" className="border-t border-[#D4AF37]/20 bg-[#090D16] px-4 py-3 md:hidden" aria-label="Mobile primary navigation">
          <div className="mx-auto flex max-w-7xl flex-col gap-1">
            {NAV_ITEMS.map((item) => (
              <button key={item.id} type="button" onClick={() => item.id === "play-alpha" ? handlePlayClick() : handleNavClick(item.id)} className="flex items-center gap-3 rounded-lg px-3 py-3 text-left text-sm font-bold uppercase tracking-wider text-[#F5F1E8] transition-colors hover:bg-[#D4AF37]/10 hover:text-[#D4AF37]">
                {item.id === "play-alpha" && <Shield className="h-4 w-4 text-[#D4AF37]" />}
                <span>{item.label}</span>
              </button>
            ))}
          </div>
        </nav>
      )}
    </header>
  );
}
