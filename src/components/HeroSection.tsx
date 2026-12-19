import React from 'react';
import {
  ArrowDownRight,
  ArrowRight,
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
    <section className="relative overflow-hidden bg-hero-mesh text-white border-b border-slate-800/80">
      {/* Subtle coordinate grid & breathing aurora orbs */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-coord-grid-dark"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-28 -left-24 w-[28rem] h-[28rem] rounded-full bg-blue-500/25 blur-3xl animate-orb-a"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-8 -right-24 w-[30rem] h-[30rem] rounded-full bg-emerald-400/20 blur-3xl animate-orb-b"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-24 left-1/3 w-[26rem] h-56 rounded-full bg-red-500/15 blur-3xl animate-orb-a"
      />

      <div className="relative max-w-7xl mx-auto px-6 py-14 lg:py-20 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
        {/* Left: High-Contrast Value Proposition & Animated CTAs */}
        <div className="lg:col-span-7 flex flex-col items-start">
          {/* Animated live postcode eyebrow tag */}
          <div
            className="animate-hero-up inline-flex flex-wrap items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 backdrop-blur-md border border-white/20 text-xs font-medium text-slate-100 shadow-sm hover:bg-white/15 transition-colors"
            style={{ animationDelay: '0ms' }}
          >
            <span className="relative flex h-2.5 w-2.5 shrink-0" aria-hidden="true">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-80" />
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-400" />
            </span>
            <span className="font-mono font-semibold text-white tracking-wide">
              KW 07 A09 DB 09
            </span>
            <span className="text-white/35" aria-hidden="true">
              ·
            </span>
            <span className="text-slate-200">Google Maps + NIPOST Ready</span>
            <span className="hidden sm:inline text-white/35" aria-hidden="true">
              ·
            </span>
            <span className="hidden sm:inline text-emerald-300 font-semibold">
              Kwara State
            </span>
          </div>

          <h1
            className="animate-hero-up mt-5 font-bold tracking-tight text-white leading-[1.06]"
            style={{
              fontSize: 'clamp(2.25rem, 4vw, 3.55rem)',
              textWrap: 'balance',
              animationDelay: '90ms',
            }}
          >
            Find callers in{' '}
            <span className="bg-gradient-to-r from-[#60A5FA] via-[#38BDF8] to-[#34D399] bg-clip-text text-transparent">
              seconds—
            </span>
            not 20 minutes.
          </h1>

          <p
            className="animate-hero-up mt-5 text-base sm:text-lg text-slate-200/95 leading-relaxed max-w-xl"
            style={{ animationDelay: '170ms' }}
          >
            HELPME AI turns Yoruba, Pidgin, or English voice notes into pinned
            Google Map coordinates, verified Nigerian postcodes, and instant
            responder routing.
          </p>

          <div
            className="animate-hero-up mt-8 flex flex-wrap items-center gap-4"
            style={{ animationDelay: '250ms' }}
          >
            <button
              type="button"
              onClick={onLaunchSimulator}
              className="group btn-sheen inline-flex items-center gap-2 px-6 py-3.5 text-sm font-semibold text-white bg-gradient-to-r from-[#EF4444] to-[#DC2626] rounded-xl hover:from-[#DC2626] hover:to-[#B91C1C] hover:-translate-y-0.5 active:translate-y-0 transition-all shadow-lg shadow-red-600/35 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              Launch Dispatch Map
              <ArrowRight
                className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1"
                aria-hidden="true"
              />
            </button>

            <a
              href="#pilot-plan"
              className="group inline-flex items-center gap-1.5 px-5 py-3.5 text-sm font-semibold text-white bg-white/10 hover:bg-white/20 border border-white/25 hover:border-white/40 rounded-xl backdrop-blur-sm hover:-translate-y-0.5 active:translate-y-0 transition-all whitespace-nowrap shrink-0"
            >
              Pilot Plan
              <ArrowDownRight
                className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:translate-y-0.5"
                aria-hidden="true"
              />
            </a>
          </div>
        </div>

        {/* Right: Floating High-Contrast Live-Preview Card */}
        <div className="lg:col-span-5">
          <div className="animate-hero-card bg-white text-[#0F172A] border border-white/90 rounded-2xl shadow-2xl shadow-black/45 overflow-hidden">
            <div className="relative aspect-video bg-slate-900 overflow-hidden">
              <SafeImage
                src="/src/assets/images/hero_kwara_dispatch_1797597545360.jpg"
                alt="Nigerian emergency dispatch operators reviewing live city postcode maps"
                fallbackTitle="Kwara Emergency Command"
                eager
                className="w-full h-full object-cover transition-transform duration-700 hover:scale-105"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-[#060B19]/90 via-[#060B19]/25 to-transparent"
              />
              <div className="absolute top-3 left-3 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#060B19]/75 backdrop-blur-sm border border-white/20 text-[11px] font-mono font-semibold text-emerald-300">
                <span className="relative flex h-2 w-2" aria-hidden="true">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-80" />
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-400" />
                </span>
                LIVE
              </div>
              <div className="absolute inset-x-0 bottom-0 px-5 py-3 flex items-center justify-between gap-3 text-white">
                <span className="text-xs font-semibold">Live Dispatch Lock</span>
                <span className="font-mono text-[11px] text-emerald-300 font-medium">
                  Ilorin South · NIPOST 240103
                </span>
              </div>
            </div>

            <div className="p-4 flex flex-col gap-3">
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/90 hover:border-blue-200 transition-colors">
                <div className="flex items-center justify-between gap-2 text-xs text-slate-600">
                  <span className="inline-flex items-center gap-2 font-semibold text-slate-800">
                    <Mic
                      className="w-3.5 h-3.5 text-[#1E3A8A]"
                      aria-hidden="true"
                    />
                    Pidgin Voice Note
                    <span
                      className="inline-flex items-end gap-0.5 h-3"
                      aria-hidden="true"
                    >
                      <span className="w-0.5 h-full bg-[#1E3A8A] rounded-full origin-bottom animate-wave-1" />
                      <span className="w-0.5 h-full bg-[#2563EB] rounded-full origin-bottom animate-wave-2" />
                      <span className="w-0.5 h-full bg-[#059669] rounded-full origin-bottom animate-wave-3" />
                      <span className="w-0.5 h-full bg-[#1E3A8A] rounded-full origin-bottom animate-wave-4" />
                    </span>
                  </span>
                  <span className="font-mono text-slate-500 tabular-nums">
                    00:09
                  </span>
                </div>
                <p className="mt-1.5 text-sm font-medium text-[#0F172A]">
                  “Okada jam pregnant woman near Tanke Tipper Garage...”
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="p-3 rounded-xl border border-emerald-200/90 bg-emerald-50/60 hover:-translate-y-0.5 transition-transform">
                  <p className="text-[11px] font-medium text-slate-600">
                    Postcode &amp; GPS
                  </p>
                  <p className="mt-0.5 font-mono text-sm font-bold text-[#059669] tabular-nums">
                    KW 07 A09 DB 09
                  </p>
                  <p className="font-mono text-[11px] text-slate-600 tabular-nums">
                    8.4796° N, 4.6112° E
                  </p>
                </div>

                <div className="p-3 rounded-xl border border-red-200 bg-red-50/75 hover:-translate-y-0.5 transition-transform">
                  <p className="text-[11px] font-medium text-slate-600">
                    Triage
                  </p>
                  <p className="mt-0.5 inline-flex items-center gap-1 text-sm font-bold text-[#DC2626]">
                    <ShieldAlert
                      className="w-4 h-4 shrink-0 animate-pulse"
                      aria-hidden="true"
                    />
                    CRITICAL
                  </p>
                  <p className="text-[11px] font-medium text-slate-700">
                    Maternal Trauma
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={onLaunchSimulator}
                className="group btn-sheen w-full px-3.5 py-3 rounded-xl bg-gradient-to-r from-[#0F172A] via-[#1E3A8A] to-[#0F172A] hover:from-[#1E3A8A] hover:to-[#2563EB] hover:-translate-y-0.5 active:translate-y-0 transition-all shadow-md text-white flex items-center justify-between gap-3 text-left"
              >
                <span className="text-xs font-semibold truncate">
                  Tanke Amb → UITH · Open Map
                </span>
                <span className="inline-flex items-center gap-1 font-mono text-xs font-semibold text-emerald-300 tabular-nums shrink-0">
                  <Navigation
                    className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                    aria-hidden="true"
                  />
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
