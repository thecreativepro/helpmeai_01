import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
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
import { useMapsLibrary } from '@vis.gl/react-google-maps';
import {
  SIMULATOR_SCENARIOS,
  type SimulatorScenario,
} from '../data/helpmeLandingData.ts';
import { useAutocompleteSuggestions } from '../hooks/useAutocompleteSuggestions.ts';
import { GoogleDispatchMap } from './GoogleDispatchMap.tsx';

interface InteractiveMiniSimulatorProps {
  activeScenarioId: SimulatorScenario['id'];
  replayTrigger: number;
  hasMapsKey: boolean;
  onSelectScenario: (id: SimulatorScenario['id']) => void;
  onReplay: () => void;
}

interface PlaceSelectionPayload {
  label: string;
  lat: number;
  lng: number;
  formattedAddress?: string;
  googlePostalCode?: string;
  plusCode?: string;
  placeId?: string;
}

interface PlacesSuggestionsListProps {
  query: string;
  open: boolean;
  onSelectPlace: (place: PlaceSelectionPayload) => void;
}

const PlacesSuggestionsList: React.FC<PlacesSuggestionsListProps> = ({
  query,
  open,
  onSelectPlace,
}) => {
  const placesLib = useMapsLibrary('places');
  const { suggestions, resetSession } = useAutocompleteSuggestions(query, open);

  if (!open || suggestions.length === 0) return null;

  const handlePick = async (
    suggestion: google.maps.places.AutocompleteSuggestion
  ) => {
    if (!placesLib || !suggestion.placePrediction) return;
    const predText = suggestion.placePrediction.text.text;
    const place = suggestion.placePrediction.toPlace();
    try {
      await place.fetchFields({
        fields: [
          'displayName',
          'formattedAddress',
          'location',
          'postalAddress',
          'plusCode',
        ],
      });
      const loc = place.location;
      if (loc) {
        onSelectPlace({
          label: place.formattedAddress || place.displayName || predText,
          lat: loc.lat(),
          lng: loc.lng(),
          formattedAddress: place.formattedAddress ?? undefined,
          googlePostalCode: place.postalAddress?.postalCode ?? undefined,
          plusCode:
            place.plusCode?.compoundCode ||
            place.plusCode?.globalCode ||
            undefined,
          placeId: place.id ?? undefined,
        });
      }
      resetSession();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      if (
        msg.includes('RESOURCE_EXHAUSTED') ||
        msg.includes('OVER_QUERY_LIMIT') ||
        msg.includes('429')
      ) {
        window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
      }
      console.error('Place detail fetch halted:', err);
    }
  };

  return (
    <ul
      role="listbox"
      aria-label="Google Maps address suggestions"
      className="mt-1.5 bg-white border border-slate-200 rounded-xl shadow-md divide-y divide-slate-100 overflow-hidden"
    >
      {suggestions.map((suggestion) => {
        const pred = suggestion.placePrediction;
        if (!pred) return null;
        return (
          <li key={pred.placeId || pred.text.text}>
            <button
              type="button"
              onClick={() => {
                void handlePick(suggestion);
              }}
              className="w-full px-4 py-2.5 text-left text-xs sm:text-sm text-[#0F172A] hover:bg-slate-50 flex items-center gap-2.5 transition-colors"
            >
              <MapPin
                className="w-3.5 h-3.5 text-[#DC2626] shrink-0"
                aria-hidden="true"
              />
              <span className="truncate">{pred.text.text}</span>
            </button>
          </li>
        );
      })}
    </ul>
  );
};

function buildLocalFallbackScenario(
  inputText: string,
  coords?: { lat: number; lng: number }
): SimulatorScenario {
  const lower = inputText.toLowerCase();
  const isFire =
    lower.includes('fire') ||
    lower.includes('smoke') ||
    lower.includes('burn') ||
    lower.includes('sabo');
  const isRta =
    lower.includes('car') ||
    lower.includes('crash') ||
    lower.includes('flyover') ||
    lower.includes('post office') ||
    lower.includes('challenge');
  const isMaternal =
    lower.includes('pregnant') ||
    lower.includes('bleed') ||
    lower.includes('okada') ||
    lower.includes('tanke');

  let postcode = 'KW 07 A09 DB 09';
  let nipostSixDigit = '240103';
  let lga = 'Ilorin South LGA';
  let lat = coords?.lat ?? 8.4796;
  let lng = coords?.lng ?? 4.6112;
  let polygonLandmark = 'Tanke Tipper Garage · University Rd';
  let accessNote = 'Stage ambulance on eastbound University Rd shoulder.';
  let matchedUnit = 'Tanke Ambulance Bay → UITH';
  let unitLat = 8.4805;
  let unitLng = 4.605;

  if (lower.includes('sabo') || lower.includes('maraba') || isFire) {
    postcode = 'KW 06 B14 EC 04';
    nipostSixDigit = '240223';
    lga = 'Ilorin East LGA';
    lat = coords?.lat ?? 8.4974;
    lng = coords?.lng ?? 4.5685;
    polygonLandmark = 'Sabo Line Market Sector';
    accessNote = 'Stage fire unit on Maraba–Sabo road; extend 60m hose.';
    matchedUnit = 'Kwara State Fire Service HQ';
    unitLat = 8.491;
    unitLng = 4.5535;
  } else if (lower.includes('post office') || lower.includes('challenge')) {
    postcode = 'KW 08 C03 WA 12';
    nipostSixDigit = '240001';
    lga = 'Ilorin West LGA';
    lat = coords?.lat ?? 8.4932;
    lng = coords?.lng ?? 4.5498;
    polygonLandmark = 'Post Office Flyover · Challenge';
    accessNote = 'Use Ahmadu Bello Way contra-flow approach.';
    matchedUnit = 'General Hospital Ilorin ALS';
    unitLat = 8.4852;
    unitLng = 4.5315;
  } else if (lower.includes('adewole')) {
    postcode = 'KW 08 D11 WB 06';
    nipostSixDigit = '240243';
    lga = 'Ilorin West LGA';
    lat = coords?.lat ?? 8.4738;
    lng = coords?.lng ?? 4.5245;
    polygonLandmark = 'Adewole Housing Estate';
    accessNote = 'Enter via Adewole Gate paved avenue.';
    matchedUnit = 'General Hospital Ilorin ALS';
    unitLat = 8.4852;
    unitLng = 4.5315;
  }

  const coordinates = `${lat.toFixed(4)}° N, ${lng.toFixed(4)}° E`;
  const severity: SimulatorScenario['severity'] =
    isFire || isMaternal ? 'CRITICAL' : 'URGENT';
  const incidentType = isFire
    ? 'Structural Fire'
    : isMaternal
      ? 'Maternal Trauma & Hemorrhage'
      : isRta
        ? 'Multi-Vehicle RTA'
        : 'Acute Emergency';

  return {
    id: 'tanke-maternal',
    tabTitle: 'Offline Fallback',
    channelLabel: 'Local Spatial Table',
    languageTag: 'English → Dispatch',
    rawInput: `“${inputText.trim()}”`,
    translatedSummary: `Triaged near ${polygonLandmark}: ${inputText.trim()}`,
    severity,
    incidentType,
    postcode,
    nipostSixDigit,
    resolutionSource: `NIPOST ${nipostSixDigit}`,
    lga,
    coordinates,
    lat,
    lng,
    polygonLandmark,
    accessNote,
    matchedUnit,
    unitLat,
    unitLng,
    etaMinutes: 6,
    distanceKm: 2.1,
    responderSms: `HELPME-CAD [${severity}] ${incidentType.toUpperCase()} | ${postcode} | NIPOST ${nipostSixDigit} (${coordinates}) | ${polygonLandmark}. Unit: ${matchedUnit}.`,
    callerFirstAid: isFire
      ? 'Fire Service is en route. Evacuate outdoors and stay low under smoke.'
      : 'Unit is en route. Keep the patient calm and avoid unnecessary movement.',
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
  hasMapsKey,
  onSelectScenario,
  onReplay,
}) => {
  const [revealedStage, setRevealedStage] = useState<number>(4);
  const [copiedSms, setCopiedSms] = useState(false);
  const [customInput, setCustomInput] = useState('');
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [customScenario, setCustomScenario] =
    useState<SimulatorScenario | null>(null);
  const [routeMetrics, setRouteMetrics] = useState<{
    distanceKm: number;
    etaMinutes: number;
  } | null>(null);
  const [isListening, setIsListening] = useState(false);
  const [isResolvingLive, setIsResolvingLive] = useState(false);
  const [voiceNoteStatus, setVoiceNoteStatus] = useState<string | null>(null);

  const timersRef = useRef<number[]>([]);
  const speechRef = useRef<SpeechRecognitionLike | null>(null);

  const presetScenario =
    SIMULATOR_SCENARIOS.find((s) => s.id === activeScenarioId) ??
    SIMULATOR_SCENARIOS[0];
  const baseScenario = customScenario ?? presetScenario;
  const scenario: SimulatorScenario = routeMetrics
    ? {
        ...baseScenario,
        distanceKm: routeMetrics.distanceKm,
        etaMinutes: routeMetrics.etaMinutes,
      }
    : baseScenario;

  const clearTimers = () => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  };

  const runStageAnimation = () => {
    clearTimers();
    setRevealedStage(1);
    setCopiedSms(false);

    const t2 = window.setTimeout(() => setRevealedStage(2), 350);
    const t3 = window.setTimeout(() => setRevealedStage(3), 700);
    const t4 = window.setTimeout(() => setRevealedStage(4), 1050);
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

  const resolveRealtimePostcode = useCallback(
    async (payload: {
      reportText?: string;
      latitude?: number;
      longitude?: number;
      channelLabel?: string;
      formattedAddress?: string;
      googlePostalCode?: string;
      plusCode?: string;
      placeId?: string;
    }) => {
      setIsResolvingLive(true);
      setVoiceNoteStatus(null);
      setRouteMetrics(null);
      setShowSuggestions(false);
      clearTimers();
      setRevealedStage(2);

      try {
        const response = await fetch('/api/resolve-postcode', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });

        const data = await response.json();
        if (response.status === 429 || data?.mapsQuotaExceeded) {
          window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
        }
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
          plusCode: data.plusCode,
          formattedAddress: data.formattedAddress,
          placeId: data.placeId,
          resolutionSource: data.resolutionSource || 'Google Maps + NIPOST',
          lga: data.lga,
          coordinates: data.coordinates,
          lat: data.lat ?? 8.4796,
          lng: data.lng ?? 4.6112,
          polygonLandmark: data.polygonLandmark,
          accessNote: data.accessNote,
          matchedUnit: data.matchedUnit,
          unitLat: data.unitLat ?? 8.5062,
          unitLng: data.unitLng ?? 4.642,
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
          setCustomScenario(
            buildLocalFallbackScenario(
              payload.reportText,
              payload.latitude && payload.longitude
                ? { lat: payload.latitude, lng: payload.longitude }
                : undefined
            )
          );
          setVoiceNoteStatus(`Offline fallback active (${msg}).`);
        } else {
          setVoiceNoteStatus(msg);
        }
        setRevealedStage(4);
      } finally {
        setIsResolvingLive(false);
      }
    },
    []
  );

  const handleSelectPreset = (id: SimulatorScenario['id']) => {
    setCustomScenario(null);
    setRouteMetrics(null);
    setVoiceNoteStatus(null);
    setShowSuggestions(false);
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
        'Device GPS unavailable. Type a street or tap the map.'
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
          'Location permission blocked. Type an address or click directly on the map.'
        );
      },
      { enableHighAccuracy: true, timeout: 8000 }
    );
  };

  const handleMapPinDrop = useCallback(
    (lat: number, lng: number) => {
      if (isResolvingLive) return;
      void resolveRealtimePostcode({
        latitude: lat,
        longitude: lng,
        reportText: customInput.trim() || undefined,
        channelLabel: 'Map Pin Drop',
      });
    },
    [isResolvingLive, customInput, resolveRealtimePostcode]
  );

  const handleRouteComputed = useCallback(
    (metrics: { distanceKm: number; etaMinutes: number }) => {
      setRouteMetrics(metrics);
    },
    []
  );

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
        'Voice capture requires Chrome/Edge. Type below or click on the map.'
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
        setVoiceNoteStatus('Microphone blocked. Type below or click the map.');
      };
      recognition.start();
      speechRef.current = recognition;
      setIsListening(true);
    } catch {
      setIsListening(false);
      setVoiceNoteStatus('Could not start microphone.');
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
      <div className="max-w-7xl mx-auto px-6 py-12 lg:py-16">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold text-[#1E3A8A] tracking-wide">
              Live Dispatch + Google Maps Simulator
            </p>
            <h2 className="mt-1.5 text-2xl sm:text-3xl font-bold tracking-tight text-[#0F172A]">
              Resolve any Kwara address, postcode & route live.
            </h2>
          </div>

          <button
            type="button"
            onClick={() => {
              if (customScenario && customInput.trim()) {
                void resolveRealtimePostcode({ reportText: customInput.trim() });
              } else {
                setRouteMetrics(null);
                onReplay();
              }
            }}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-[#0F172A] bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0"
          >
            <RotateCcw
              className={`w-3.5 h-3.5 ${isAnimating ? 'animate-spin' : ''}`}
              aria-hidden="true"
            />
            {isAnimating ? 'Resolving...' : 'Replay'}
          </button>
        </div>

        {/* 3 Preset Tabs */}
        <div
          role="tablist"
          aria-label="Kwara Emergency Scenarios"
          className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-3"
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
                className={`text-left p-3.5 rounded-xl border transition-colors ${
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
                <div className="mt-1 flex items-center justify-between gap-2 text-xs">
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

        {/* Real-Time Search + GPS + Voice Input + Google Places Suggestions */}
        <div className="mt-3">
          <form
            onSubmit={handleRunCustom}
            className="bg-white border border-slate-200 rounded-xl p-2.5 flex flex-col sm:flex-row items-stretch sm:items-center gap-2"
          >
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={handleUseLiveGps}
                disabled={isResolvingLive}
                className="inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-lg border border-emerald-300 bg-emerald-50 text-[#059669] hover:bg-emerald-100 transition-colors whitespace-nowrap shrink-0 disabled:opacity-50"
              >
                <Crosshair className="w-3.5 h-3.5" aria-hidden="true" />
                Live GPS
              </button>

              <button
                type="button"
                onClick={toggleVoiceCapture}
                className={`inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap shrink-0 ${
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
                    Stop
                  </>
                ) : (
                  <>
                    <Mic
                      className="w-3.5 h-3.5 text-[#1E3A8A]"
                      aria-hidden="true"
                    />
                    Speak
                  </>
                )}
              </button>
            </div>

            <input
              type="text"
              value={customInput}
              onFocus={() => setShowSuggestions(true)}
              onChange={(e) => {
                setCustomInput(e.target.value);
                setShowSuggestions(true);
              }}
              placeholder="Search Nigerian place or describe emergency (e.g. 'Adewole Estate, Ilorin')..."
              aria-label="Real-time Nigerian address or emergency report"
              className="flex-1 px-3 py-1.5 text-sm text-[#0F172A] bg-transparent placeholder:text-slate-400 focus:outline-none"
            />

            <button
              type="submit"
              disabled={!customInput.trim() || isResolvingLive}
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#1E3A8A] rounded-lg hover:bg-blue-900 transition-colors disabled:opacity-40 disabled:cursor-not-allowed whitespace-nowrap shrink-0"
            >
              <Send className="w-3.5 h-3.5" aria-hidden="true" />
              {isResolvingLive ? 'Resolving...' : 'Resolve'}
            </button>
          </form>

          {hasMapsKey && (
            <PlacesSuggestionsList
              query={customInput}
              open={showSuggestions}
              onSelectPlace={(place) => {
                setCustomInput(place.label);
                setShowSuggestions(false);
                void resolveRealtimePostcode({
                  reportText: place.label,
                  latitude: place.lat,
                  longitude: place.lng,
                  formattedAddress: place.formattedAddress,
                  googlePostalCode: place.googlePostalCode,
                  plusCode: place.plusCode,
                  placeId: place.placeId,
                  channelLabel: 'Google Places Lock',
                });
              }}
            />
          )}

          {voiceNoteStatus && (
            <p className="mt-2 text-xs text-amber-700 px-1">{voiceNoteStatus}</p>
          )}
        </div>

        {/* Main Workspace: Compact Pipeline + Live Google Map */}
        <div className="mt-4 bg-white border border-slate-200 rounded-xl p-5 lg:p-6 flex flex-col gap-5">
          {/* 3-Card Stage Row: Intake, Triage, Postcode Lock */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            {/* Stage 1: Intake */}
            <div
              className={`p-4 rounded-xl border border-slate-200 bg-[#F8FAFC] transition-all duration-200 ${
                revealedStage >= 1 ? 'opacity-100' : 'opacity-30'
              }`}
            >
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="font-bold text-[#0F172A]">1. Intake</span>
                <span className="font-mono text-[11px] text-slate-500">
                  {scenario.channelLabel}
                </span>
              </div>
              <p className="mt-2 text-xs sm:text-sm font-medium text-[#0F172A] leading-snug">
                {scenario.rawInput}
              </p>
              <p className="mt-2 pt-2 border-t border-slate-200 text-xs text-slate-600 leading-snug">
                {scenario.translatedSummary}
              </p>
            </div>

            {/* Stage 2: Triage */}
            <div
              className={`p-4 rounded-xl border border-slate-200 bg-[#F8FAFC] transition-all duration-200 ${
                revealedStage >= 2 ? 'opacity-100' : 'opacity-25'
              }`}
            >
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="font-bold text-[#0F172A]">2. Triage</span>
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
              <p className="mt-2 text-sm font-bold text-[#0F172A]">
                {scenario.incidentType}
              </p>
              <div className="mt-2.5 pt-2.5 border-t border-slate-200 flex items-center justify-between gap-2 text-xs">
                <span className="text-slate-500">Unit</span>
                <span className="font-semibold text-[#0F172A] text-right truncate">
                  {scenario.matchedUnit}
                </span>
              </div>
              <div className="mt-1 flex items-center justify-between gap-2 text-xs">
                <span className="text-slate-500">Road Route</span>
                <span className="font-mono font-semibold text-[#059669] tabular-nums">
                  {scenario.distanceKm} km · {scenario.etaMinutes} min
                </span>
              </div>
            </div>

            {/* Stage 3: Postcode Lock */}
            <div
              className={`p-4 rounded-xl border border-slate-200 bg-[#F8FAFC] transition-all duration-200 ${
                revealedStage >= 3 || isResolvingLive
                  ? 'opacity-100'
                  : 'opacity-25'
              }`}
            >
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="inline-flex items-center gap-1 font-bold text-[#0F172A]">
                  <MapPin
                    className="w-3.5 h-3.5 text-[#059669]"
                    aria-hidden="true"
                  />
                  3. Postcode Lock
                </span>
                <span className="font-mono text-[11px] text-[#059669] font-semibold">
                  {isResolvingLive
                    ? 'Resolving...'
                    : scenario.resolutionSource ?? 'Live Lock'}
                </span>
              </div>

              <p className="mt-2 font-mono text-2xl font-bold text-[#059669] tracking-tight tabular-nums">
                {isResolvingLive ? 'Resolving...' : scenario.postcode}
              </p>
              <p className="mt-0.5 font-mono text-[11px] text-slate-600 tabular-nums">
                NIPOST {scenario.nipostSixDigit ?? '240103'}
                {scenario.plusCode ? ` · ${scenario.plusCode}` : ''} ·{' '}
                {scenario.coordinates}
              </p>

              <div className="mt-2.5 pt-2.5 border-t border-slate-200">
                <p className="text-xs font-semibold text-[#0F172A]">
                  {scenario.polygonLandmark} · {scenario.lga}
                </p>
                <p className="mt-0.5 text-xs text-slate-600 leading-snug">
                  {scenario.accessNote}
                </p>
                <a
                  href="https://postcode.gov.ng"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-1.5 inline-flex items-center gap-1 text-[11px] font-semibold text-[#1E3A8A] hover:underline"
                >
                  Verify on postcode.gov.ng
                  <ExternalLink className="w-3 h-3" aria-hidden="true" />
                </a>
              </div>
            </div>
          </div>

          {/* Interactive Google Map + Stage 4 Dispatch Row */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
            <div className="lg:col-span-7">
              {hasMapsKey ? (
                <GoogleDispatchMap
                  scenario={scenario}
                  onMapPinDrop={handleMapPinDrop}
                  onRouteComputed={handleRouteComputed}
                />
              ) : (
                <div className="h-[340px] rounded-xl border border-slate-200 bg-slate-50 flex items-center justify-center p-6 text-xs text-slate-600">
                  Google Maps API key not configured in environment.
                </div>
              )}
            </div>

            <div
              className={`lg:col-span-5 flex flex-col gap-4 transition-all duration-200 ${
                revealedStage >= 4 && !isResolvingLive
                  ? 'opacity-100'
                  : 'opacity-25'
              }`}
            >
              {/* Responder CAD SMS */}
              <div className="flex-1 rounded-xl bg-[#0F172A] text-white p-4 flex flex-col justify-between gap-3">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="inline-flex items-center gap-1.5 font-semibold text-slate-200">
                    <Radio
                      className="w-3.5 h-3.5 text-[#DC2626]"
                      aria-hidden="true"
                    />
                    4. Responder CAD SMS
                  </span>
                  <span className="inline-flex items-center gap-1 font-mono text-emerald-400 tabular-nums">
                    <Truck className="w-3.5 h-3.5" aria-hidden="true" />
                    ETA {scenario.etaMinutes}m
                  </span>
                </div>

                <pre className="font-mono text-[11px] text-slate-100 leading-relaxed whitespace-pre-wrap bg-slate-900/80 border border-slate-700/70 rounded-lg p-3">
                  {scenario.responderSms}
                </pre>

                <div className="flex items-center justify-end">
                  <button
                    type="button"
                    onClick={handleCopySms}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-slate-800 border border-slate-700 rounded-md hover:bg-slate-700 transition-colors"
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

              {/* Caller First-Aid Reply */}
              <div className="rounded-xl border border-slate-200 bg-[#F8FAFC] p-4 flex flex-col gap-2">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="inline-flex items-center gap-1.5 font-bold text-[#0F172A]">
                    <MessageSquare
                      className="w-3.5 h-3.5 text-[#059669]"
                      aria-hidden="true"
                    />
                    Caller First-Aid Auto-Reply
                  </span>
                  <span className="font-mono text-[11px] text-slate-500">
                    SMS
                  </span>
                </div>
                <p className="text-xs sm:text-sm text-[#0F172A] leading-snug bg-white border border-slate-200 rounded-lg p-3">
                  “{scenario.callerFirstAid}”
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
