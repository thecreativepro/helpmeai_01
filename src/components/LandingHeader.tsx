import React, { useEffect, useState } from 'react';
import { MapPin, Menu, Radio, X } from 'lucide-react';

interface LandingHeaderProps {
  onTrySimulator: () => void;
  onOpenConsole: () => void;
}

export const LandingHeader: React.FC<LandingHeaderProps> = ({
  onTrySimulator,
  onOpenConsole,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navLinks = [
    { href: '#how-it-works', label: 'How It Works' },
    { href: '#postcode-advantage', label: 'Postcode Advantage' },
    { href: '#live-demo', label: 'Live Demo' },
    { href: '#pilot-plan', label: 'Pilot Plan' },
  ];

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileMenuOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mobileMenuOpen]);

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-xs border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        {/* Left: Bold wordmark with crisp civic location mark */}
        <a
          href="#"
          className="inline-flex items-center gap-2 text-lg font-bold tracking-tight text-[#0F172A] whitespace-nowrap shrink-0"
        >
          <span
            aria-hidden="true"
            className="w-7 h-7 rounded-lg bg-[#0F172A] text-white flex items-center justify-center"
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
              className="text-sm font-medium text-slate-600 hover:text-[#0F172A] hover:underline underline-offset-4 transition-surface whitespace-nowrap shrink-0"
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Right: Command Console + Simulator CTAs + Mobile Toggle */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onOpenConsole}
            className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#1E3A8A] bg-slate-50 border border-slate-200 rounded-lg hover:bg-slate-100 active:scale-[0.98] transition-surface whitespace-nowrap shrink-0"
          >
            <Radio className="w-3.5 h-3.5" aria-hidden="true" />
            Command Console
          </button>

          <button
            type="button"
            onClick={onTrySimulator}
            className="px-3.5 sm:px-4 py-2 text-xs font-semibold text-white bg-[#0F172A] rounded-lg hover:bg-[#1E3A8A] active:scale-[0.98] transition-surface whitespace-nowrap shrink-0"
          >
            Try Simulator
          </button>

          <button
            type="button"
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-nav-panel"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="md:hidden inline-flex items-center justify-center w-10 h-10 rounded-lg border border-slate-200 text-[#0F172A] hover:bg-slate-50 transition-surface"
          >
            {mobileMenuOpen ? (
              <X className="w-4 h-4" aria-hidden="true" />
            ) : (
              <Menu className="w-4 h-4" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <nav
          id="mobile-nav-panel"
          aria-label="Mobile primary navigation"
          className="md:hidden border-t border-slate-200 bg-white px-4 py-3 flex flex-col gap-1"
        >
          {navLinks.map((link) => (
            <a
              key={link.href}
              href={link.href}
              onClick={() => setMobileMenuOpen(false)}
              className="px-3 py-2.5 text-sm font-medium text-slate-700 hover:text-[#0F172A] hover:bg-slate-50 rounded-lg transition-surface"
            >
              {link.label}
            </a>
          ))}
          <button
            type="button"
            onClick={() => {
              setMobileMenuOpen(false);
              onOpenConsole();
            }}
            className="mt-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-[#1E3A8A] rounded-lg hover:bg-[#172E6E] transition-surface"
          >
            <Radio className="w-4 h-4" aria-hidden="true" />
            Open Command Console
          </button>
        </nav>
      )}
    </header>
  );
};
