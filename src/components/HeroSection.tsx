import React from 'react';
import {
  ArrowDownRight,
  ArrowRight,
  CheckCircle2,
  Mic,
  Navigation,
  ShieldAlert,
} from 'lucide-react';
import { SafeImage } from './SafeImage.tsx';

interface HeroSectionProps {
  onLaunchSimulator: () => void;
}

export const HeroSection: React.FC<HeroSectionProps> = ({
  onLaunchSimulator,
}) => {
  return (
    <section className="relative overflow-hidden bg-hero-mesh border-b border-slate-200/70">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-coord-grid"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 -left-24 w-96 h-96 rounded-full bg-blue-500/20 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-10 -right-24 w-[28rem] h-[28rem] rounded-full bg-emerald-400/20 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-24 left-1/2 -translate-x-1/2 w-[30rem] h-56 rounded-full bg-rose-400/12 blur-3xl"
      />
      <div className="relative max-w-7xl mx-auto px-6 py-12 lg:py-16 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
        {/* Left: Concise Value Proposition & CTAs */}
        <div className="lg:col-span-7 flex flex-col items-start">
          <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-slate-600">
            <CheckCircle2
              className="w-4 h-4 text-[#059669] shrink-0"
              aria-hidden="true"
            />
            <span className="font-mono font-semibold text-[#0F172A]">
              KW 07 A09 DB 09
            </span>
            <span className="text-slate-300" aria-hidden="true">
              ·
            </span>
            <span>Google Maps + NIPOST Ready</span>
            <span className="text-slate-300" aria-hidden="true">
              ·
            </span>
            <span>Kwara State</span>
          </div>

          <h1
            className="mt-4 font-bold tracking-tight text-[#0F172A] leading-[1.08]"
            style={{
              fontSize: 'clamp(2.15rem, 3.8vw, 3.35rem)',
              textWrap: 'balance',
            }}
          >
            Find callers in{' '}
            <span className="bg-gradient-to-r from-[#1E3A8A] via-[#2563EB] to-[#059669] bg-clip-text text-transparent">
              seconds—
            </span>
            not 20 minutes.
          </h1>

          <p className="mt-4 text-base sm:text-lg text-slate-600 leading-relaxed max-w-xl">
            HELPME AI turns Yoruba, Pidgin, or English voice notes into pinned
            Google Map coordinates, verified Nigerian postcodes, and instant
            responder routing.
          </p>

          <div className="mt-7 flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={onLaunchSimulator}
              className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold text-white bg-gradient-to-r from-[#DC2626] to-[#B91C1C] rounded-lg hover:from-[#B91C1C] hover:to-[#991B1B] transition-all shadow-md shadow-red-600/20 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#DC2626]"
            >
              Launch Dispatch Map
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>

            <a
              href="#pilot-plan"
              className="inline-flex items-center gap-1.5 px-4 py-3 text-sm font-semibold text-[#0F172A] hover:text-[#1E3A8A] underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Pilot Plan
              <ArrowDownRight className="w-4 h-4" aria-hidden="true" />
            </a>
          </div>
        </div>

        {/* Right: Compact Live-Preview Card */}
        <div className="lg:col-span-5">
          <div className="bg-white/90 backdrop-blur-md border border-white/80 rounded-2xl shadow-xl shadow-slate-900/10 ring-1 ring-slate-900/5 overflow-hidden">
            <div className="relative aspect-video bg-slate-900 overflow-hidden">
              <SafeImage
                src="/src/assets/images/hero_kwara_dispatch_1797597545360.jpg"
                alt="Nigerian emergency dispatch operators reviewing live city postcode maps"
                fallbackTitle="Kwara Emergency Command"
                className="w-full h-full object-cover"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-[#0F172A]/85 via-[#0F172A]/20 to-transparent"
              />
              <div className="absolute inset-x-0 bottom-0 px-5 py-3 flex items-center justify-between gap-3 text-white">
                <span className="text-xs font-semibold">Live Dispatch Lock</span>
                <span className="font-mono text-[11px] text-emerald-300 font-medium">
                  Ilorin South · NIPOST 240103
                </span>
              </div>
            </div>

            <div className="p-4 flex flex-col gap-3">
              <div className="p-3 rounded-lg bg-[#F8FAFC] border border-slate-200">
                <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
                  <span className="inline-flex items-center gap-1.5 font-semibold text-slate-700">
                    <Mic className="w-3.5 h-3.5 text-[#1E3A8A]" aria-hidden="true" />
                    Pidgin Voice Note
                  </span>
                  <span className="font-mono tabular-nums">00:09</span>
                </div>
                <p className="mt-1 text-sm font-medium text-[#0F172A]">
                  “Okada jam pregnant woman near Tanke Tipper Garage...”
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="p-3 rounded-lg border border-slate-200 bg-white">
                  <p className="text-[11px] font-medium text-slate-500">
                    Postcode & GPS
                  </p>
                  <p className="mt-0.5 font-mono text-sm font-semibold text-[#059669] tabular-nums">
                    KW 07 A09 DB 09
                  </p>
                  <p className="font-mono text-[11px] text-slate-500 tabular-nums">
                    8.4796° N, 4.6112° E
                  </p>
                </div>

                <div className="p-3 rounded-lg border border-red-200 bg-red-50/60">
                  <p className="text-[11px] font-medium text-slate-600">
                    Triage
                  </p>
                  <p className="mt-0.5 inline-flex items-center gap-1 text-sm font-bold text-[#DC2626]">
                    <ShieldAlert className="w-4 h-4 shrink-0" aria-hidden="true" />
                    CRITICAL
                  </p>
                  <p className="text-[11px] text-slate-700">Maternal Trauma</p>
                </div>
              </div>

              <button
                type="button"
                onClick={onLaunchSimulator}
                className="w-full px-3.5 py-3 rounded-lg bg-gradient-to-r from-[#0F172A] via-[#1E3A8A] to-[#0F172A] hover:from-[#1E3A8A] hover:to-[#2563EB] transition-all shadow-sm text-white flex items-center justify-between gap-3 text-left"
              >
                <span className="text-xs font-semibold truncate">
                  Tanke Amb → UITH · Open Map
                </span>
                <span className="inline-flex items-center gap-1 font-mono text-xs font-semibold text-emerald-400 tabular-nums shrink-0">
                  <Navigation className="w-3.5 h-3.5" aria-hidden="true" />
                  ETA 4 min
                </span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
