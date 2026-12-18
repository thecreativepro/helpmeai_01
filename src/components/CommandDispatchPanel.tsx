import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  Languages,
  MapPin,
  Radio,
  ShieldAlert,
  ShieldCheck,
  Truck,
} from 'lucide-react';
import { haversineKm } from '../data/ilorinData.ts';
import type {
  PostcodeRecord,
  ResponderAsset,
  SeverityLevel,
  TriageResult,
} from '../types/triage.ts';
import { IlorinZoneMap } from './IlorinZoneMap.tsx';

interface CommandDispatchPanelProps {
  triageResult: TriageResult | null;
  isLoading: boolean;
  responderAssets: ResponderAsset[];
  dispatchedIncidentIds: Record<string, boolean>;
  onConfirmDispatch: (incidentId: string, unitId: string) => void;
  onSimulateZone: (record: PostcodeRecord) => void;
  onQuickDemo: () => void;
}

function getSeverityMeta(severity: SeverityLevel) {
  if (severity === 'CRITICAL') {
    return {
      label: 'CRITICAL',
      bgClass: 'bg-red-50 text-[#DC2626] border-red-200',
      Icon: ShieldAlert,
    };
  }
  if (severity === 'URGENT') {
    return {
      label: 'URGENT',
      bgClass: 'bg-amber-50 text-[#D97706] border-amber-200',
      Icon: AlertTriangle,
    };
  }
  return {
    label: 'NON-CRITICAL',
    bgClass: 'bg-emerald-50 text-[#059669] border-emerald-200',
    Icon: ShieldCheck,
  };
}

export const CommandDispatchPanel: React.FC<CommandDispatchPanelProps> = ({
  triageResult,
  isLoading,
  responderAssets,
  dispatchedIncidentIds,
  onConfirmDispatch,
  onSimulateZone,
  onQuickDemo,
}) => {
  const [copiedPayload, setCopiedPayload] = useState(false);

  const rankedAssets = useMemo(() => {
    if (!triageResult) return [];
    const { latitude, longitude } = triageResult.step3_spatialLock;
    return responderAssets
      .map((asset) => {
        const dist = haversineKm(
          latitude,
          longitude,
          asset.latitude,
          asset.longitude
        );
        const eta = Math.max(3, Math.round((dist / 32) * 60) + 2);
        return { asset, distanceKm: dist, etaMinutes: eta };
      })
      .sort((a, b) => a.distanceKm - b.distanceKm)
      .slice(0, 4);
  }, [triageResult, responderAssets]);

  const handleCopyPayload = async () => {
    if (!triageResult) return;
    try {
      await navigator.clipboard.writeText(
        triageResult.step4_dispatch.responderAlertPayload
      );
      setCopiedPayload(true);
      window.setTimeout(() => setCopiedPayload(false), 2000);
    } catch {
      // Fallback copy if clipboard blocked
      setCopiedPayload(false);
    }
  };

  const isDispatched = triageResult
    ? Boolean(dispatchedIncidentIds[triageResult.incidentId])
    : false;

  return (
    <div className="flex flex-col gap-5">
      {/* Top Incident Status Header */}
      {triageResult && !isLoading ? (
        (() => {
          const sev = getSeverityMeta(triageResult.step2_triage.severity);
          const SevIcon = sev.Icon;
          return (
            <div className="bg-white border border-slate-200 rounded-xl px-5 py-4 flex flex-wrap items-center justify-between gap-4">
              <div className="flex flex-wrap items-center gap-3">
                <span
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-bold border rounded-md ${sev.bgClass}`}
                >
                  <SevIcon className="w-3.5 h-3.5" aria-hidden="true" />
                  {sev.label}
                </span>
                <span className="text-sm font-bold text-slate-900">
                  {triageResult.step2_triage.incidentType}
                </span>
                <span className="text-slate-300" aria-hidden="true">
                  ·
                </span>
                <span className="text-xs font-mono text-[#059669] font-semibold">
                  {triageResult.step3_spatialLock.digitalPostcode ||
                    triageResult.step3_spatialLock.matchedPostcode}
                </span>
                <span className="text-slate-300" aria-hidden="true">
                  ·
                </span>
                <span className="text-xs font-mono text-slate-600">
                  {triageResult.step3_spatialLock.matchedPostcode}
                </span>
                <span className="text-slate-300" aria-hidden="true">
                  ·
                </span>
                <span className="text-xs text-slate-600">
                  {triageResult.step3_spatialLock.lga}
                </span>
              </div>

              <div className="flex items-center gap-3 text-xs font-mono text-slate-500 tabular-nums">
                <span>{triageResult.incidentId}</span>
                <span aria-hidden="true">·</span>
                <span>
                  {new Date(triageResult.timestamp).toLocaleTimeString([], {
                    hour: '2-digit',
                    minute: '2-digit',
                    second: '2-digit',
                  })}
                </span>
              </div>
            </div>
          );
        })()
      ) : (
        <div className="bg-white border border-slate-200 rounded-xl px-5 py-4 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-sm font-bold text-slate-900">
              Command & Dispatch Center: Ilorin Metro Grid
            </h2>
            <p className="text-xs text-slate-600 mt-0.5">
              Autonomous 4-step triage anchored to NIPOST digital postcodes
              across Ilorin South, West, and East.
            </p>
          </div>
          {!isLoading && (
            <button
              type="button"
              onClick={onQuickDemo}
              className="px-3.5 py-2 text-xs font-semibold text-[#1E3A8A] bg-slate-50 border border-slate-200 rounded-lg hover:bg-slate-100 transition-colors whitespace-nowrap shrink-0"
            >
              Run Scenario A Demo
            </button>
          )}
        </div>
      )}

      {/* Interactive Ilorin Zone Map */}
      <IlorinZoneMap
        triageResult={isLoading ? null : triageResult}
        responderAssets={responderAssets}
        onSimulateZone={onSimulateZone}
      />

      {/* Loading Skeleton State */}
      {isLoading && (
        <div
          aria-live="polite"
          className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col gap-4"
        >
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-900">
              Executing 4-Step Autonomous Triage Pipeline
            </h3>
            <span className="text-xs font-mono text-[#1E3A8A]">
              Processing via Gemini
            </span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {[
              'Step 1 · Detecting language & translating caller report',
              'Step 2 · Classifying medical/fire/RTA severity',
              'Step 3 · Locking NIPOST postcode & last-100m access',
              'Step 4 · Matching closest asset & drafting dispatch',
            ].map((label, idx) => (
              <div
                key={idx}
                className="p-3.5 rounded-lg bg-slate-50 border border-slate-200 flex items-center gap-3"
              >
                <Clock
                  className="w-4 h-4 text-[#1E3A8A] animate-spin shrink-0"
                  aria-hidden="true"
                />
                <span className="text-xs font-medium text-slate-700">
                  {label}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Populated Triage Pipeline & Dispatch Payload */}
      {triageResult && !isLoading && (
        <>
          {/* 4-Step Autonomous Agent Reasoning Log */}
          <section
            aria-label="Autonomous Agent Execution Log"
            className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col gap-5"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-sm font-bold text-slate-900">
                Autonomous Agent Execution Pipeline
              </h3>
              <span className="text-xs font-mono text-slate-500">
                4 / 4 Stages Verified
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Step 1 */}
              <div className="p-4 rounded-lg bg-slate-50 border border-slate-200 flex flex-col gap-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-900">
                    <Languages className="w-3.5 h-3.5 text-[#1E3A8A]" aria-hidden="true" />
                    01. Language & Translation
                  </span>
                  <span className="text-[11px] font-mono text-[#1E3A8A] font-medium">
                    {triageResult.step1_intake.detectedLanguage}
                  </span>
                </div>
                <p className="text-xs text-slate-800 leading-relaxed">
                  {triageResult.step1_intake.englishTranslation}
                </p>
                <p className="text-[11px] font-mono text-slate-500">
                  {triageResult.step1_intake.confidenceNote}
                </p>
              </div>

              {/* Step 2 */}
              <div className="p-4 rounded-lg bg-slate-50 border border-slate-200 flex flex-col gap-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-900">
                    <ShieldAlert className="w-3.5 h-3.5 text-[#1E3A8A]" aria-hidden="true" />
                    02. Severity Classification
                  </span>
                  <span className="text-[11px] font-mono text-slate-700 tabular-nums">
                    {triageResult.step2_triage.severity} ·{' '}
                    {triageResult.step2_triage.estimatedCasualties} affected
                  </span>
                </div>
                <p className="text-xs text-slate-800 leading-relaxed">
                  {triageResult.step2_triage.triageRationale}
                </p>
                <p className="text-[11px] font-mono text-slate-500">
                  Needs: {triageResult.step2_triage.requiredCapabilities.join(' / ')}
                  {triageResult.step2_triage.isDuplicateOrNonEmergency
                    ? ' · Non-emergency municipal filter applied'
                    : ''}
                </p>
              </div>

              {/* Step 3 */}
              <div className="p-4 rounded-lg bg-slate-50 border border-slate-200 flex flex-col gap-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-900">
                    <MapPin className="w-3.5 h-3.5 text-[#1E3A8A]" aria-hidden="true" />
                    03. Postcode & Spatial Lock
                  </span>
                  <span className="text-[11px] font-mono text-[#059669] font-semibold">
                    {triageResult.step3_spatialLock.digitalPostcode ||
                      triageResult.step3_spatialLock.matchedPostcode}
                  </span>
                </div>
                <div className="text-xs font-mono text-slate-700 tabular-nums">
                  {triageResult.step3_spatialLock.zoneName} ·{' '}
                  {triageResult.step3_spatialLock.lga} · NIPOST{' '}
                  {triageResult.step3_spatialLock.nipostSixDigit || '240103'} ·{' '}
                  {triageResult.step3_spatialLock.latitude.toFixed(4)}°N,{' '}
                  {triageResult.step3_spatialLock.longitude.toFixed(4)}°E
                </div>
                <p className="text-xs text-slate-600 leading-relaxed">
                  <span className="font-semibold text-slate-800">
                    Last-100m Access:{' '}
                  </span>
                  {triageResult.step3_spatialLock.last100mAccessNote}
                </p>
              </div>

              {/* Step 4 */}
              <div className="p-4 rounded-lg bg-slate-50 border border-slate-200 flex flex-col gap-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-900">
                    <Truck className="w-3.5 h-3.5 text-[#1E3A8A]" aria-hidden="true" />
                    04. Unit Match & Dispatch
                  </span>
                  <span className="text-[11px] font-mono text-slate-700 tabular-nums">
                    ETA {triageResult.step4_dispatch.estimatedEtaMinutes} min ·{' '}
                    {triageResult.step4_dispatch.distanceKm} km
                  </span>
                </div>
                <p className="text-xs font-semibold text-slate-900">
                  Primary: {triageResult.step4_dispatch.primaryUnitName}
                </p>
                <p className="text-xs text-slate-600">
                  Backup / Receiving: {triageResult.step4_dispatch.backupUnitName}
                </p>
                <p className="text-[11px] font-mono text-slate-500">
                  Action: {triageResult.step4_dispatch.dispatchAction}
                </p>
              </div>
            </div>
          </section>

          {/* Nearest Assets & Live Automated Responder Dispatch */}
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
            {/* Nearest Assets Table */}
            <section
              aria-label="Nearest Emergency Assets"
              className="xl:col-span-5 bg-white border border-slate-200 rounded-xl p-5 flex flex-col gap-3"
            >
              <h3 className="text-sm font-bold text-slate-900">
                Nearest Emergency Assets
              </h3>
              <div className="divide-y divide-slate-100">
                {rankedAssets.map(({ asset, distanceKm, etaMinutes }) => {
                  const isMatched =
                    asset.id === triageResult.step4_dispatch.primaryUnitId;
                  return (
                    <div
                      key={asset.id}
                      className="py-2.5 flex items-center justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-slate-900 truncate">
                          {asset.shortName}
                          {isMatched ? ' (Matched)' : ''}
                        </p>
                        <p className="text-[11px] text-slate-500 truncate">
                          {asset.category} · {asset.lga}
                        </p>
                      </div>
                      <div className="text-right font-mono text-xs tabular-nums shrink-0">
                        <p className="font-semibold text-slate-900">
                          {etaMinutes} min
                        </p>
                        <p className="text-[11px] text-slate-500">
                          {distanceKm} km
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>

            {/* Live Automated Dispatch Alert Preview */}
            <section
              aria-label="Live Automated Responder Dispatch"
              className="xl:col-span-7 bg-white border border-slate-200 rounded-xl p-5 flex flex-col gap-3.5"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Radio
                    className="w-4 h-4 text-[#1E3A8A]"
                    aria-hidden="true"
                  />
                  <h3 className="text-sm font-bold text-slate-900">
                    Automated CAD / SMS Dispatch Alert
                  </h3>
                </div>
                <span className="text-xs font-mono text-slate-500">
                  To: {triageResult.step4_dispatch.primaryUnitName}
                </span>
              </div>

              <pre className="p-4 rounded-lg bg-[#0F172A] text-slate-100 font-mono text-xs leading-relaxed whitespace-pre-wrap overflow-x-auto">
                {triageResult.step4_dispatch.responderAlertPayload}
              </pre>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                <button
                  type="button"
                  onClick={handleCopyPayload}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0"
                >
                  {copiedPayload ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-[#059669]" aria-hidden="true" />
                      Copied Payload
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                      Copy Dispatch Payload
                    </>
                  )}
                </button>

                <button
                  type="button"
                  disabled={isDispatched}
                  onClick={() =>
                    onConfirmDispatch(
                      triageResult.incidentId,
                      triageResult.step4_dispatch.primaryUnitId
                    )
                  }
                  className={`inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                    isDispatched
                      ? 'bg-emerald-50 text-[#059669] border border-emerald-200 cursor-default'
                      : 'bg-[#1E3A8A] text-white hover:bg-[#172E6E]'
                  }`}
                >
                  <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                  {isDispatched
                    ? 'Unit Dispatched & Logged'
                    : 'Confirm Unit Dispatch'}
                </button>
              </div>
            </section>
          </div>
        </>
      )}

      {/* Initial Empty State Guidance */}
      {!triageResult && !isLoading && (
        <section className="bg-white border border-slate-200 rounded-xl p-6">
          <h3 className="text-sm font-bold text-slate-900">
            Ready for Incoming Emergency Signal
          </h3>
          <p className="mt-1.5 text-xs text-slate-600 leading-relaxed max-w-2xl">
            Submit a voice note, WhatsApp or SMS message, or NIPOST digital
            postcode from the intake panel on the left, or click one of the four
            Ilorin demo scenarios to watch HELPME AI translate, classify
            urgency, lock coordinates, and route the nearest emergency unit.
          </p>
          <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
            <div className="p-3 rounded-lg bg-slate-50 border border-slate-200">
              <p className="font-semibold text-slate-900">01. Multilingual</p>
              <p className="text-slate-600 mt-0.5">
                English, Yoruba, and Nigerian Pidgin intake
              </p>
            </div>
            <div className="p-3 rounded-lg bg-slate-50 border border-slate-200">
              <p className="font-semibold text-slate-900">02. Triage Filter</p>
              <p className="text-slate-600 mt-0.5">
                Separates life threats from civic drainage
              </p>
            </div>
            <div className="p-3 rounded-lg bg-slate-50 border border-slate-200">
              <p className="font-semibold text-slate-900">03. Spatial Lock</p>
              <p className="text-slate-600 mt-0.5">
                NIPOST postcode & last-100m road notes
              </p>
            </div>
            <div className="p-3 rounded-lg bg-slate-50 border border-slate-200">
              <p className="font-semibold text-slate-900">04. Dual Output</p>
              <p className="text-slate-600 mt-0.5">
                Responder CAD alert + citizen first aid
              </p>
            </div>
          </div>
        </section>
      )}
    </div>
  );
};
