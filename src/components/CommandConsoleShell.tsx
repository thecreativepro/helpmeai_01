import React, { useEffect, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { DEMO_SCENARIOS, ILORIN_RESPONDER_ASSETS } from '../data/ilorinData.ts';
import type {
  IncidentHistoryEntry,
  IntakeChannel,
  PostcodeRecord,
  ResponderAsset,
  TriageResult,
} from '../types/triage.ts';
import { CitizenIntakePanel } from './CitizenIntakePanel.tsx';
import { CommandDispatchPanel } from './CommandDispatchPanel.tsx';
import {
  IncidentHistoryView,
  PostcodeDirectoryView,
  ResponderAssetsView,
} from './DirectoryAndAssetViews.tsx';
import { TopBar, type ActiveView } from './TopBar.tsx';

export interface ConsoleHandoffSeed {
  reportText: string;
  channel: IntakeChannel;
  postcodeHint?: string;
  autoRun?: boolean;
}

interface CommandConsoleShellProps {
  activeView: ActiveView;
  onSelectView: (view: ActiveView) => void;
  onBackToOverview: () => void;
  handoffSeed: ConsoleHandoffSeed | null;
  onConsumeHandoff: () => void;
}

export const CommandConsoleShell: React.FC<CommandConsoleShellProps> = ({
  activeView,
  onSelectView,
  onBackToOverview,
  handoffSeed,
  onConsumeHandoff,
}) => {
  const prefersReducedMotion = useReducedMotion();

  const [channel, setChannel] = useState<IntakeChannel>('voice');
  const [reportText, setReportText] = useState('');
  const [selectedPostcode, setSelectedPostcode] = useState('');
  const [activeScenarioId, setActiveScenarioId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const [triageResult, setTriageResult] = useState<TriageResult | null>(null);
  const [history, setHistory] = useState<IncidentHistoryEntry[]>([]);
  const [responderAssets, setResponderAssets] = useState<ResponderAsset[]>(() =>
    ILORIN_RESPONDER_ASSETS.map((a) => ({
      ...a,
      capabilities: [...a.capabilities],
    }))
  );
  const [dispatchedIncidentIds, setDispatchedIncidentIds] = useState<
    Record<string, boolean>
  >({});
  const [engineModeLabel, setEngineModeLabel] = useState(
    'Kwara Spatial Engine'
  );

  // Sync live health, assets, and incident history on console mount
  useEffect(() => {
    let cancelled = false;
    const syncInitial = async () => {
      try {
        const [healthRes, assetsRes, incidentsRes] = await Promise.all([
          fetch('/api/health'),
          fetch('/api/assets'),
          fetch('/api/incidents'),
        ]);
        if (cancelled) return;

        if (healthRes.ok) {
          const health = (await healthRes.json()) as {
            hasApiKey?: boolean;
            model?: string;
          };
          setEngineModeLabel(
            health.hasApiKey
              ? `Gemini Live (${health.model || '2.5 Flash'})`
              : 'Kwara Spatial Engine'
          );
        }
        if (assetsRes.ok) {
          const data = (await assetsRes.json()) as {
            assets?: ResponderAsset[];
          };
          if (data.assets?.length) {
            setResponderAssets(data.assets);
          }
        }
        if (incidentsRes.ok) {
          const data = (await incidentsRes.json()) as {
            incidents?: IncidentHistoryEntry[];
          };
          if (data.incidents?.length) {
            setHistory(data.incidents);
            const dispatchedMap: Record<string, boolean> = {};
            data.incidents.forEach((item) => {
              if (item.dispatchedConfirmed) {
                dispatchedMap[item.incidentId] = true;
              }
            });
            setDispatchedIncidentIds(dispatchedMap);
          }
        }
      } catch {
        // Keep local defaults cleanly if offline
      }
    };
    void syncInitial();
    return () => {
      cancelled = true;
    };
  }, []);

  const handleSubmitReport = async (payload: {
    reportText: string;
    channel: IntakeChannel;
    postcodeHint?: string;
    audioBase64?: string;
    audioMimeType?: string;
    scenarioId?: string;
  }) => {
    setIsLoading(true);
    setErrorMessage(null);
    setActiveScenarioId(payload.scenarioId ?? null);

    try {
      const res = await fetch('/api/triage', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          reportText: payload.reportText,
          channel: payload.channel,
          postcodeHint: payload.postcodeHint,
          audioBase64: payload.audioBase64,
          audioMimeType: payload.audioMimeType,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.error || 'Unable to process emergency triage.');
      }

      const result = data as TriageResult;
      setTriageResult(result);
      if (result.engineMode === 'gemini-live') {
        setEngineModeLabel('Gemini Live Triage');
      }
      setHistory((prev) => [
        { ...result, dispatchedConfirmed: false },
        ...prev.filter((item) => item.incidentId !== result.incidentId),
      ]);
    } catch (err) {
      setErrorMessage(
        err instanceof Error
          ? err.message
          : 'Connection interrupted. Check network status and retry.'
      );
    } finally {
      setIsLoading(false);
    }
  };

  // Handle handoff from landing mini-simulator
  useEffect(() => {
    if (!handoffSeed) return;
    setChannel(handoffSeed.channel);
    setReportText(handoffSeed.reportText);
    setSelectedPostcode(handoffSeed.postcodeHint ?? '');
    onConsumeHandoff();

    if (handoffSeed.autoRun) {
      void handleSubmitReport({
        reportText: handoffSeed.reportText,
        channel: handoffSeed.channel,
        postcodeHint: handoffSeed.postcodeHint,
      });
    }
  }, [handoffSeed]);

  const handleConfirmDispatch = async (incidentId: string, unitId: string) => {
    // Optimistic UI update
    setDispatchedIncidentIds((prev) => ({ ...prev, [incidentId]: true }));
    setHistory((prev) =>
      prev.map((item) =>
        item.incidentId === incidentId
          ? { ...item, dispatchedConfirmed: true }
          : item
      )
    );
    setResponderAssets((prev) =>
      prev.map((asset) =>
        asset.id === unitId
          ? { ...asset, status: 'Dispatched', activeIncidentId: incidentId }
          : asset
      )
    );

    try {
      const res = await fetch('/api/incidents', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ incidentId, unitId }),
      });
      if (res.ok) {
        const data = (await res.json()) as { assets?: ResponderAsset[] };
        if (data.assets?.length) {
          setResponderAssets(data.assets);
        }
      }
    } catch {
      // Keep optimistic state if stateless/offline
    }
  };

  const handleResetStatuses = async () => {
    const fresh = ILORIN_RESPONDER_ASSETS.map((a) => ({
      ...a,
      capabilities: [...a.capabilities],
    }));
    setResponderAssets(fresh);
    try {
      const res = await fetch('/api/assets', { method: 'POST' });
      if (res.ok) {
        const data = (await res.json()) as { assets?: ResponderAsset[] };
        if (data.assets?.length) {
          setResponderAssets(data.assets);
        }
      }
    } catch {
      // Keep local reset
    }
  };

  const handleSimulateZone = (record: PostcodeRecord) => {
    onSelectView('console');
    setChannel('postcode');
    setSelectedPostcode(record.postcode);
    setReportText(
      `Emergency alert at ${record.zoneName} (${record.digitalPostcode} / ${record.postcode}), ${record.landmark}.`
    );
    setErrorMessage(null);
  };

  const handleNewIntake = () => {
    onSelectView('console');
    setReportText('');
    setSelectedPostcode('');
    setActiveScenarioId(null);
    setErrorMessage(null);
    window.setTimeout(() => {
      document.getElementById('emergency-report-input')?.focus();
    }, 60);
  };

  const handleQuickDemo = () => {
    const scenarioA = DEMO_SCENARIOS[0];
    onSelectView('console');
    setChannel(scenarioA.channel);
    setReportText(scenarioA.text);
    setSelectedPostcode(scenarioA.postcodeHint ?? '');
    void handleSubmitReport({
      reportText: scenarioA.text,
      channel: scenarioA.channel,
      postcodeHint: scenarioA.postcodeHint,
      scenarioId: scenarioA.id,
    });
  };

  const handleInspectIncident = (entry: IncidentHistoryEntry) => {
    setTriageResult(entry);
    setChannel(entry.channel);
    setReportText(entry.step1_intake.originalText);
    setSelectedPostcode(entry.step3_spatialLock.matchedPostcode);
    onSelectView('console');
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#0F172A] flex flex-col">
      <TopBar
        activeView={activeView}
        onSelectView={onSelectView}
        onNewIntake={handleNewIntake}
        onBackToOverview={onBackToOverview}
        historyCount={history.length}
        engineModeLabel={engineModeLabel}
      />

      <main
        id="main-content"
        className="flex-1 max-w-[1440px] w-full mx-auto px-4 sm:px-6 py-6"
      >
        <motion.div
          key={activeView}
          initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
        >
          {activeView === 'console' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <div className="lg:col-span-5 xl:col-span-4">
                <CitizenIntakePanel
                  channel={channel}
                  onChannelChange={setChannel}
                  reportText={reportText}
                  onReportTextChange={setReportText}
                  selectedPostcode={selectedPostcode}
                  onSelectedPostcodeChange={setSelectedPostcode}
                  isLoading={isLoading}
                  errorMessage={errorMessage}
                  activeScenarioId={activeScenarioId}
                  triageResult={triageResult}
                  onSubmitReport={handleSubmitReport}
                />
              </div>

              <div className="lg:col-span-7 xl:col-span-8">
                <CommandDispatchPanel
                  triageResult={triageResult}
                  isLoading={isLoading}
                  responderAssets={responderAssets}
                  dispatchedIncidentIds={dispatchedIncidentIds}
                  onConfirmDispatch={handleConfirmDispatch}
                  onSimulateZone={handleSimulateZone}
                  onQuickDemo={handleQuickDemo}
                />
              </div>
            </div>
          )}

          {activeView === 'postcodes' && (
            <PostcodeDirectoryView onSimulatePostcode={handleSimulateZone} />
          )}

          {activeView === 'assets' && (
            <ResponderAssetsView
              responderAssets={responderAssets}
              onResetStatuses={handleResetStatuses}
            />
          )}

          {activeView === 'history' && (
            <IncidentHistoryView
              history={history}
              onInspectIncident={handleInspectIncident}
              onRunFirstDemo={handleQuickDemo}
            />
          )}
        </motion.div>
      </main>
    </div>
  );
};
