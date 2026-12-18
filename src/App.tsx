/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { HeroSection } from './components/HeroSection.tsx';
import { InteractiveMiniSimulator } from './components/InteractiveMiniSimulator.tsx';
import { LandingHeader } from './components/LandingHeader.tsx';
import { PilotAndFooterSection } from './components/PilotAndFooterSection.tsx';
import { ProblemAndPipelineSections } from './components/ProblemAndPipelineSections.tsx';
import type { SimulatorScenario } from './data/helpmeLandingData.ts';

export default function App() {
  const [activeScenarioId, setActiveScenarioId] =
    useState<SimulatorScenario['id']>('tanke-maternal');
  const [replayTrigger, setReplayTrigger] = useState(0);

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

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#0F172A] flex flex-col">
      <LandingHeader onTrySimulator={() => scrollToSimulator()} />

      <main className="flex-1">
        <HeroSection
          onLaunchSimulator={() => scrollToSimulator('tanke-maternal')}
        />

        <ProblemAndPipelineSections />

        <InteractiveMiniSimulator
          activeScenarioId={activeScenarioId}
          replayTrigger={replayTrigger}
          onSelectScenario={(id) => {
            setActiveScenarioId(id);
            setReplayTrigger((n) => n + 1);
          }}
          onReplay={() => setReplayTrigger((n) => n + 1)}
        />

        <PilotAndFooterSection
          onExploreSimulator={() => scrollToSimulator()}
        />
      </main>
    </div>
  );
}
