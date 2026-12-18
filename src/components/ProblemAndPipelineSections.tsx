import React, { useState } from 'react';
import {
  Activity,
  ArrowRight,
  CheckCircle2,
  Clock,
  GitMerge,
  MapPin,
  Mic,
  PhoneOff,
  Send,
} from 'lucide-react';
import { PIPELINE_STEPS, PROBLEM_PILLARS } from '../data/helpmeLandingData.ts';
import { SafeImage } from './SafeImage.tsx';

const PROBLEM_IMAGES = [
  {
    src: '/src/assets/images/problem_last_mile_1797597546223.jpg',
    alt: 'Aerial view of a bustling Nigerian urban intersection and tight inner residential lanes',
    fallbackTitle: 'Last-100-Meters Urban Complexity',
  },
  {
    src: '/src/assets/images/response_ambulance_corridor_1797597545552.jpg',
    alt: 'Modern emergency medical ambulance driving along a paved Nigerian boulevard',
    fallbackTitle: 'Rapid Multilingual Dispatch',
  },
  {
    src: '/src/assets/images/kwara_hospital_team_1797597545472.jpg',
    alt: 'Nigerian hospital emergency physicians and trauma nurses ready in a modern resuscitation bay',
    fallbackTitle: 'Prepared Trauma Receiving Bay',
  },
];

const COMPARISON_STAGES = [
  {
    id: 'intake',
    label: '01. Call Intake',
    before:
      'Vague panicked phone call in Yoruba or Pidgin with manual note-taking.',
    after:
      '10-sec voice note or WhatsApp audio automatically transcribed & translated.',
    beforeTime: '+4 min',
    afterTime: '0:12 sec',
  },
  {
    id: 'location',
    label: '02. Location Lock',
    before: '3 callback loops asking “which junction after the yellow mast?”',
    after: 'Exact KW XX XXX XX XX building postcode & GPS polygon locked.',
    beforeTime: '+12 min',
    afterTime: '0:18 sec',
  },
  {
    id: 'routing',
    label: '03. Unit Routing',
    before:
      'Lost near landmark; closest ambulance unaware of compound lane width.',
    after: 'Nearest unit dispatched with last-100-meter road access guidance.',
    beforeTime: '+9 min',
    afterTime: '0:25 sec',
  },
  {
    id: 'arrival',
    label: '04. Hospital Prep',
    before:
      'Blind hospital drop-off; emergency bay unprepared for trauma or blood loss.',
    after:
      'UITH / General Hospital trauma bay pre-alerted before ambulance rolls in.',
    beforeTime: 'Blind referral',
    afterTime: 'Bay prepped',
  },
];

export const ProblemAndPipelineSections: React.FC = () => {
  const [selectedStage, setSelectedStage] = useState<string>('location');

  const stepIcons = [Mic, MapPin, GitMerge, Send];

  return (
    <>
      {/* 3. The Problem: Last-100-Meters Failure */}
      <section className="bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-6 py-16 lg:py-20">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold text-[#DC2626] tracking-wide">
              The Last-100-Meters Failure
            </p>
            <h2
              className="mt-2 text-2xl sm:text-3xl font-bold tracking-tight text-[#0F172A]"
              style={{ textWrap: 'balance' }}
            >
              Why emergency minutes vanish between the call and the compound gate.
            </h2>
            <p className="mt-3 text-sm sm:text-base text-slate-600 leading-relaxed">
              In fast-growing Nigerian cities like Ilorin, ambulances rarely fail
              from lack of willingness—they stall on informal addresses, language
              friction, and uncoordinated hospital handoffs.
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-6">
            {PROBLEM_PILLARS.map((item, idx) => {
              const photo = PROBLEM_IMAGES[idx];
              return (
                <article
                  key={item.index}
                  className="rounded-xl bg-[#F8FAFC] border border-slate-200 overflow-hidden flex flex-col"
                >
                  <div className="aspect-[4/3] bg-slate-200 overflow-hidden">
                    <SafeImage
                      src={photo.src}
                      alt={photo.alt}
                      fallbackTitle={photo.fallbackTitle}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="p-6 flex-1 flex flex-col justify-between gap-4">
                    <div>
                      <div className="flex items-baseline justify-between gap-2 pb-3 border-b border-slate-200">
                        <span className="font-mono text-xl font-bold text-[#0F172A] tabular-nums">
                          {item.metric}
                        </span>
                        <span className="text-xs text-slate-500">
                          {item.metricCaption}
                        </span>
                      </div>
                      <h3 className="mt-4 text-base font-bold text-[#0F172A]">
                        {item.index}. {item.title}
                      </h3>
                      <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                        {item.description}
                      </p>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* 4. How HELPME AI Works (4-Step Autonomous Agent Pipeline) */}
      <section
        id="how-it-works"
        className="scroll-mt-16 bg-[#F8FAFC] border-b border-slate-200"
      >
        <div className="max-w-7xl mx-auto px-6 py-16 lg:py-20">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold text-[#1E3A8A] tracking-wide">
                4-Step Autonomous Agent Pipeline
              </p>
              <h2
                className="mt-2 text-2xl sm:text-3xl font-bold tracking-tight text-[#0F172A]"
                style={{ textWrap: 'balance' }}
              >
                From panicked voice note to locked dispatch in under 30 seconds.
              </h2>
            </div>
            <span className="font-mono text-xs text-slate-500">
              Voice · WhatsApp · SMS / USSD
            </span>
          </div>

          <div className="mt-10 relative">
            {/* Desktop connecting track line */}
            <div
              aria-hidden="true"
              className="hidden lg:block absolute top-8 left-10 right-10 h-px bg-slate-300"
            />

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5 relative">
              {PIPELINE_STEPS.map((item, idx) => {
                const Icon = stepIcons[idx] ?? Activity;
                return (
                  <div
                    key={item.step}
                    className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col gap-4 relative"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <span className="w-10 h-10 rounded-lg bg-[#0F172A] text-white flex items-center justify-center shrink-0">
                        <Icon className="w-4 h-4" aria-hidden="true" />
                      </span>
                      <span className="font-mono text-xs font-semibold text-slate-400 tabular-nums">
                        Step {item.step}
                      </span>
                    </div>
                    <div>
                      <h3 className="text-base font-bold text-[#0F172A]">
                        {item.title}
                      </h3>
                      <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                        {item.description}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* 5. The Postcode Advantage Showcase (Visual Grid + Before vs. With HELPME AI) */}
      <section
        id="postcode-advantage"
        className="scroll-mt-16 bg-white border-b border-slate-200"
      >
        <div className="max-w-7xl mx-auto px-6 py-16 lg:py-20">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold text-[#059669] tracking-wide">
                The Nigeria Digital Postcode Advantage
              </p>
              <h2
                className="mt-2 text-2xl sm:text-3xl font-bold tracking-tight text-[#0F172A]"
                style={{ textWrap: 'balance' }}
              >
                Before vs. With HELPME AI across the Ilorin rescue chain.
              </h2>
            </div>

            {/* Interactive stage focus tabs */}
            <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg">
              {COMPARISON_STAGES.map((stage) => (
                <button
                  key={stage.id}
                  type="button"
                  onClick={() => setSelectedStage(stage.id)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                    selectedStage === stage.id
                      ? 'bg-white text-[#0F172A] shadow-xs'
                      : 'text-slate-600 hover:text-[#0F172A]'
                  }`}
                >
                  {stage.label}
                </button>
              ))}
            </div>
          </div>

          {/* Architectural Isometric Digital Postcode Grid Visual */}
          <div className="mt-8 rounded-xl border border-slate-200 overflow-hidden bg-[#F8FAFC] grid grid-cols-1 lg:grid-cols-12 items-stretch">
            <div className="lg:col-span-7 relative aspect-video lg:aspect-auto lg:h-full bg-slate-100 overflow-hidden">
              <SafeImage
                src="/src/assets/images/kwara_postcode_grid_clean_1797598108350.jpg"
                alt="Isometric architectural block illustrating Nigeria 11-character building-level digital postcode polygons"
                fallbackTitle="Kwara Building-Level Digital Postcode Grid"
                className="w-full h-full object-cover"
              />
              {/* Crisp Kwara 11-Character Digital Postcode Parcel Callouts */}
              <div
                aria-hidden="true"
                className="hidden sm:flex absolute top-[32%] left-[38%] items-center gap-1.5 px-2.5 py-1 rounded bg-[#0F172A]/95 text-white border border-emerald-400/70 shadow-sm font-mono text-[11px] font-semibold"
              >
                <span className="w-2 h-2 rounded-full bg-emerald-400" />
                KW 02 A09 DB 09
              </div>
              <div
                aria-hidden="true"
                className="hidden sm:flex absolute top-[54%] left-[56%] items-center gap-1.5 px-2 py-0.5 rounded bg-white/95 text-[#0F172A] border border-slate-300 shadow-xs font-mono text-[10px] font-semibold"
              >
                KW 02 A09 DB 14
              </div>
              <div
                aria-hidden="true"
                className="hidden sm:flex absolute bottom-[22%] left-[26%] items-center gap-1.5 px-2 py-0.5 rounded bg-white/95 text-[#0F172A] border border-slate-300 shadow-xs font-mono text-[10px] font-semibold"
              >
                KW 02 A09 DB 04
              </div>
            </div>
            <div className="lg:col-span-5 p-6 lg:p-8 flex flex-col justify-center gap-4 bg-white border-t lg:border-t-0 lg:border-l border-slate-200">
              <span className="font-mono text-xs font-semibold text-[#059669]">
                11-Character Spatial Precision
              </span>
              <h3 className="text-xl font-bold text-[#0F172A] tracking-tight">
                Every compound in Kwara resolves to a unique polygon.
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                Instead of chasing vague street landmarks, responders receive a
                verified 11-character NIPOST parcel code like{' '}
                <span className="font-mono font-semibold text-[#0F172A]">
                  KW 02 A09 DB 09
                </span>{' '}
                paired with exact turn-by-turn access notes for the final 100
                meters.
              </p>
              <div className="pt-2 grid grid-cols-2 sm:grid-cols-3 gap-2 text-[11px] font-mono text-slate-600">
                <span>State: KW</span>
                <span>LGA: 07 (Ilorin South)</span>
                <span>District: A09</span>
                <span>Area: DB</span>
                <span>Building: 09</span>
                <span>NIPOST Verified</span>
              </div>
            </div>
          </div>

          <div className="mt-8 grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Before Card */}
            <div className="rounded-xl border border-slate-200 bg-[#F8FAFC] p-6 flex flex-col gap-5">
              <div className="flex items-center justify-between gap-3 pb-4 border-b border-slate-200">
                <div className="flex items-center gap-2">
                  <PhoneOff
                    className="w-4 h-4 text-slate-500 shrink-0"
                    aria-hidden="true"
                  />
                  <h3 className="text-base font-bold text-slate-800">
                    Before · Unstructured Landmark Dispatch
                  </h3>
                </div>
                <span className="font-mono text-xs font-semibold text-[#DC2626] tabular-nums">
                  ~25+ min delay
                </span>
              </div>

              <div className="flex flex-col gap-3">
                {COMPARISON_STAGES.map((stage) => {
                  const isFocused = selectedStage === stage.id;
                  return (
                    <button
                      key={stage.id}
                      type="button"
                      onClick={() => setSelectedStage(stage.id)}
                      className={`w-full text-left p-4 rounded-lg border transition-colors ${
                        isFocused
                          ? 'bg-white border-slate-400'
                          : 'bg-white/60 border-slate-200 hover:bg-white'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span className="font-semibold text-slate-700">
                          {stage.label}
                        </span>
                        <span className="font-mono text-slate-500 tabular-nums">
                          {stage.beforeTime}
                        </span>
                      </div>
                      <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">
                        {stage.before}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* With HELPME AI Card */}
            <div className="rounded-xl border border-[#1E3A8A]/30 bg-white p-6 flex flex-col gap-5">
              <div className="flex items-center justify-between gap-3 pb-4 border-b border-slate-200">
                <div className="flex items-center gap-2">
                  <CheckCircle2
                    className="w-4 h-4 text-[#059669] shrink-0"
                    aria-hidden="true"
                  />
                  <h3 className="text-base font-bold text-[#0F172A]">
                    With HELPME AI · Postcode-Locked Dispatch
                  </h3>
                </div>
                <span className="font-mono text-xs font-semibold text-[#059669] tabular-nums">
                  &lt;30 sec triage lock
                </span>
              </div>

              <div className="flex flex-col gap-3">
                {COMPARISON_STAGES.map((stage) => {
                  const isFocused = selectedStage === stage.id;
                  return (
                    <button
                      key={stage.id}
                      type="button"
                      onClick={() => setSelectedStage(stage.id)}
                      className={`w-full text-left p-4 rounded-lg border transition-colors ${
                        isFocused
                          ? 'bg-slate-50 border-[#1E3A8A]'
                          : 'bg-white border-slate-200 hover:bg-slate-50'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span className="font-semibold text-[#0F172A]">
                          {stage.label}
                        </span>
                        <span className="inline-flex items-center gap-1 font-mono font-semibold text-[#059669] tabular-nums">
                          <Clock className="w-3 h-3" aria-hidden="true" />
                          {stage.afterTime}
                        </span>
                      </div>
                      <p className="mt-1.5 text-sm text-[#0F172A] leading-relaxed">
                        {stage.after}
                      </p>
                    </button>
                  );
                })}
              </div>

              <div className="pt-2 flex items-center justify-between gap-4 text-xs text-slate-600">
                <span>
                  Powered by Nigeria’s 11-character Digital Postcode grid
                </span>
                <a
                  href="#live-demo"
                  className="inline-flex items-center gap-1 font-semibold text-[#1E3A8A] hover:underline whitespace-nowrap shrink-0"
                >
                  Test it below
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
};
