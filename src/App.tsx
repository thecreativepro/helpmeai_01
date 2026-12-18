/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useState } from 'react';
import { ArrowLeft, MapPin, Radio } from 'lucide-react';
import {
  CommandConsoleShell,
  type ConsoleHandoffSeed,
} from './components/CommandConsoleShell.tsx';
import { HeroSection } from './components/HeroSection.tsx';
import { InteractiveMiniSimulator } from './components/InteractiveMiniSimulator.tsx';
import { LandingHeader } from './components/LandingHeader.tsx';
import { PilotAndFooterSection } from './components/PilotAndFooterSection.tsx';
import { ProblemAndPipelineSections } from './components/ProblemAndPipelineSections.tsx';
import type { ActiveView } from './components/TopBar.tsx';
import type { SimulatorScenario } from './data/helpmeLandingData.ts';

type AppRoute =
  | { kind: 'landing' }
  | { kind: 'console'; view: ActiveView }
  | { kind: 'not-found'; path: string };

function parseLocation(pathname: string): AppRoute {
  const clean = pathname.replace(/\/+$/, '') || '/';
  if (clean === '/' || clean === '/index.html') {
    return { kind: 'landing' };
  }
  if (clean === '/console' || clean === '/dispatch') {
    return { kind: 'console', view: 'console' };
  }
  if (clean === '/console/postcodes' || clean === '/postcodes') {
    return { kind: 'console', view: 'postcodes' };
  }
  if (clean === '/console/assets' || clean === '/assets') {
    return { kind: 'console', view: 'assets' };
  }
  if (clean === '/console/history' || clean === '/history') {
    return { kind: 'console', view: 'history' };
  }
  return { kind: 'not-found', path: clean };
}

function routeToPath(route: AppRoute): string {
  if (route.kind === 'landing') return '/';
  if (route.kind === 'console') {
    return route.view === 'console' ? '/console' : `/console/${route.view}`;
  }
  return route.path;
}

export default function App() {
  const [route, setRoute] = useState<AppRoute>(() =>
    parseLocation(window.location.pathname)
  );
  const [activeScenarioId, setActiveScenarioId] =
    useState<SimulatorScenario['id']>('tanke-maternal');
  const [replayTrigger, setReplayTrigger] = useState(0);
  const [handoffSeed, setHandoffSeed] = useState<ConsoleHandoffSeed | null>(
    null
  );

  useEffect(() => {
    const onPopState = () => {
      setRoute(parseLocation(window.location.pathname));
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const navigateTo = (next: AppRoute) => {
    const targetPath = routeToPath(next);
    if (window.location.pathname !== targetPath) {
      window.history.pushState({}, '', targetPath);
    }
    setRoute(next);
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const scrollToSimulator = (scenarioId?: SimulatorScenario['id']) => {
    if (route.kind !== 'landing') {
      navigateTo({ kind: 'landing' });
    }
    if (scenarioId) {
      setActiveScenarioId(scenarioId);
    }
    setReplayTrigger((n) => n + 1);
    window.setTimeout(() => {
      const el = document.getElementById('live-demo');
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }, 30);
  };

  const openCommandConsole = (
    view: ActiveView = 'console',
    seed?: ConsoleHandoffSeed
  ) => {
    if (seed) {
      setHandoffSeed(seed);
    }
    navigateTo({ kind: 'console', view });
  };

  if (route.kind === 'console') {
    return (
      <>
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:px-4 focus:py-2 focus:rounded-lg focus:bg-[#0F172A] focus:text-white focus:text-xs focus:font-semibold"
        >
          Skip to main content
        </a>
        <CommandConsoleShell
          activeView={route.view}
          onSelectView={(view) => navigateTo({ kind: 'console', view })}
          onBackToOverview={() => navigateTo({ kind: 'landing' })}
          handoffSeed={handoffSeed}
          onConsumeHandoff={() => setHandoffSeed(null)}
        />
      </>
    );
  }

  if (route.kind === 'not-found') {
    return (
      <div className="min-h-screen bg-[#F8FAFC] text-[#0F172A] flex flex-col items-center justify-center px-6 text-center">
        <div className="max-w-md bg-white border border-slate-200 rounded-xl p-8 flex flex-col items-center gap-4">
          <span className="w-11 h-11 rounded-xl bg-[#0F172A] text-white flex items-center justify-center">
            <MapPin className="w-5 h-5 text-[#DC2626]" aria-hidden="true" />
          </span>
          <p className="font-mono text-xs font-semibold text-slate-500">
            404 · Route Not Found
          </p>
          <h1 className="text-2xl font-bold tracking-tight text-[#0F172A]">
            No dispatch sector at this address.
          </h1>
          <p className="text-sm text-slate-600 leading-relaxed">
            The path <span className="font-mono text-slate-800">{route.path}</span>{' '}
            is not part of the HELPME AI grid. Return to the overview or launch
            the live Ilorin Command Console.
          </p>
          <div className="mt-2 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => navigateTo({ kind: 'landing' })}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-semibold text-[#0F172A] bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition-surface"
            >
              <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
              Return to Overview
            </button>
            <button
              type="button"
              onClick={() => openCommandConsole('console')}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-semibold text-white bg-[#1E3A8A] rounded-lg hover:bg-[#172E6E] transition-surface"
            >
              <Radio className="w-3.5 h-3.5" aria-hidden="true" />
              Open Command Console
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#0F172A] flex flex-col">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:px-4 focus:py-2 focus:rounded-lg focus:bg-[#0F172A] focus:text-white focus:text-xs focus:font-semibold"
      >
        Skip to main content
      </a>

      <LandingHeader
        onTrySimulator={() => scrollToSimulator()}
        onOpenConsole={() => openCommandConsole('console')}
      />

      <main id="main-content" className="flex-1">
        <HeroSection
          onLaunchSimulator={() => scrollToSimulator('tanke-maternal')}
          onOpenConsole={() => openCommandConsole('console')}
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
          onOpenInConsole={(scenario) =>
            openCommandConsole('console', {
              reportText: scenario.rawInput.replace(/^[“"]|[”"]$/g, ''),
              channel: scenario.channelLabel.toLowerCase().includes('voice')
                ? 'voice'
                : 'whatsapp',
              postcodeHint: scenario.postcode,
              autoRun: true,
            })
          }
        />

        <PilotAndFooterSection
          onExploreSimulator={() => scrollToSimulator()}
          onOpenConsole={() => openCommandConsole('console')}
        />
      </main>
    </div>
  );
}
