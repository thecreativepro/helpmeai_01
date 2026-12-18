import React, { useState } from 'react';
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  MapPin,
  X,
} from 'lucide-react';
import { PILOT_PHASES } from '../data/helpmeLandingData.ts';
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
      setFormError('Please enter your agency, hospital, or organization name.');
      return;
    }
    if (!emailRegex.test(trimmedEmail)) {
      setFormError('Please enter a valid contact email address.');
      return;
    }

    setFormError(null);
    setSubmittedSuccess(true);
  };

  return (
    <>
      {/* 7. Day-1 Ilorin Pilot Roadmap & Stakeholders */}
      <section id="pilot-plan" className="scroll-mt-16 bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-6 py-16 lg:py-20">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold text-[#1E3A8A] tracking-wide">
                Day-1 Ilorin Pilot Roadmap
              </p>
              <h2
                className="mt-2 text-2xl sm:text-3xl font-bold tracking-tight text-[#0F172A]"
                style={{ textWrap: 'balance' }}
              >
                Built to launch on Day 1 along Ilorin’s highest-volume axis.
              </h2>
            </div>
            <span className="font-mono text-xs text-slate-500">
              3 Phases · 16 Kwara LGAs
            </span>
          </div>

          <div className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-6">
            {PILOT_PHASES.map((phase) => (
              <article
                key={phase.phase}
                className="p-6 rounded-xl bg-[#F8FAFC] border border-slate-200 flex flex-col justify-between gap-4"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-mono font-semibold text-[#1E3A8A]">
                      {phase.phase}
                    </span>
                    <span className="font-mono text-slate-500">
                      {phase.timeline}
                    </span>
                  </div>
                  <h3 className="mt-3 text-lg font-bold text-[#0F172A]">
                    {phase.title}
                  </h3>
                  <p className="mt-1 text-xs font-semibold text-[#059669]">
                    {phase.scope}
                  </p>
                  <p className="mt-3 text-sm text-slate-600 leading-relaxed">
                    {phase.details}
                  </p>
                </div>
              </article>
            ))}
          </div>

          {/* Stakeholder & Corridor Readiness Visual */}
          <div className="mt-8 rounded-xl border border-slate-200 bg-[#F8FAFC] overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch">
            <div className="lg:col-span-7 p-6 lg:p-8 flex flex-col justify-center gap-4">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#1E3A8A]">
                <Building2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Target Kwara Dispatch & Clinical Stakeholders</span>
              </div>
              <h3 className="text-xl font-bold text-[#0F172A] tracking-tight">
                Synchronizing pre-hospital dispatch with receiving trauma bays.
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                By connecting multilingual voice triage and NIPOST postcode
                routing directly to hospital emergency desks and fire stations,
                receiving teams prepare oxygen, blood, and surgical bays before
                the ambulance arrives.
              </p>
              <div className="pt-2 flex flex-wrap items-center gap-3 text-xs font-medium text-slate-700">
                <span>UITH Emergency</span>
                <span className="text-slate-300" aria-hidden="true">
                  ·
                </span>
                <span>General Hospital Ilorin</span>
                <span className="text-slate-300" aria-hidden="true">
                  ·
                </span>
                <span>Sobi Specialist Hospital</span>
                <span className="text-slate-300" aria-hidden="true">
                  ·
                </span>
                <span>Kwara State Fire Service</span>
                <span className="text-slate-300" aria-hidden="true">
                  ·
                </span>
                <span>NIPOST Digital Addressing</span>
              </div>
            </div>

            <div className="lg:col-span-5 aspect-[4/3] lg:aspect-auto lg:h-full bg-slate-200 overflow-hidden">
              <SafeImage
                src="/src/assets/images/kwara_hospital_team_1797597545472.jpg"
                alt="Nigerian trauma team preparing emergency resuscitation equipment ahead of ambulance arrival"
                fallbackTitle="Kwara Hospital Trauma Readiness"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* 8. High-Contrast Navy Final CTA Banner */}
      <section className="bg-[#0F172A] text-white">
        <div className="max-w-7xl mx-auto px-6 py-16 lg:py-20">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-8">
            <div className="max-w-2xl">
              <p className="font-mono text-xs text-emerald-400">
                KW 07 A09 DB 09 · Kwara State Emergency Response Initiative
              </p>
              <h2
                className="mt-3 text-2xl sm:text-4xl font-bold tracking-tight text-white"
                style={{ textWrap: 'balance' }}
              >
                Ready to turn postcodes into faster rescues?
              </h2>
              <p className="mt-3 text-sm sm:text-base text-slate-300 leading-relaxed">
                Test the interactive Ilorin triage simulator above or connect with
                the HELPME AI team to bring Day-1 corridor coverage to Kwara
                responders.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <button
                type="button"
                onClick={onExploreSimulator}
                className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold text-[#0F172A] bg-white rounded-lg hover:bg-slate-100 transition-colors whitespace-nowrap shrink-0"
              >
                Explore Live Simulator
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowPartnerForm((prev) => !prev);
                  setSubmittedSuccess(false);
                }}
                className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold text-white bg-[#1E3A8A] border border-blue-700 rounded-lg hover:bg-blue-800 transition-colors whitespace-nowrap shrink-0"
              >
                Partner for the Ilorin Pilot
              </button>
            </div>
          </div>

          {/* Expandable Validated Pilot Partnership Form */}
          {showPartnerForm && (
            <div className="mt-10 p-6 rounded-xl bg-slate-900 border border-slate-700 max-w-2xl">
              <div className="flex items-center justify-between gap-4 pb-4 border-b border-slate-800">
                <h3 className="text-base font-bold text-white">
                  Ilorin Pilot Partnership Registration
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
                <div className="pt-5 flex items-start gap-3 text-sm text-emerald-300">
                  <CheckCircle2
                    className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                  <div>
                    <p className="font-semibold text-white">
                      Pilot interest logged for {orgName}.
                    </p>
                    <p className="mt-1 text-xs text-slate-300">
                      We recorded your inquiry for {stakeholderRole} ({contactEmail})
                      for the Tanke–UNILORIN–Post Office Day-1 corridor rollout.
                    </p>
                  </div>
                </div>
              ) : (
                <form
                  onSubmit={handlePartnerSubmit}
                  className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-4"
                  noValidate
                >
                  <div className="flex flex-col gap-1.5">
                    <label
                      htmlFor="partner-org"
                      className="text-xs font-medium text-slate-300"
                    >
                      Agency or Facility Name
                    </label>
                    <input
                      id="partner-org"
                      type="text"
                      value={orgName}
                      onChange={(e) => setOrgName(e.target.value)}
                      placeholder="e.g. UITH Emergency Department"
                      className="px-3.5 py-2.5 text-sm bg-slate-950 border border-slate-700 rounded-lg text-white placeholder:text-slate-500 focus:outline-none focus:border-blue-500"
                    />
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label
                      htmlFor="partner-email"
                      className="text-xs font-medium text-slate-300"
                    >
                      Official Contact Email
                    </label>
                    <input
                      id="partner-email"
                      type="email"
                      value={contactEmail}
                      onChange={(e) => setContactEmail(e.target.value)}
                      placeholder="dispatch@kwarahealth.gov.ng"
                      className="px-3.5 py-2.5 text-sm bg-slate-950 border border-slate-700 rounded-lg text-white placeholder:text-slate-500 focus:outline-none focus:border-blue-500"
                    />
                  </div>

                  <div className="sm:col-span-2 flex flex-col gap-1.5">
                    <label
                      htmlFor="partner-role"
                      className="text-xs font-medium text-slate-300"
                    >
                      Pilot Integration Track
                    </label>
                    <select
                      id="partner-role"
                      value={stakeholderRole}
                      onChange={(e) => setStakeholderRole(e.target.value)}
                      className="px-3.5 py-2.5 text-sm bg-slate-950 border border-slate-700 rounded-lg text-white focus:outline-none focus:border-blue-500"
                    >
                      <option>Hospital / Emergency Medical Unit</option>
                      <option>Fire & Rescue Command</option>
                      <option>NIPOST / State Geospatial Addressing</option>
                      <option>Telecom / USSD & SMS Gateway</option>
                    </select>
                  </div>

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
                      className="px-5 py-2.5 text-xs font-semibold text-white bg-[#DC2626] rounded-lg hover:bg-red-700 transition-colors"
                    >
                      Submit Pilot Inquiry
                    </button>
                  </div>
                </form>
              )}
            </div>
          )}
        </div>
      </section>

      {/* Minimal Footer */}
      <footer className="bg-white border-t border-slate-200">
        <div className="max-w-7xl mx-auto px-6 py-8 flex flex-wrap items-center justify-between gap-4 text-xs text-slate-600">
          <div className="flex items-center gap-2 font-semibold text-[#0F172A]">
            <MapPin className="w-3.5 h-3.5 text-[#DC2626]" aria-hidden="true" />
            <span>HELPME AI — Kwara AI Summit 2.0 Showcase</span>
          </div>

          <div className="flex flex-wrap items-center gap-6">
            <a href="#how-it-works" className="hover:text-[#0F172A]">
              How It Works
            </a>
            <a href="#postcode-advantage" className="hover:text-[#0F172A]">
              Postcode Advantage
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
