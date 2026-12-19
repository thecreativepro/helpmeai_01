import React from 'react';
import { MapPin } from 'lucide-react';

interface LandingHeaderProps {
  onTrySimulator: () => void;
}

export const LandingHeader: React.FC<LandingHeaderProps> = ({
  onTrySimulator,
}) => {
  const navLinks = [
    { href: '#how-it-works', label: 'How It Works' },
    { href: '#postcode-advantage', label: 'Postcode + Map' },
    { href: '#live-demo', label: 'Live Demo' },
    { href: '#pilot-plan', label: 'Pilot Plan' },
  ];

  return (
    <header className="sticky top-0 z-40 bg-white/80 backdrop-blur-md border-b border-slate-200/70 shadow-xs">
      <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between gap-8">
        {/* Left: Bold wordmark with crisp civic location mark */}
        <a
          href="#"
          className="group inline-flex items-center gap-2 text-lg font-bold tracking-tight text-[#0F172A] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1E3A8A]"
        >
          <span
            aria-hidden="true"
            className="w-7 h-7 rounded-lg bg-gradient-to-br from-[#0F172A] to-[#1E3A8A] text-white flex items-center justify-center shadow-xs transition-transform duration-200 group-hover:scale-105"
          >
            <MapPin className="w-4 h-4 text-[#DC2626]" />
          </span>
          <span>HELPME AI</span>
        </a>

        {/* Center: Clean single-line navigation links */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-7"
        >
          {navLinks.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="text-sm font-medium text-slate-600 hover:text-[#0F172A] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Right: Primary Simulator CTA */}
        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onTrySimulator}
            className="btn-sheen px-4 py-2 text-xs font-semibold text-white bg-gradient-to-r from-[#0F172A] to-[#1E3A8A] rounded-lg hover:from-[#1E3A8A] hover:to-[#2563EB] hover:-translate-y-0.5 active:translate-y-0 transition-all shadow-xs whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E3A8A]"
          >
            Try Live Simulator
          </button>
        </div>
      </div>
    </header>
  );
};
