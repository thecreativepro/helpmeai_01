import React, { useEffect, useState } from 'react';
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  ChevronDown,
  MapPin,
  Radio,
  ShieldCheck,
  X,
} from 'lucide-react';
import { PILOT_FAQS, PILOT_PHASES } from '../data/helpmeLandingData.ts';
import type { PilotInquiry } from '../types/triage.ts';
import { SafeImage } from './SafeImage.tsx';

interface PilotAndFooterSectionProps {
  onExploreSimulator: () => void;
  onOpenConsole: () => void;
}

export const PilotAndFooterSection: React.FC<PilotAndFooterSectionProps> = ({
  onExploreSimulator,
  onOpenConsole,
}) => {
  const [showPartnerForm, setShowPartnerForm] = useState(false);
  const [orgName, setOrgName] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [stakeholderRole, setStakeholderRole] = useState(
    'Hospital / Emergency Medical Unit'
  );
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [submittedInquiry, setSubmittedInquiry] = useState<PilotInquiry | null>(
    null
  );
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);
  const [legalDialog, setLegalDialog] = useState<'privacy' | 'terms' | null>(
    null
  );

  useEffect(() => {
    if (!legalDialog) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLegalDialog(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [legalDialog]);

  const handlePartnerSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedOrg = orgName.trim();
    const trimmedEmail = contactEmail.trim();
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (trimmedOrg.length < 2) {
      setFormError('Enter your agency, hospital, or organization name.');
      return;
    }
    if (!emailRegex.test(trimmedEmail)) {
      setFormError('Enter a valid official contact email address.');
      return;
    }

    setFormError(null);
    setIsSubmitting(true);

    try {
      const res = await fetch('/api/pilot-inquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          orgName: trimmedOrg,
          contactEmail: trimmedEmail,
          stakeholderRole,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.error || 'Unable to log pilot inquiry.');
      }
      setSubmittedInquiry(data.inquiry as PilotInquiry);
    } catch (err) {
      setFormError(
        err instanceof Error
          ? err.message
          : 'Could not save your inquiry. Please retry.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      {/* 7. Day-1 Ilorin Pilot Roadmap & Stakeholders */}
      <section
        id="pilot-plan"
        className="scroll-mt-16 bg-white border-b border-slate-200"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-16 lg:py-20">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="max-w-2xl">
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#0F172A]">
                Built to launch on Day 1 along Ilorin highest-volume axis.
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
                className="p-6 rounded-xl bg-[#F8FAFC] border border-slate-200 flex flex-col justify-between gap-4 hover-lift"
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

          {/* Operational Readiness FAQ */}
          <div className="mt-14 pt-12 border-t border-slate-200 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-4">
              <h3 className="text-xl sm:text-2xl font-bold tracking-tight text-[#0F172A]">
                Operational questions from responders and agencies.
              </h3>
              <p className="mt-2.5 text-sm text-slate-600 leading-relaxed">
                Practical details on 2G fallback, digital postcode coverage,
                non-emergency filtering, and Day-1 hospital onboarding.
              </p>
            </div>

            <div className="lg:col-span-8 divide-y divide-slate-200 border border-slate-200 rounded-xl bg-[#F8FAFC] overflow-hidden">
              {PILOT_FAQS.map((faq, idx) => {
                const isOpen = openFaqIndex === idx;
                return (
                  <div key={faq.question} className="bg-white">
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      onClick={() => setOpenFaqIndex(isOpen ? null : idx)}
                      className="w-full px-5 py-4 text-left flex items-center justify-between gap-4 hover:bg-slate-50 transition-surface"
                    >
                      <span className="text-sm font-semibold text-[#0F172A]">
                        {faq.question}
                      </span>
                      <ChevronDown
                        className={`w-4 h-4 text-slate-500 shrink-0 transition-transform duration-200 ${
                          isOpen ? 'rotate-180' : ''
                        }`}
                        aria-hidden="true"
                      />
                    </button>
                    {isOpen && (
                      <div className="px-5 pb-4 text-sm text-slate-600 leading-relaxed">
                        {faq.answer}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* 8. High-Contrast Navy Final CTA Banner */}
      <section className="bg-[#0F172A] text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-16 lg:py-20">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-8">
            <div className="max-w-2xl">
              <p className="font-mono text-xs text-emerald-400">
                KW 07 A09 DB 09 · Kwara State Emergency Response Initiative
              </p>
              <h2 className="mt-3 text-2xl sm:text-4xl font-bold tracking-tight text-white">
                Ready to turn postcodes into faster rescues?
              </h2>
              <p className="mt-3 text-sm sm:text-base text-slate-300 leading-relaxed">
                Launch the full Command Console, test the live Ilorin triage
                simulator above, or register your agency for Day-1 corridor
                coverage across Kwara State.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <button
                type="button"
                onClick={onOpenConsole}
                className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold text-[#0F172A] bg-white rounded-lg hover:bg-slate-100 active:scale-[0.98] transition-surface whitespace-nowrap shrink-0"
              >
                <Radio className="w-4 h-4 text-[#1E3A8A]" aria-hidden="true" />
                Open Command Console
              </button>
              <button
                type="button"
                onClick={onExploreSimulator}
                className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold text-white bg-slate-800 border border-slate-700 rounded-lg hover:bg-slate-700 active:scale-[0.98] transition-surface whitespace-nowrap shrink-0"
              >
                Explore Simulator
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowPartnerForm((prev) => !prev);
                  setSubmittedInquiry(null);
                  setFormError(null);
                }}
                className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold text-white bg-[#1E3A8A] border border-blue-700 rounded-lg hover:bg-blue-800 active:scale-[0.98] transition-surface whitespace-nowrap shrink-0"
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
                  className="p-1.5 text-slate-400 hover:text-white rounded"
                >
                  <X className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>

              {submittedInquiry ? (
                <div className="pt-5 flex items-start gap-3 text-sm text-emerald-300">
                  <CheckCircle2
                    className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                  <div>
                    <p className="font-semibold text-white">
                      Pilot inquiry logged for {submittedInquiry.orgName}.
                    </p>
                    <p className="mt-1 text-xs text-slate-300 leading-relaxed">
                      Reference{' '}
                      <span className="font-mono text-emerald-300 font-semibold">
                        {submittedInquiry.id}
                      </span>{' '}
                      recorded for {submittedInquiry.stakeholderRole} (
                      {submittedInquiry.contactEmail}) on the Tanke, UNILORIN,
                      and Post Office Day-1 corridor rollout.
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
                      disabled={isSubmitting}
                      className="px-5 py-2.5 text-xs font-semibold text-white bg-[#DC2626] rounded-lg hover:bg-red-700 active:scale-[0.98] transition-surface disabled:opacity-50"
                    >
                      {isSubmitting ? 'Logging Inquiry...' : 'Register Pilot Interest'}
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
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 flex flex-wrap items-center justify-between gap-4 text-xs text-slate-600">
          <div className="flex items-center gap-2 font-semibold text-[#0F172A]">
            <MapPin
              className="w-3.5 h-3.5 text-[#DC2626]"
              aria-hidden="true"
            />
            <span>HELPME AI · Kwara AI Summit 2.0 Showcase</span>
          </div>

          <div className="flex flex-wrap items-center gap-5">
            <a href="#how-it-works" className="hover:text-[#0F172A]">
              How It Works
            </a>
            <a href="#postcode-advantage" className="hover:text-[#0F172A]">
              Postcode Advantage
            </a>
            <a href="#live-demo" className="hover:text-[#0F172A]">
              Live Demo
            </a>
            <button
              type="button"
              onClick={onOpenConsole}
              className="font-semibold text-[#1E3A8A] hover:underline"
            >
              Command Console
            </button>
            <button
              type="button"
              onClick={() => setLegalDialog('privacy')}
              className="hover:text-[#0F172A]"
            >
              Privacy
            </button>
            <button
              type="button"
              onClick={() => setLegalDialog('terms')}
              className="hover:text-[#0F172A]"
            >
              Pilot Terms
            </button>
          </div>
        </div>
      </footer>

      {/* Privacy / Pilot Terms Modal */}
      {legalDialog && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="legal-dialog-title"
          onClick={() => setLegalDialog(null)}
          className="fixed inset-0 z-50 bg-[#0F172A]/60 flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg bg-white border border-slate-200 rounded-xl p-6 shadow-lg flex flex-col gap-4"
          >
            <div className="flex items-center justify-between gap-3 pb-3 border-b border-slate-200">
              <div className="flex items-center gap-2">
                <ShieldCheck
                  className="w-4 h-4 text-[#059669]"
                  aria-hidden="true"
                />
                <h3
                  id="legal-dialog-title"
                  className="text-base font-bold text-[#0F172A]"
                >
                  {legalDialog === 'privacy'
                    ? 'Data Privacy & Caller Location Policy'
                    : 'HELPME AI Pilot Demonstration Terms'}
                </h3>
              </div>
              <button
                type="button"
                aria-label="Close modal"
                onClick={() => setLegalDialog(null)}
                className="p-1.5 text-slate-500 hover:text-[#0F172A] rounded"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            {legalDialog === 'privacy' ? (
              <p className="text-sm text-slate-600 leading-relaxed">
                HELPME AI processes voice transcripts, text reports, and
                optional device GPS coordinates solely to resolve Nigerian
                NIPOST postcodes and generate triage briefs during this demo
                session. Caller audio is not stored permanently, and agency
                pilot inquiries are logged only for Kwara rollout coordination.
              </p>
            ) : (
              <p className="text-sm text-slate-600 leading-relaxed">
                This web application is a live operational prototype for the
                Kwara State emergency dispatch pilot. Simulated CAD/SMS payloads
                do not dispatch live ambulances or fire trucks. In a real life
                threat in Nigeria, dial 112 immediately.
              </p>
            )}

            <div className="flex justify-end pt-1">
              <button
                type="button"
                onClick={() => setLegalDialog(null)}
                className="px-4 py-2 text-xs font-semibold text-white bg-[#0F172A] rounded-lg hover:bg-[#1E3A8A] transition-surface"
              >
                Understood
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
