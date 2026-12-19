import React, { useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  MapPin,
  X,
} from 'lucide-react';
import { PILOT_PHASES } from '../data/helpmeLandingData.ts';
import { Reveal } from './Reveal.tsx';
import { SafeImage } from './SafeImage.tsx';

interface PilotAndFooterSectionProps {
  onExploreSimulator: () => void;
}

export const PilotAndFooterSection: React.FC<PilotAndFooterSectionProps> = ({
  onExploreSimulator,
}) => {
  const [showPartnerForm, setShowPartnerForm] = useState(false);
  const [orgName, setOrgName] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [stakeholderRole, setStakeholderRole] = useState(
    'Hospital / Emergency Medical Unit'
  );
  const [formError, setFormError] = useState<string | null>(null);
  const [submittedSuccess, setSubmittedSuccess] = useState(false);

  const handlePartnerSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedOrg = orgName.trim();
    const trimmedEmail = contactEmail.trim();
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (trimmedOrg.length < 2) {
      setFormError('Enter your organization name.');
      return;
    }
    if (!emailRegex.test(trimmedEmail)) {
      setFormError('Enter a valid email address.');
      return;
    }

    setFormError(null);
    setSubmittedSuccess(true);
  };

  return (
    <>
      {/* 7. Compact Kwara Pilot Roadmap */}
      <section
        id="pilot-plan"
        className="scroll-mt-16 bg-section-pearl border-b border-slate-200/70"
      >
        <div className="max-w-7xl mx-auto px-6 py-14 lg:py-20">
          <Reveal variant="fade-up">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="text-xs font-semibold text-[#1E3A8A] tracking-wide uppercase">
                  Ilorin Pilot Plan
                </p>
                <h2 className="mt-1.5 text-2xl sm:text-3xl font-bold tracking-tight text-[#0F172A]">
                  3-phase rollout across 16 Kwara LGAs.
                </h2>
              </div>
              <span className="font-mono text-xs text-slate-500">
                UITH · General Hospital · Sobi · Fire Service · NIPOST
              </span>
            </div>
          </Reveal>

          <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-5">
            {PILOT_PHASES.map((phase, idx) => {
              const delays: Array<0 | 100 | 200> = [0, 100, 200];
              return (
                <Reveal
                  key={phase.phase}
                  variant="fade-up"
                  delay={delays[idx] ?? 0}
                  className="h-full"
                >
                  <article className="h-full p-5 rounded-2xl bg-white/90 backdrop-blur-xs border border-slate-200/80 shadow-sm hover:shadow-xl hover:-translate-y-1.5 transition-all duration-300 flex flex-col gap-2">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="font-mono font-semibold text-[#1E3A8A]">
                        {phase.phase}
                      </span>
                      <span className="font-mono text-slate-500">
                        {phase.timeline}
                      </span>
                    </div>
                    <h3 className="text-base font-bold text-[#0F172A]">
                      {phase.title}
                    </h3>
                    <p className="text-xs font-semibold text-[#059669]">
                      {phase.scope}
                    </p>
                    <p className="text-sm text-slate-600 leading-snug">
                      {phase.details}
                    </p>
                  </article>
                </Reveal>
              );
            })}
          </div>

          {/* Compact Partner Strip */}
          <Reveal variant="scale-in" delay={150}>
            <div className="mt-6 rounded-2xl border border-slate-200/80 bg-gradient-to-r from-white/95 via-[#F4F7FE]/95 to-[#ECFDF5]/90 shadow-md overflow-hidden grid grid-cols-1 md:grid-cols-12 items-center group">
              <div className="md:col-span-8 p-6 flex flex-col gap-1.5">
                <p className="text-base font-bold text-[#0F172A]">
                  Pre-alerting Kwara trauma bays before arrival.
                </p>
                <p className="text-xs sm:text-sm text-slate-600">
                  Direct dispatch sync for UITH, General Hospital Ilorin, Sobi
                  Specialist, and Kwara State Fire Service.
                </p>
              </div>
              <div className="md:col-span-4 aspect-[16/7] bg-slate-200 overflow-hidden">
                <SafeImage
                  src="/src/assets/images/kwara_hospital_team_1797597545472.jpg"
                  alt="Nigerian trauma team preparing resuscitation bay"
                  fallbackTitle="Kwara Trauma Readiness"
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* 8. Rich Navy Aurora CTA Banner */}
      <section className="relative overflow-hidden bg-navy-aurora text-white">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-coord-grid-dark"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 left-12 w-72 h-72 rounded-full bg-blue-500/25 blur-3xl animate-orb-a"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 right-12 w-72 h-72 rounded-full bg-emerald-400/22 blur-3xl animate-orb-b"
        />
        <div className="relative max-w-7xl mx-auto px-6 py-12 lg:py-14">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
            <Reveal variant="slide-left">
              <div>
                <p className="font-mono text-xs text-emerald-400">
                  KW 07 A09 DB 09 · Kwara State Pilot
                </p>
                <h2 className="mt-2 text-2xl sm:text-3xl font-bold tracking-tight text-white">
                  Turn postcodes into faster rescues.
                </h2>
              </div>
            </Reveal>

            <Reveal variant="slide-right" delay={100}>
              <div className="flex flex-wrap items-center gap-3 shrink-0">
                <button
                  type="button"
                  onClick={onExploreSimulator}
                  className="group btn-sheen inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-[#0F172A] bg-white rounded-lg hover:bg-slate-100 hover:-translate-y-0.5 active:translate-y-0 transition-all shadow-md whitespace-nowrap shrink-0"
                >
                  Open Simulator
                  <ArrowRight
                    className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1"
                    aria-hidden="true"
                  />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowPartnerForm((prev) => !prev);
                    setSubmittedSuccess(false);
                  }}
                  className="btn-sheen inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-gradient-to-r from-[#2563EB] to-[#1E3A8A] border border-blue-400/40 rounded-lg hover:from-[#3B82F6] hover:to-[#2563EB] hover:-translate-y-0.5 active:translate-y-0 transition-all shadow-md whitespace-nowrap shrink-0"
                >
                  Partner With Us
                </button>
              </div>
            </Reveal>
          </div>

          {showPartnerForm && (
            <div className="mt-8 p-5 rounded-xl bg-slate-900 border border-slate-700 max-w-2xl">
              <div className="flex items-center justify-between gap-4 pb-3 border-b border-slate-800">
                <h3 className="text-sm font-bold text-white">
                  Ilorin Pilot Registration
                </h3>
                <button
                  type="button"
                  aria-label="Close partnership form"
                  onClick={() => setShowPartnerForm(false)}
                  className="p-1 text-slate-400 hover:text-white rounded"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {submittedSuccess ? (
                <div className="pt-4 flex items-center gap-3 text-sm text-emerald-300">
                  <CheckCircle2
                    className="w-5 h-5 text-emerald-400 shrink-0"
                    aria-hidden="true"
                  />
                  <span>
                    Logged inquiry for <strong className="text-white">{orgName}</strong> ({stakeholderRole}).
                  </span>
                </div>
              ) : (
                <form
                  onSubmit={handlePartnerSubmit}
                  className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3"
                  noValidate
                >
                  <input
                    type="text"
                    value={orgName}
                    onChange={(e) => setOrgName(e.target.value)}
                    placeholder="Organization (e.g. UITH)"
                    aria-label="Agency or Facility Name"
                    className="px-3.5 py-2 text-sm bg-slate-950 border border-slate-700 rounded-lg text-white placeholder:text-slate-500 focus:outline-none focus:border-blue-500"
                  />
                  <input
                    type="email"
                    value={contactEmail}
                    onChange={(e) => setContactEmail(e.target.value)}
                    placeholder="Email address"
                    aria-label="Official Contact Email"
                    className="px-3.5 py-2 text-sm bg-slate-950 border border-slate-700 rounded-lg text-white placeholder:text-slate-500 focus:outline-none focus:border-blue-500"
                  />
                  <select
                    value={stakeholderRole}
                    onChange={(e) => setStakeholderRole(e.target.value)}
                    aria-label="Pilot Integration Track"
                    className="sm:col-span-2 px-3.5 py-2 text-sm bg-slate-950 border border-slate-700 rounded-lg text-white focus:outline-none focus:border-blue-500"
                  >
                    <option>Hospital / Emergency Medical Unit</option>
                    <option>Fire & Rescue Command</option>
                    <option>NIPOST / State Geospatial Addressing</option>
                    <option>Telecom / USSD & SMS Gateway</option>
                  </select>

                  {formError && (
                    <p
                      role="alert"
                      className="sm:col-span-2 text-xs text-red-400"
                    >
                      {formError}
                    </p>
                  )}

                  <div className="sm:col-span-2 flex justify-end">
                    <button
                      type="submit"
                      className="px-4 py-2 text-xs font-semibold text-white bg-[#DC2626] rounded-lg hover:bg-red-700 transition-colors"
                    >
                      Submit Inquiry
                    </button>
                  </div>
                </form>
              )}
            </div>
          )}
        </div>
      </section>

      {/* Minimal Footer */}
      <footer className="bg-gradient-to-r from-white via-[#F4F7FE] to-white border-t border-slate-200/80">
        <div className="max-w-7xl mx-auto px-6 py-6 flex flex-wrap items-center justify-between gap-4 text-xs text-slate-600">
          <div className="flex items-center gap-2 font-semibold text-[#0F172A]">
            <MapPin className="w-3.5 h-3.5 text-[#DC2626]" aria-hidden="true" />
            <span>HELPME AI — Kwara AI Summit 2.0</span>
          </div>

          <div className="flex flex-wrap items-center gap-5">
            <a href="#how-it-works" className="hover:text-[#0F172A]">
              How It Works
            </a>
            <a href="#postcode-advantage" className="hover:text-[#0F172A]">
              Postcode + Map
            </a>
            <a href="#live-demo" className="hover:text-[#0F172A]">
              Live Demo
            </a>
            <a href="#pilot-plan" className="hover:text-[#0F172A]">
              Pilot Plan
            </a>
          </div>
        </div>
      </footer>
    </>
  );
};
