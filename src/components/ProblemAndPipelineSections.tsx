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
import { Reveal } from './Reveal.tsx';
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

const STACK_STYLES = [
  {
    topClass: 'md:top-20',
    accentBar: 'from-[#DC2626] to-[#F97316]',
    badgeClass: 'bg-red-50 text-[#DC2626] border-red-200',
    metricClass: 'text-[#DC2626]',
    zClass: 'z-10',
  },
  {
    topClass: 'md:top-28',
    accentBar: 'from-[#1E3A8A] to-[#2563EB]',
    badgeClass: 'bg-blue-50 text-[#1E3A8A] border-blue-200',
    metricClass: 'text-[#1E3A8A]',
    zClass: 'z-20',
  },
  {
    topClass: 'md:top-36',
    accentBar: 'from-[#059669] to-[#10B981]',
    badgeClass: 'bg-emerald-50 text-[#059669] border-emerald-200',
    metricClass: 'text-[#059669]',
    zClass: 'z-30',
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
      {/* 3. The Problem: Sticky-Stacking Description Tab Deck */}
      <section className="bg-section-pearl border-b border-slate-200/70">
        <div className="max-w-7xl mx-auto px-6 py-14 lg:py-20">
          <Reveal variant="fade-up">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="text-xs font-semibold text-[#DC2626] tracking-wide uppercase">
                  The Last-100-Meters Problem
                </p>
                <h2 className="mt-1.5 text-2xl sm:text-3xl font-bold tracking-tight text-[#0F172A]">
                  Why responders lose critical minutes.
                </h2>
              </div>
              <span className="font-mono text-xs text-slate-500">
                Scroll to stack breakdown · 01 → 03
              </span>
            </div>
          </Reveal>

          {/* Sticky stacked horizontal tab cards */}
          <div className="mt-10 flex flex-col gap-6 md:gap-10 pb-6">
            {PROBLEM_PILLARS.map((item, idx) => {
              const photo = PROBLEM_IMAGES[idx];
              const style = STACK_STYLES[idx] ?? STACK_STYLES[0];
              const delay: 0 | 100 | 200 = idx === 0 ? 0 : idx === 1 ? 100 : 200;

              return (
                <div
                  key={item.index}
                  className={`md:sticky ${style.topClass} ${style.zClass}`}
                >
                  <Reveal variant="fade-up" delay={delay}>
                    <article className="relative group rounded-2xl bg-white border border-slate-200/90 shadow-lg shadow-slate-900/8 hover:shadow-xl transition-all duration-300 overflow-hidden grid grid-cols-1 md:grid-cols-12 items-stretch">
                      {/* Colored vertical tab spine */}
                      <div
                        aria-hidden="true"
                        className={`hidden md:block absolute left-0 top-0 bottom-0 w-1.5 bg-gradient-to-b ${style.accentBar}`}
                      />
                      <div
                        aria-hidden="true"
                        className={`md:hidden h-1.5 w-full bg-gradient-to-r ${style.accentBar}`}
                      />

                      <div className="md:col-span-7 p-6 lg:p-8 md:pl-10 flex flex-col justify-between gap-4">
                        <div className="flex flex-wrap items-center justify-between gap-3">
                          <span
                            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border font-mono text-xs font-bold ${style.badgeClass}`}
                          >
                            0{idx + 1} / 03
                          </span>
                          <span className="font-mono text-xs text-slate-500">
                            {item.metricCaption}
                          </span>
                        </div>

                        <div>
                          <p
                            className={`font-mono text-3xl sm:text-4xl font-bold tracking-tight tabular-nums ${style.metricClass}`}
                          >
                            {item.metric}
                          </p>
                          <h3 className="mt-2 text-xl sm:text-2xl font-bold text-[#0F172A]">
                            {item.title}
                          </h3>
                          <p className="mt-2 text-sm sm:text-base text-slate-600 leading-relaxed max-w-xl">
                            {item.description}
                          </p>
                        </div>
                      </div>

                      <div className="md:col-span-5 relative min-h-[200px] md:min-h-[250px] bg-slate-200 overflow-hidden">
                        <SafeImage
                          src={photo.src}
                          alt={photo.alt}
                          fallbackTitle={photo.fallbackTitle}
                          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                        />
                        <div
                          aria-hidden="true"
                          className="absolute inset-0 bg-gradient-to-t from-[#0F172A]/45 via-transparent to-transparent"
                        />
                      </div>
                    </article>
                  </Reveal>
                </div>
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
        <div className="max-w-7xl mx-auto px-6 py-14 lg:py-20">
          <Reveal variant="fade-up">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="text-xs font-semibold text-[#1E3A8A] tracking-wide uppercase">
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
          </Reveal>

          <div className="relative mt-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
            {PIPELINE_STEPS.map((item, idx) => {
              const Icon = stepIcons[idx] ?? Activity;
              const delays: Array<0 | 100 | 200 | 300> = [0, 100, 200, 300];
              return (
                <Reveal
                  key={item.step}
                  variant="slide-right"
                  delay={delays[idx] ?? 0}
                  className="h-full"
                >
                  <div className="group h-full bg-white/90 backdrop-blur-xs border border-white/80 ring-1 ring-slate-900/5 shadow-sm hover:shadow-xl hover:-translate-y-1.5 transition-all duration-300 rounded-2xl p-5 flex flex-col gap-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#0F172A] to-[#1E3A8A] text-white flex items-center justify-center shadow-sm shrink-0 transition-transform duration-300 group-hover:scale-110 group-hover:rotate-3">
                        <Icon className="w-4 h-4" aria-hidden="true" />
                      </span>
                      <span className="font-mono text-xs font-bold text-slate-400 tabular-nums">
                        {item.step}
                      </span>
                    </div>
                    <div>
                      <h3 className="text-sm sm:text-base font-bold text-[#0F172A]">
                        {item.title}
                      </h3>
                      <p className="mt-1.5 text-xs sm:text-sm text-slate-600 leading-snug">
                        {item.description}
                      </p>
                    </div>
                  </div>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* 5. Compact Postcode + Google Maps Advantage */}
      <section
        id="postcode-advantage"
        className="overflow-hidden scroll-mt-16 bg-section-pearl border-b border-slate-200/70"
      >
        <div className="max-w-7xl mx-auto px-6 py-14 lg:py-20">
          <Reveal variant="fade-up">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="text-xs font-semibold text-[#059669] tracking-wide uppercase">
                  Postcode + Map Precision
                </p>
                <h2 className="mt-1.5 text-2xl sm:text-3xl font-bold tracking-tight text-[#0F172A]">
                  Building-level NIPOST grid meets live road routing.
                </h2>
              </div>
              <a
                href="#live-demo"
                className="group inline-flex items-center gap-1 text-xs font-semibold text-[#1E3A8A] hover:underline whitespace-nowrap shrink-0"
              >
                Open Map Simulator
                <ArrowRight
                  className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-1"
                  aria-hidden="true"
                />
              </a>
            </div>
          </Reveal>

          <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            {/* Visual Postcode Parcel Grid slides from left */}
            <Reveal variant="slide-left" delay={100} className="lg:col-span-6">
              <div className="h-full rounded-2xl border border-slate-200/80 shadow-md overflow-hidden bg-white flex flex-col">
                <div className="relative aspect-video bg-slate-100 overflow-hidden">
                  <SafeImage
                    src="/src/assets/images/kwara_postcode_grid_clean_1797598108350.jpg"
                    alt="Isometric block illustrating Nigeria 11-character building-level postcode polygons"
                    fallbackTitle="Kwara Digital Postcode Grid"
                    className="w-full h-full object-cover transition-transform duration-700 hover:scale-105"
                  />
                  <div
                    aria-hidden="true"
                    className="hidden sm:flex absolute top-[34%] left-[38%] items-center gap-1.5 px-2.5 py-1 rounded bg-[#0F172A]/95 text-white border border-emerald-400/70 shadow-md font-mono text-[11px] font-semibold"
                  >
                    <span className="relative flex h-2 w-2">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-80" />
                      <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-400" />
                    </span>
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
            </Reveal>

            {/* Comparison table slides from right */}
            <Reveal variant="slide-right" delay={150} className="lg:col-span-6">
              <div className="h-full rounded-2xl border border-slate-200/80 shadow-md bg-white/95 backdrop-blur-xs overflow-hidden flex flex-col">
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
                      className="px-5 py-4 grid grid-cols-12 gap-3 items-center text-xs hover:bg-blue-50/40 transition-colors"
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
            </Reveal>
          </div>
        </div>
      </section>
    </>
  );
};
