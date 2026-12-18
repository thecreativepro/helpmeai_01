import React from 'react';
import {
  Activity,
  ArrowRight,
  Clock,
  GitMerge,
  MapPin,
  Mic,
  Send,
} from 'lucide-react';
import { PIPELINE_STEPS, PROBLEM_PILLARS } from '../data/helpmeLandingData.ts';
import { SafeImage } from './SafeImage.tsx';

const PROBLEM_IMAGES = [
  {
    src: '/src/assets/images/problem_last_mile_1797597546223.jpg',
    alt: 'Aerial view of a bustling Nigerian urban intersection',
    fallbackTitle: 'Urban Addressing',
  },
  {
    src: '/src/assets/images/response_ambulance_corridor_1797597545552.jpg',
    alt: 'Emergency medical ambulance driving along a paved Nigerian road',
    fallbackTitle: 'Multilingual Dispatch',
  },
  {
    src: '/src/assets/images/kwara_hospital_team_1797597545472.jpg',
    alt: 'Nigerian hospital emergency physicians prepared in trauma bay',
    fallbackTitle: 'Trauma Readiness',
  },
];

const COMPARISON_ROWS = [
  {
    stage: 'Intake',
    before: 'Manual callback guesswork',
    after: 'Auto-translated 10s voice/text',
    gain: '0:12s',
  },
  {
    stage: 'Location',
    before: '3+ landmark phone loops',
    after: 'Google Map + KW postcode lock',
    gain: '0:18s',
  },
  {
    stage: 'Routing',
    before: 'Stuck in narrow market lanes',
    after: 'Live road route + gate access',
    gain: '0:25s',
  },
  {
    stage: 'Hospital',
    before: 'Blind unannounced arrival',
    after: 'UITH / General ER pre-alerted',
    gain: 'Prepped',
  },
];

export const ProblemAndPipelineSections: React.FC = () => {
  const stepIcons = [Mic, MapPin, GitMerge, Send];

  return (
    <>
      {/* 3. The Problem: Compact 3-Card Triad */}
      <section className="bg-section-pearl border-b border-slate-200/70">
        <div className="max-w-7xl mx-auto px-6 py-12 lg:py-16">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-xs font-semibold text-[#DC2626] tracking-wide">
                The Last-100-Meters Problem
              </p>
              <h2 className="mt-1.5 text-2xl sm:text-3xl font-bold tracking-tight text-[#0F172A]">
                Why responders lose critical minutes.
              </h2>
            </div>
          </div>

          <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-6">
            {PROBLEM_PILLARS.map((item, idx) => {
              const photo = PROBLEM_IMAGES[idx];
              return (
                <article
                  key={item.index}
                  className="rounded-xl bg-white/85 backdrop-blur-xs border border-slate-200/80 shadow-sm hover:shadow-md transition-shadow overflow-hidden flex flex-col"
                >
                  <div className="aspect-[16/10] bg-slate-200 overflow-hidden">
                    <SafeImage
                      src={photo.src}
                      alt={photo.alt}
                      fallbackTitle={photo.fallbackTitle}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="p-5 flex-1 flex flex-col gap-2">
                    <div className="flex items-baseline justify-between gap-2 pb-2.5 border-b border-slate-200">
                      <span className="font-mono text-lg font-bold text-[#0F172A] tabular-nums">
                        {item.metric}
                      </span>
                      <span className="text-xs text-slate-500">
                        {item.metricCaption}
                      </span>
                    </div>
                    <h3 className="mt-1 text-base font-bold text-[#0F172A]">
                      {item.index}. {item.title}
                    </h3>
                    <p className="text-sm text-slate-600 leading-snug">
                      {item.description}
                    </p>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* 4. How HELPME AI Works */}
      <section
        id="how-it-works"
        className="relative overflow-hidden scroll-mt-16 bg-section-mist border-b border-slate-200/70"
      >
        <div className="max-w-7xl mx-auto px-6 py-12 lg:py-16">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-xs font-semibold text-[#1E3A8A] tracking-wide">
                4-Step Pipeline
              </p>
              <h2 className="mt-1.5 text-2xl sm:text-3xl font-bold tracking-tight text-[#0F172A]">
                Voice note to locked dispatch in under 30 seconds.
              </h2>
            </div>
            <span className="font-mono text-xs text-slate-500">
              Voice · WhatsApp · SMS / USSD
            </span>
          </div>

          <div className="mt-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {PIPELINE_STEPS.map((item, idx) => {
              const Icon = stepIcons[idx] ?? Activity;
              return (
                <div
                  key={item.step}
                  className="bg-white/90 backdrop-blur-xs border border-white/80 ring-1 ring-slate-900/5 shadow-sm hover:shadow-md transition-shadow rounded-xl p-5 flex flex-col gap-3"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="w-9 h-9 rounded-lg bg-gradient-to-br from-[#0F172A] to-[#1E3A8A] text-white flex items-center justify-center shadow-xs shrink-0">
                      <Icon className="w-4 h-4" aria-hidden="true" />
                    </span>
                    <span className="font-mono text-xs font-semibold text-slate-400 tabular-nums">
                      {item.step}
                    </span>
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-[#0F172A]">
                      {item.title}
                    </h3>
                    <p className="mt-1 text-xs sm:text-sm text-slate-600 leading-snug">
                      {item.description}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 5. Compact Postcode + Google Maps Advantage */}
      <section
        id="postcode-advantage"
        className="scroll-mt-16 bg-section-pearl border-b border-slate-200/70"
      >
        <div className="max-w-7xl mx-auto px-6 py-12 lg:py-16">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-xs font-semibold text-[#059669] tracking-wide">
                Postcode + Map Precision
              </p>
              <h2 className="mt-1.5 text-2xl sm:text-3xl font-bold tracking-tight text-[#0F172A]">
                Building-level NIPOST grid meets live road routing.
              </h2>
            </div>
            <a
              href="#live-demo"
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#1E3A8A] hover:underline whitespace-nowrap shrink-0"
            >
              Open Map Simulator
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </a>
          </div>

          <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            {/* Visual Postcode Parcel Grid */}
            <div className="lg:col-span-6 rounded-xl border border-slate-200 overflow-hidden bg-[#F8FAFC] flex flex-col">
              <div className="relative aspect-video bg-slate-100 overflow-hidden">
                <SafeImage
                  src="/src/assets/images/kwara_postcode_grid_clean_1797598108350.jpg"
                  alt="Isometric block illustrating Nigeria 11-character building-level postcode polygons"
                  fallbackTitle="Kwara Digital Postcode Grid"
                  className="w-full h-full object-cover"
                />
                <div
                  aria-hidden="true"
                  className="hidden sm:flex absolute top-[34%] left-[38%] items-center gap-1.5 px-2.5 py-1 rounded bg-[#0F172A]/95 text-white border border-emerald-400/70 shadow-sm font-mono text-[11px] font-semibold"
                >
                  <span className="w-2 h-2 rounded-full bg-emerald-400" />
                  KW 07 A09 DB 09
                </div>
              </div>
              <div className="p-4 bg-white border-t border-slate-200 flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono text-slate-600">
                <span>KW (State)</span>
                <span>07 (LGA)</span>
                <span>A09 (District)</span>
                <span>DB (Area)</span>
                <span>09 (Building)</span>
              </div>
            </div>

            {/* Tight 4-Row Before vs. With HELPME AI Table */}
            <div className="lg:col-span-6 rounded-xl border border-slate-200/80 shadow-sm bg-white/90 backdrop-blur-xs overflow-hidden flex flex-col">
              <div className="px-5 py-3.5 bg-gradient-to-r from-[#0F172A] via-[#1E3A8A] to-[#0B2A2B] text-white flex items-center justify-between text-xs font-semibold">
                <span>Before vs. With HELPME AI</span>
                <span className="font-mono text-emerald-400">
                  ~25m delay → &lt;30s lock
                </span>
              </div>
              <div className="divide-y divide-slate-200 flex-1">
                {COMPARISON_ROWS.map((row) => (
                  <div
                    key={row.stage}
                    className="px-5 py-3.5 grid grid-cols-12 gap-3 items-center text-xs"
                  >
                    <span className="col-span-3 font-bold text-[#0F172A]">
                      {row.stage}
                    </span>
                    <span className="col-span-4 text-slate-500 line-through decoration-slate-300">
                      {row.before}
                    </span>
                    <span className="col-span-3 font-medium text-[#0F172A]">
                      {row.after}
                    </span>
                    <span className="col-span-2 text-right inline-flex items-center justify-end gap-1 font-mono font-semibold text-[#059669] tabular-nums">
                      <Clock className="w-3 h-3" aria-hidden="true" />
                      {row.gain}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
};
