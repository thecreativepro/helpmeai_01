/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useState } from 'react';
import { APIProvider } from '@vis.gl/react-google-maps';
import { HeroSection } from './components/HeroSection.tsx';
import { InteractiveMiniSimulator } from './components/InteractiveMiniSimulator.tsx';
import { LandingHeader } from './components/LandingHeader.tsx';
import { PilotAndFooterSection } from './components/PilotAndFooterSection.tsx';
import { ProblemAndPipelineSections } from './components/ProblemAndPipelineSections.tsx';
import type { SimulatorScenario } from './data/helpmeLandingData.ts';

const GOOGLE_MAPS_API_KEY =
  (import.meta.env.VITE_GOOGLE_MAPS_API_KEY as string | undefined) || '';

export default function App() {
  const [activeScenarioId, setActiveScenarioId] =
    useState<SimulatorScenario['id']>('tanke-maternal');
  const [replayTrigger, setReplayTrigger] = useState(0);
  const [quotaExceeded, setQuotaExceeded] = useState(false);

  useEffect(() => {
    const handler = () => setQuotaExceeded(true);
    window.addEventListener('gmp-quota-exceeded', handler);
    return () => window.removeEventListener('gmp-quota-exceeded', handler);
  }, []);

  const scrollToSimulator = (scenarioId?: SimulatorScenario['id']) => {
    if (scenarioId) {
      setActiveScenarioId(scenarioId);
    }
    setReplayTrigger((n) => n + 1);
    const el = document.getElementById('live-demo');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const simulatorNode = (
    <InteractiveMiniSimulator
      activeScenarioId={activeScenarioId}
      replayTrigger={replayTrigger}
      hasMapsKey={Boolean(GOOGLE_MAPS_API_KEY)}
      onSelectScenario={(id) => {
        setActiveScenarioId(id);
        setReplayTrigger((n) => n + 1);
      }}
      onReplay={() => setReplayTrigger((n) => n + 1)}
    />
  );

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#EFF6FF] via-[#F8FAFC] to-[#ECFDF5] text-[#0F172A] flex flex-col">
      {quotaExceeded && (
        <div className="bg-amber-50 border-b border-amber-200 text-amber-900 px-4 py-2.5 text-xs md:text-sm text-center sticky top-0 z-50 shadow-sm">
          <span>
            Google Maps Platform quota reached. If you are the app owner, visit{' '}
            <a
              href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors"
              target="_blank"
              rel="noopener noreferrer"
              className="underline font-semibold text-amber-950 hover:text-amber-800"
            >
              maps developer site
            </a>{' '}
            for instructions to update your account.
          </span>
        </div>
      )}

      <LandingHeader onTrySimulator={() => scrollToSimulator()} />

      <main className="flex-1">
        <HeroSection
          onLaunchSimulator={() => scrollToSimulator('tanke-maternal')}
        />

        <ProblemAndPipelineSections />

        {GOOGLE_MAPS_API_KEY ? (
          <APIProvider
            apiKey={GOOGLE_MAPS_API_KEY}
            region="NG"
            language="en"
            libraries={['places', 'marker', 'routes']}
          >
            {simulatorNode}
          </APIProvider>
        ) : (
          simulatorNode
        )}

        <PilotAndFooterSection
          onExploreSimulator={() => scrollToSimulator()}
        />
      </main>
    </div>
  );
}
