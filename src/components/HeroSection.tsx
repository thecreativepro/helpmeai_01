import React from 'react';
import {
  ArrowDownRight,
  ArrowRight,
  CheckCircle2,
  Mic,
  Navigation,
  Radio,
  ShieldAlert,
} from 'lucide-react';
import { SafeImage } from './SafeImage.tsx';

interface HeroSectionProps {
  onLaunchSimulator: () => void;
  onOpenConsole: () => void;
}

export const HeroSection: React.FC<HeroSectionProps> = ({
  onLaunchSimulator,
  onOpenConsole,
}) => {
  return (
    <section className="bg-[#F8FAFC] border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 sm:py-16 lg:py-20 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
        {/* Left: Proposition & Primary CTAs */}
        <div className="lg:col-span-7 flex flex-col items-start">
          <div className="inline-flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs font-medium text-slate-600">
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2
                className="w-4 h-4 text-[#059669] shrink-0"
                aria-hidden="true"
              />
              <span className="font-mono font-semibold text-[#0F172A]">
                KW 07 A09 DB 09
              </span>
            </span>
            <span className="text-slate-300 hidden sm:inline" aria-hidden="true">
              |
            </span>
            <span>Nigeria Digital Postcode Ready for Kwara State</span>
          </div>

          <h1
            className="mt-4 font-bold tracking-tight text-[#0F172A] leading-[1.08] max-w-[680px]"
            style={{
              fontSize: 'clamp(2rem, 3.8vw, 3.25rem)',
            }}
          >
            Emergency dispatch that finds callers in seconds, not 20 minutes.
          </h1>

          <p className="mt-5 text-base sm:text-lg text-slate-600 leading-relaxed max-w-[640px]">
            HELPME AI turns panicked Yoruba, Pidgin, or English voice notes into
            verified building-level postcodes, clinical triage, and rapid
            responder dispatch across Kwara State.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={onLaunchSimulator}
              className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold text-white bg-[#DC2626] rounded-lg hover:bg-red-700 active:scale-[0.98] transition-surface whitespace-nowrap shrink-0"
            >
              Launch Dispatch Simulator
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={onOpenConsole}
              className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold text-[#0F172A] bg-white border border-slate-300 rounded-lg hover:bg-slate-50 active:scale-[0.98] transition-surface whitespace-nowrap shrink-0"
            >
              <Radio className="w-4 h-4 text-[#1E3A8A]" aria-hidden="true" />
              Open Command Console
            </button>

            <a
              href="#pilot-plan"
              className="inline-flex items-center gap-1.5 px-2 py-2 text-sm font-semibold text-[#0F172A] hover:text-[#1E3A8A] underline underline-offset-4 transition-surface whitespace-nowrap shrink-0"
            >
              Pilot Architecture
              <ArrowDownRight className="w-4 h-4" aria-hidden="true" />
            </a>
          </div>
        </div>

        {/* Right: Floating Live-Preview Alert Transformation Card */}
        <div className="lg:col-span-5">
          <div className="bg-white border border-slate-200 rounded-xl shadow-xs overflow-hidden">
            {/* Hero Visual Header */}
            <div className="relative aspect-video bg-slate-900 overflow-hidden">
              <SafeImage
                src="/src/assets/images/hero_kwara_dispatch_1797597545360.jpg"
                alt="Nigerian emergency dispatch operators reviewing live city postcode maps on command monitors"
                fallbackTitle="Kwara Emergency Command Operations"
                className="w-full h-full object-cover"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-[#0F172A]/90 via-[#0F172A]/25 to-transparent"
              />
              <div className="absolute inset-x-0 bottom-0 px-4 py-3 flex items-center justify-between gap-2 text-white">
                <span className="text-xs font-semibold truncate">
                  Live Intake Transformation
                </span>
                <span className="font-mono text-[11px] text-emerald-300 font-medium whitespace-nowrap shrink-0">
                  Ilorin South · Verified
                </span>
              </div>
            </div>

            <div className="p-4 sm:p-5 flex flex-col gap-3.5">
              {/* Incoming Voice Note */}
              <div className="p-3.5 rounded-lg bg-[#F8FAFC] border border-slate-200">
                <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
                  <span className="inline-flex items-center gap-1.5 font-semibold text-slate-700">
                    <Mic
                      className="w-3.5 h-3.5 text-[#1E3A8A]"
                      aria-hidden="true"
                    />
                    Incoming Pidgin Voice Note
                  </span>
                  <span className="font-mono tabular-nums">00:09</span>
                </div>
                <p className="mt-1.5 text-sm font-medium text-[#0F172A] leading-relaxed">
                  "Okada jam pregnant woman near Tanke Tipper Garage, she dey
                  bleed..."
                </p>
              </div>

              {/* Resolved Output Fields */}
              <div className="grid grid-cols-2 gap-3">
                <div className="p-3 rounded-lg border border-slate-200 bg-white">
                  <p className="text-[11px] font-medium text-slate-500">
                    Building Postcode
                  </p>
                  <p className="mt-1 font-mono text-sm font-semibold text-[#059669] tabular-nums">
                    KW 07 A09 DB 09
                  </p>
                  <p className="mt-0.5 font-mono text-[11px] text-slate-500 tabular-nums">
                    8.4796° N, 4.6112° E
                  </p>
                </div>

                <div className="p-3 rounded-lg border border-red-200 bg-red-50/70">
                  <p className="text-[11px] font-medium text-slate-600">
                    Clinical Severity
                  </p>
                  <p className="mt-1 inline-flex items-center gap-1.5 text-sm font-bold text-[#DC2626]">
                    <ShieldAlert
                      className="w-4 h-4 shrink-0"
                      aria-hidden="true"
                    />
                    CRITICAL
                  </p>
                  <p className="mt-0.5 text-[11px] text-slate-700">
                    Maternal Hemorrhage
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={onLaunchSimulator}
                className="w-full p-3.5 rounded-lg bg-[#0F172A] hover:bg-[#1E3A8A] active:scale-[0.99] transition-surface text-white flex items-center justify-between gap-3 text-left"
              >
                <div className="min-w-0">
                  <p className="text-[11px] text-slate-300">
                    Matched Responder Dispatch
                  </p>
                  <p className="text-sm font-semibold truncate">
                    UITH Trauma Team · Replay in Demo
                  </p>
                </div>
                <div className="text-right shrink-0">
                  <span className="inline-flex items-center gap-1 font-mono text-xs font-semibold text-emerald-400 tabular-nums">
                    <Navigation className="w-3.5 h-3.5" aria-hidden="true" />
                    ETA 9 min
                  </span>
                </div>
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
