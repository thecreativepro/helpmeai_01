import React, { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowUpRight,
  Check,
  Copy,
  Crosshair,
  ExternalLink,
  MapPin,
  MessageSquare,
  Mic,
  Play,
  Radio,
  RotateCcw,
  Send,
  ShieldAlert,
  Square,
  Truck,
} from 'lucide-react';
import {
  SIMULATOR_SCENARIOS,
  type SimulatorScenario,
} from '../data/helpmeLandingData.ts';

interface InteractiveMiniSimulatorProps {
  activeScenarioId: SimulatorScenario['id'];
  replayTrigger: number;
  onSelectScenario: (id: SimulatorScenario['id']) => void;
  onReplay: () => void;
  onOpenInConsole: (scenario: SimulatorScenario) => void;
}

function buildLocalFallbackScenario(inputText: string): SimulatorScenario {
  const lower = inputText.toLowerCase();

  const isFire =
    lower.includes('fire') ||
    lower.includes('smoke') ||
    lower.includes('burn') ||
    lower.includes('ina') ||
    lower.includes('sabo');

  const isRta =
    lower.includes('car') ||
    lower.includes('crash') ||
    lower.includes('collision') ||
    lower.includes('trapped') ||
    lower.includes('flyover') ||
    lower.includes('post office') ||
    lower.includes('challenge') ||
    lower.includes('accident');

  const isMaternal =
    lower.includes('pregnant') ||
    lower.includes('bleed') ||
    lower.includes('okada') ||
    lower.includes('labor') ||
    lower.includes('baby') ||
    lower.includes('tanke') ||
    lower.includes('tipper');

  let postcode = 'KW 07 A09 DB 09';
  let nipostSixDigit = '240103';
  let lga = 'Ilorin South LGA';
  let coordinates = '8.4796° N, 4.6112° E';
  let polygonLandmark = 'Tanke Tipper Garage · University Rd Axis';
  let accessNote =
    'Avoid inner market stall lane; stage responder unit on outer University Road shoulder.';

  if (lower.includes('sabo') || lower.includes('maraba')) {
    postcode = 'KW 06 B14 EC 04';
    nipostSixDigit = '240223';
    lga = 'Ilorin East LGA';
    coordinates = '8.4974° N, 4.5685° E';
    polygonLandmark = 'Sabo Line Market · Residential Compound Sector';
    accessNote =
      'Narrow residential alley; stage heavy unit on Maraba–Sabo arterial and extend line.';
  } else if (lower.includes('post office') || lower.includes('challenge')) {
    postcode = 'KW 08 C03 WA 12';
    nipostSixDigit = '240001';
    lga = 'Ilorin West LGA';
    coordinates = '8.4932° N, 4.5498° E';
    polygonLandmark = 'Post Office Flyover · Challenge Southbound Ramp';
    accessNote =
      'Elevated concrete span; approach via Ahmadu Bello Way contra-flow lane.';
  } else if (lower.includes('gra') || lower.includes('ahmadu')) {
    postcode = 'KW 07 G04 SC 11';
    nipostSixDigit = '240212';
    lga = 'Ilorin South LGA';
    coordinates = '8.4820° N, 4.5768° E';
    polygonLandmark = 'G.R.A. · Ahmadu Bello Avenue';
    accessNote =
      'Wide paved avenues with low traffic friction; direct ambulance turnaround.';
  } else if (lower.includes('adewole')) {
    postcode = 'KW 08 D11 WB 06';
    nipostSixDigit = '240243';
    lga = 'Ilorin West LGA';
    coordinates = '8.4738° N, 4.5245° E';
    polygonLandmark = 'Adewole Housing Estate';
    accessNote = 'Paved residential estate roads; enter via Adewole Gate axis.';
  }

  const severity: SimulatorScenario['severity'] =
    isFire || isMaternal ? 'CRITICAL' : 'URGENT';
  const incidentType = isFire
    ? 'Structural Fire & Smoke Hazard'
    : isMaternal
      ? 'Maternal Trauma & Hemorrhage'
      : isRta
        ? 'Multi-Vehicle RTA & Extrication'
        : 'Acute Medical / Trauma Response';
  const matchedUnit = isFire
    ? 'Kwara State Fire Service HQ (Pumper 02)'
    : isRta
      ? 'General Hospital Ilorin ALS + Rescue Unit'
      : 'UITH Trauma & Rapid Response Team';

  return {
    id: 'tanke-maternal',
    tabTitle: 'Custom Intake Simulation',
    channelLabel: 'Live Simulator Input',
    languageTag: 'English / Local Context → Dispatch',
    rawInput: `“${inputText.trim()}”`,
    translatedSummary: `Triaged caller report near ${polygonLandmark}: ${inputText.trim()}`,
    severity,
    incidentType,
    postcode,
    nipostSixDigit,
    resolutionSource: `NIPOST District ${nipostSixDigit}`,
    lga,
    coordinates,
    polygonLandmark,
    accessNote,
    matchedUnit,
    etaMinutes: isFire ? 6 : isRta ? 7 : 8,
    distanceKm: isFire ? 2.1 : isRta ? 2.4 : 3.2,
    responderSms: `HELPME-CAD [${severity}] ${incidentType.toUpperCase()} | DIGITAL: ${postcode} | NIPOST: ${nipostSixDigit} (${coordinates}) | ${polygonLandmark}, ${lga}. ACCESS: ${accessNote} Unit: ${matchedUnit}.`,
    callerFirstAid: isFire
      ? 'Fire Service is en route. Move everyone outside immediately, stay low below smoke, and do not re-enter.'
      : isMaternal
        ? 'Ambulance is en route. Keep the patient lying gently on her left side, keep her warm, and apply clean light pressure to external bleeding.'
        : 'Emergency unit is en route. Keep the area clear and avoid moving injured persons unnecessarily.',
  };
}

interface SpeechRecognitionAlternativeLike {
  transcript: string;
}

interface SpeechRecognitionResultLike {
  0: SpeechRecognitionAlternativeLike;
}

interface SpeechRecognitionEventLike {
  results: ArrayLike<SpeechRecognitionResultLike>;
}

interface SpeechRecognitionLike {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: (() => void) | null;
  start: () => void;
  stop: () => void;
}

export const InteractiveMiniSimulator: React.FC<
  InteractiveMiniSimulatorProps
> = ({
  activeScenarioId,
  replayTrigger,
  onSelectScenario,
  onReplay,
  onOpenInConsole,
}) => {
  const [revealedStage, setRevealedStage] = useState<number>(4);
  const [copiedSms, setCopiedSms] = useState(false);
  const [customInput, setCustomInput] = useState('');
  const [customScenario, setCustomScenario] =
    useState<SimulatorScenario | null>(null);
  const [isListening, setIsListening] = useState(false);
  const [isResolvingLive, setIsResolvingLive] = useState(false);
  const [voiceNoteStatus, setVoiceNoteStatus] = useState<string | null>(null);

  const timersRef = useRef<number[]>([]);
  const speechRef = useRef<SpeechRecognitionLike | null>(null);

  const presetScenario =
    SIMULATOR_SCENARIOS.find((s) => s.id === activeScenarioId) ??
    SIMULATOR_SCENARIOS[0];
  const scenario = customScenario ?? presetScenario;

  const clearTimers = () => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  };

  const runStageAnimation = () => {
    clearTimers();
    setRevealedStage(1);
    setCopiedSms(false);

    const t2 = window.setTimeout(() => setRevealedStage(2), 450);
    const t3 = window.setTimeout(() => setRevealedStage(3), 900);
    const t4 = window.setTimeout(() => setRevealedStage(4), 1350);
    timersRef.current = [t2, t3, t4];
  };

  useEffect(() => {
    if (replayTrigger > 0) {
      runStageAnimation();
    }
    return () => {
      clearTimers();
    };
  }, [activeScenarioId, replayTrigger]);

  useEffect(() => {
    return () => {
      try {
        speechRef.current?.stop();
      } catch {
        // Ignore cleanup stop errors
      }
    };
  }, []);

  const resolveRealtimePostcode = async (payload: {
    reportText?: string;
    latitude?: number;
    longitude?: number;
    channelLabel?: string;
  }) => {
    setIsResolvingLive(true);
    setVoiceNoteStatus(null);
    clearTimers();
    setRevealedStage(2);

    try {
      const response = await fetch('/api/resolve-postcode', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data?.error || 'Live postcode lookup failed');
      }

      const liveScenario: SimulatorScenario = {
        id: 'tanke-maternal',
        tabTitle: 'Live Resolved Dispatch',
        channelLabel: data.channelLabel || 'Live Intake',
        languageTag: data.languageTag || 'Verified Dispatch',
        rawInput: data.rawInput,
        translatedSummary: data.translatedSummary,
        severity: data.severity || 'URGENT',
        incidentType: data.incidentType || 'Emergency Response',
        postcode: data.postcode,
        nipostSixDigit: data.nipostSixDigit,
        resolutionSource: data.resolutionSource || 'Live Nominatim + AI',
        lga: data.lga,
        coordinates: data.coordinates,
        polygonLandmark: data.polygonLandmark,
        accessNote: data.accessNote,
        matchedUnit: data.matchedUnit,
        etaMinutes: data.etaMinutes ?? 8,
        distanceKm: data.distanceKm ?? 3.1,
        responderSms: data.responderSms,
        callerFirstAid: data.callerFirstAid,
      };

      setCustomScenario(liveScenario);
      setRevealedStage(4);
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : 'Unable to reach live resolver';
      if (payload.reportText) {
        setCustomScenario(buildLocalFallbackScenario(payload.reportText));
        setVoiceNoteStatus(
          `Using offline Kwara spatial table (${msg}).`
        );
      } else {
        setVoiceNoteStatus(msg);
      }
      setRevealedStage(4);
    } finally {
      setIsResolvingLive(false);
    }
  };

  const handleSelectPreset = (id: SimulatorScenario['id']) => {
    setCustomScenario(null);
    setVoiceNoteStatus(null);
    onSelectScenario(id);
  };

  const handleRunCustom = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = customInput.trim();
    if (!trimmed || isResolvingLive) return;
    void resolveRealtimePostcode({
      reportText: trimmed,
      channelLabel: 'Live Text Lookup',
    });
  };

  const handleUseLiveGps = () => {
    if (isResolvingLive) return;
    setVoiceNoteStatus(null);

    if (!navigator.geolocation) {
      setVoiceNoteStatus(
        'Device GPS is unavailable in this browser. Type any Kwara street or landmark instead.'
      );
      return;
    }

    setIsResolvingLive(true);
    setRevealedStage(2);

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        void resolveRealtimePostcode({
          latitude: pos.coords.latitude,
          longitude: pos.coords.longitude,
          reportText: customInput.trim() || undefined,
          channelLabel: 'Live Device GPS',
        });
      },
      () => {
        setIsResolvingLive(false);
        setRevealedStage(4);
        setVoiceNoteStatus(
          'Location permission was denied or blocked in preview. Type any street, estate, or landmark (e.g. "Adewole Estate, Ilorin") for real-time lookup.'
        );
      },
      { enableHighAccuracy: true, timeout: 8000 }
    );
  };

  const toggleVoiceCapture = () => {
    setVoiceNoteStatus(null);
    if (isListening) {
      try {
        speechRef.current?.stop();
      } catch {
        // Ignore
      }
      setIsListening(false);
      if (customInput.trim()) {
        void resolveRealtimePostcode({
          reportText: customInput.trim(),
          channelLabel: 'Live Voice Note',
        });
      }
      return;
    }

    const win = window as unknown as {
      SpeechRecognition?: new () => SpeechRecognitionLike;
      webkitSpeechRecognition?: new () => SpeechRecognitionLike;
    };
    const SpeechCtor = win.SpeechRecognition || win.webkitSpeechRecognition;

    if (!SpeechCtor) {
      setVoiceNoteStatus(
        'Live microphone speech-to-text requires Chrome/Edge. Type any Kwara report below or use Live GPS.'
      );
      return;
    }

    try {
      const recognition = new SpeechCtor();
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.lang = 'en-NG';
      recognition.onresult = (event) => {
        let transcript = '';
        for (let i = 0; i < event.results.length; i++) {
          transcript += event.results[i][0].transcript + ' ';
        }
        setCustomInput(transcript.trim());
      };
      recognition.onerror = () => {
        setIsListening(false);
        setVoiceNoteStatus(
          'Microphone permission is blocked or unavailable. Type any Kwara report below.'
        );
      };
      recognition.start();
      speechRef.current = recognition;
      setIsListening(true);
    } catch {
      setIsListening(false);
      setVoiceNoteStatus(
        'Could not start the microphone. Type any Kwara report below.'
      );
    }
  };

  const handleCopySms = async () => {
    const text = scenario.responderSms;
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
      } else {
        throw new Error('Clipboard API unavailable');
      }
      setCopiedSms(true);
      window.setTimeout(() => setCopiedSms(false), 2000);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = text;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      try {
        document.execCommand('copy');
        setCopiedSms(true);
        window.setTimeout(() => setCopiedSms(false), 2000);
      } finally {
        document.body.removeChild(textarea);
      }
    }
  };

  const isCritical = scenario.severity === 'CRITICAL';
  const isAnimating = revealedStage < 4 || isResolvingLive;

  return (
    <section
      id="live-demo"
      className="scroll-mt-16 bg-[#F8FAFC] border-b border-slate-200"
    >
      <div className="max-w-7xl mx-auto px-6 py-16 lg:py-24">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div className="max-w-2xl">
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#0F172A]">
              Watch a Kwara emergency resolve in real time.
            </h2>
            <p className="mt-2.5 text-sm sm:text-base text-slate-600 leading-relaxed">
              Click any preset Ilorin scenario, type any Nigerian street or
              landmark, or tap <strong>Use Live GPS</strong> to resolve live
              coordinates, NIPOST district codes, and digital building grid
              postcodes.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => onOpenInConsole(scenario)}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#1E3A8A] rounded-lg hover:bg-[#172E6E] active:scale-[0.98] transition-surface whitespace-nowrap shrink-0"
            >
              Hand Off to Command Console
              <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => {
                if (customScenario && customInput.trim()) {
                  void resolveRealtimePostcode({ reportText: customInput.trim() });
                } else {
                  onReplay();
                }
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-[#0F172A] bg-white border border-slate-300 rounded-lg hover:bg-slate-50 active:scale-[0.98] transition-surface whitespace-nowrap shrink-0"
            >
              <RotateCcw
                className={`w-3.5 h-3.5 ${isAnimating ? 'animate-spin' : ''}`}
                aria-hidden="true"
              />
              {isAnimating ? 'Resolving Live...' : 'Replay Pipeline'}
            </button>
          </div>
        </div>

        {/* 3 Scenario Selector Tabs */}
        <div
          role="tablist"
          aria-label="Kwara Emergency Scenarios"
          className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-3"
        >
          {SIMULATOR_SCENARIOS.map((item) => {
            const isSelected = !customScenario && item.id === scenario.id;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => handleSelectPreset(item.id)}
                className={`text-left p-4 rounded-xl border transition-colors ${
                  isSelected
                    ? 'bg-white border-[#0F172A] shadow-xs'
                    : 'bg-white/75 border-slate-200 hover:bg-white hover:border-slate-300'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-bold text-[#0F172A]">
                    {item.tabTitle}
                  </span>
                  <span
                    className={`font-mono text-[11px] font-semibold ${
                      item.severity === 'CRITICAL'
                        ? 'text-[#DC2626]'
                        : 'text-[#D97706]'
                    }`}
                  >
                    {item.severity}
                  </span>
                </div>
                <div className="mt-1.5 flex items-center justify-between gap-2 text-xs">
                  <span className="font-mono text-slate-500">
                    {item.postcode} · {item.nipostSixDigit}
                  </span>
                  <span className="inline-flex items-center gap-1 font-semibold text-[#1E3A8A] shrink-0">
                    <Play className="w-3 h-3 fill-current" aria-hidden="true" />
                    Run
                  </span>
                </div>
              </button>
            );
          })}
        </div>

        {/* Live GPS + Real-Time Address / Voice Input Bar */}
        <form
          onSubmit={handleRunCustom}
          className="mt-4 bg-white border border-slate-200 rounded-xl p-3 flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5"
        >
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleUseLiveGps}
              disabled={isResolvingLive}
              className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 text-xs font-semibold rounded-lg border border-emerald-300 bg-emerald-50 text-[#059669] hover:bg-emerald-100 transition-colors whitespace-nowrap shrink-0 disabled:opacity-50"
            >
              <Crosshair className="w-3.5 h-3.5" aria-hidden="true" />
              Use Live GPS
            </button>

            <button
              type="button"
              onClick={toggleVoiceCapture}
              className={`inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap shrink-0 ${
                isListening
                  ? 'bg-[#DC2626] text-white border-[#DC2626]'
                  : 'bg-slate-50 text-[#0F172A] border-slate-200 hover:bg-slate-100'
              }`}
            >
              {isListening ? (
                <>
                  <Square
                    className="w-3.5 h-3.5 fill-current"
                    aria-hidden="true"
                  />
                  Stop & Run
                </>
              ) : (
                <>
                  <Mic
                    className="w-3.5 h-3.5 text-[#1E3A8A]"
                    aria-hidden="true"
                  />
                  Speak Note
                </>
              )}
            </button>
          </div>

          <input
            type="text"
            value={customInput}
            onChange={(e) => setCustomInput(e.target.value)}
            placeholder="Type any real street or landmark (e.g. 'Fire at Adewole Estate, Ilorin' or 'Accident at Fate Road')..."
            aria-label="Real-time Nigerian address or emergency report"
            className="flex-1 px-3 py-2 text-sm text-[#0F172A] bg-transparent placeholder:text-slate-400 focus:outline-none"
          />

          <button
            type="submit"
            disabled={!customInput.trim() || isResolvingLive}
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 text-xs font-semibold text-white bg-[#1E3A8A] rounded-lg hover:bg-blue-900 transition-colors disabled:opacity-40 disabled:cursor-not-allowed whitespace-nowrap shrink-0"
          >
            <Send className="w-3.5 h-3.5" aria-hidden="true" />
            {isResolvingLive ? 'Resolving...' : 'Resolve Postcode'}
          </button>
        </form>

        {voiceNoteStatus && (
          <p className="mt-2 text-xs text-amber-700 px-1">{voiceNoteStatus}</p>
        )}

        {/* Animated 4-Stage Pipeline Workspace */}
        <div className="mt-5 bg-white border border-slate-200 rounded-xl p-6 lg:p-8 flex flex-col gap-6">
          {/* Progress Rail */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 pb-5 border-b border-slate-200">
            {[
              { step: 1, label: '01. Transcription' },
              { step: 2, label: '02. Severity Badge' },
              { step: 3, label: '03. Postcode Lock' },
              { step: 4, label: '04. Responder SMS' },
            ].map((stage) => {
              const active = revealedStage >= stage.step;
              const current =
                (revealedStage === stage.step && isAnimating) ||
                (isResolvingLive && stage.step === 3);
              return (
                <div
                  key={stage.step}
                  className={`px-3 py-2 rounded-lg border text-xs font-semibold transition-surface flex items-center justify-between ${
                    active
                      ? 'bg-[#0F172A] text-white border-[#0F172A]'
                      : 'bg-slate-50 text-slate-400 border-slate-200'
                  }`}
                >
                  <span>{stage.label}</span>
                  <span className="font-mono text-[11px]">
                    {current ? 'Resolving' : active ? 'Done' : 'Queued'}
                  </span>
                </div>
              );
            })}
          </div>

          {/* Stages 1, 2, 3 Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
            {/* Stage 1: Transcription & Translation */}
            <div
              className={`p-5 rounded-xl border border-slate-200 bg-[#F8FAFC] transition-stage ${
                revealedStage >= 1
                  ? 'opacity-100 translate-y-0'
                  : 'opacity-30 translate-y-1'
              }`}
            >
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="inline-flex items-center gap-1.5 font-bold text-[#0F172A]">
                  <Mic className="w-3.5 h-3.5 text-[#1E3A8A]" aria-hidden="true" />
                  1. Caller Intake
                </span>
                <span className="font-mono text-[11px] text-slate-500">
                  {scenario.channelLabel}
                </span>
              </div>
              <p className="mt-3 text-sm font-medium text-[#0F172A] leading-relaxed">
                {scenario.rawInput}
              </p>
              <div className="mt-3 pt-3 border-t border-slate-200">
                <p className="text-[11px] font-mono text-[#1E3A8A]">
                  {scenario.languageTag}
                </p>
                <p className="mt-1 text-xs text-slate-600 leading-relaxed">
                  {scenario.translatedSummary}
                </p>
              </div>
            </div>

            {/* Stage 2: Severity Classification */}
            <div
              className={`p-5 rounded-xl border border-slate-200 bg-[#F8FAFC] transition-stage ${
                revealedStage >= 2
                  ? 'opacity-100 translate-y-0'
                  : 'opacity-25 translate-y-1'
              }`}
            >
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="font-bold text-[#0F172A]">
                  2. Autonomous Triage
                </span>
                {revealedStage >= 2 && (
                  <span
                    className={`inline-flex items-center gap-1 px-2 py-0.5 text-[11px] font-bold rounded border ${
                      isCritical
                        ? 'bg-red-50 text-[#DC2626] border-red-200'
                        : 'bg-amber-50 text-[#D97706] border-amber-200'
                    }`}
                  >
                    {isCritical ? (
                      <ShieldAlert className="w-3 h-3" aria-hidden="true" />
                    ) : (
                      <AlertTriangle className="w-3 h-3" aria-hidden="true" />
                    )}
                    {scenario.severity}
                  </span>
                )}
              </div>

              <p className="mt-3 text-base font-bold text-[#0F172A]">
                {scenario.incidentType}
              </p>
              <div className="mt-4 pt-3 border-t border-slate-200 flex items-center justify-between gap-2 text-xs">
                <span className="text-slate-500">Assigned Unit</span>
                <span className="font-semibold text-[#0F172A] text-right">
                  {scenario.matchedUnit}
                </span>
              </div>
              <div className="mt-2 flex items-center justify-between gap-2 text-xs">
                <span className="text-slate-500">Response Distance & ETA</span>
                <span className="font-mono font-semibold text-[#059669] tabular-nums">
                  {scenario.distanceKm} km · {scenario.etaMinutes} min
                </span>
              </div>
            </div>

            {/* Stage 3: Real-Time Resolved Postcode */}
            <div
              className={`p-5 rounded-xl border border-slate-200 bg-[#F8FAFC] transition-stage ${
                revealedStage >= 3 || isResolvingLive
                  ? 'opacity-100 translate-y-0'
                  : 'opacity-25 translate-y-1'
              }`}
            >
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="inline-flex items-center gap-1.5 font-bold text-[#0F172A]">
                  <MapPin
                    className="w-3.5 h-3.5 text-[#059669]"
                    aria-hidden="true"
                  />
                  3. Resolved Postcode
                </span>
                <span className="font-mono text-[11px] text-[#059669] font-semibold">
                  {isResolvingLive
                    ? 'Resolving Live...'
                    : scenario.resolutionSource ?? 'Live Lock'}
                </span>
              </div>

              <p className="mt-3 font-mono text-2xl font-bold text-[#059669] tracking-tight tabular-nums">
                {isResolvingLive ? 'Resolving...' : scenario.postcode}
              </p>
              <p className="mt-1 font-mono text-xs text-slate-600 tabular-nums">
                NIPOST: {scenario.nipostSixDigit ?? '240103'} ·{' '}
                {scenario.coordinates} · {scenario.lga}
              </p>

              <div className="mt-3 pt-3 border-t border-slate-200">
                <p className="text-xs font-semibold text-[#0F172A]">
                  {scenario.polygonLandmark}
                </p>
                <p className="mt-1 text-xs text-slate-600 leading-relaxed">
                  {scenario.accessNote}
                </p>
                <a
                  href="https://postcode.gov.ng"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-2 inline-flex items-center gap-1 text-[11px] font-semibold text-[#1E3A8A] hover:underline"
                >
                  Verify parcel on postcode.gov.ng
                  <ExternalLink className="w-3 h-3" aria-hidden="true" />
                </a>
              </div>
            </div>
          </div>

          {/* Stage 4: Mock Responder SMS Card + Two-Way Citizen Guidance */}
          <div
            className={`grid grid-cols-1 lg:grid-cols-12 gap-5 transition-stage ${
              revealedStage >= 4 && !isResolvingLive
                ? 'opacity-100 translate-y-0'
                : 'opacity-25 translate-y-1'
            }`}
          >
            {/* Responder SMS Dispatch */}
            <div className="lg:col-span-7 rounded-xl bg-[#0F172A] text-white p-5 flex flex-col justify-between gap-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-xs font-semibold text-slate-200">
                  <Radio className="w-4 h-4 text-[#DC2626]" aria-hidden="true" />
                  <span>4. Mock Responder SMS Dispatch</span>
                </div>
                <span className="inline-flex items-center gap-1.5 font-mono text-xs text-emerald-400 tabular-nums">
                  <Truck className="w-3.5 h-3.5" aria-hidden="true" />
                  ETA {scenario.etaMinutes} min
                </span>
              </div>

              <pre className="font-mono text-xs text-slate-100 leading-relaxed whitespace-pre-wrap bg-slate-900/80 border border-slate-700/70 rounded-lg p-4">
                {scenario.responderSms}
              </pre>

              <div className="flex items-center justify-between gap-3">
                <span className="text-[11px] text-slate-400">
                  Delivered via SMS + WhatsApp Responder Gateway
                </span>
                <button
                  type="button"
                  onClick={handleCopySms}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-slate-800 border border-slate-700 rounded-md hover:bg-slate-700 transition-colors whitespace-nowrap shrink-0"
                >
                  {copiedSms ? (
                    <>
                      <Check
                        className="w-3.5 h-3.5 text-emerald-400"
                        aria-hidden="true"
                      />
                      Copied
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                      Copy SMS
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Two-Way Caller First-Aid Reply */}
            <div className="lg:col-span-5 rounded-xl border border-slate-200 bg-[#F8FAFC] p-5 flex flex-col justify-between gap-3">
              <div>
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="inline-flex items-center gap-1.5 font-bold text-[#0F172A]">
                    <MessageSquare
                      className="w-3.5 h-3.5 text-[#059669]"
                      aria-hidden="true"
                    />
                    Two-Way Caller First-Aid Guidance
                  </span>
                  <span className="font-mono text-[11px] text-slate-500">
                    Auto-Reply
                  </span>
                </div>
                <p className="mt-3 text-sm text-[#0F172A] leading-relaxed bg-white border border-slate-200 rounded-lg p-4">
                  “{scenario.callerFirstAid}”
                </p>
              </div>
              <p className="text-[11px] text-slate-500">
                Sent immediately to the caller’s phone while units navigate to{' '}
                <span className="font-mono text-slate-700">
                  {scenario.postcode}
                </span>
                .
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
