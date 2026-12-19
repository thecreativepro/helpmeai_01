import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  Check,
  CheckCircle2,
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
  Upload,
  X,
} from 'lucide-react';
import { useMapsLibrary } from '@vis.gl/react-google-maps';
import {
  SIMULATOR_SCENARIOS,
  type SimulatorScenario,
} from '../data/helpmeLandingData.ts';
import { useAutocompleteSuggestions } from '../hooks/useAutocompleteSuggestions.ts';
import { GoogleDispatchMap } from './GoogleDispatchMap.tsx';
import { Reveal } from './Reveal.tsx';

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
    lower.includes('ina') ||
    lower.includes('eefi') ||
    lower.includes('sabo');
  const isRta =
    lower.includes('car') ||
    lower.includes('crash') ||
    lower.includes('flyover') ||
    lower.includes('post office') ||
    lower.includes('challenge') ||
    lower.includes('ijamba') ||
    lower.includes('moto') ||
    lower.includes('bash');
  const isMaternal =
    lower.includes('pregnant') ||
    lower.includes('aboyun') ||
    lower.includes('aloyun') ||
    lower.includes('belle') ||
    lower.includes('bleed') ||
    lower.includes('eje') ||
    lower.includes('blood') ||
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
  const [languageHint, setLanguageHint] = useState<
    'auto' | 'Yoruba' | 'Nigerian Pidgin' | 'English'
  >('auto');
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [customScenario, setCustomScenario] =
    useState<SimulatorScenario | null>(null);
  const [routeMetrics, setRouteMetrics] = useState<{
    distanceKm: number;
    etaMinutes: number;
  } | null>(null);
  const [isListening, setIsListening] = useState(false);
  const [isResolvingLive, setIsResolvingLive] = useState(false);
  const [recordingSeconds, setRecordingSeconds] = useState(0);
  const [audioLevel, setAudioLevel] = useState(0);
  const [voiceNoteStatus, setVoiceNoteStatus] = useState<string | null>(null);
  const [voiceStatusTone, setVoiceStatusTone] = useState<
    'info' | 'success' | 'error'
  >('info');
  const [transcriptFlash, setTranscriptFlash] = useState(false);

  const timersRef = useRef<number[]>([]);
  const flashTimerRef = useRef<number | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const rafRef = useRef<number | null>(null);
  const recordTimerRef = useRef<number | null>(null);
  const peakLevelRef = useRef<number>(0);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const baseInputBeforeRecordRef = useRef<string>('');
  const recognitionRef = useRef<{
    stop: () => void;
    abort: () => void;
  } | null>(null);
  const livePollIntervalRef = useRef<number | null>(null);
  const livePollInFlightRef = useRef<boolean>(false);
  const livePollAbortRef = useRef<AbortController | null>(null);
  const browserSttGotTextRef = useRef<boolean>(false);
  const lastPolledBytesRef = useRef<number>(0);
  const sessionCompletedRef = useRef<boolean>(false);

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

  const stopLiveTranscription = useCallback(() => {
    if (livePollIntervalRef.current !== null) {
      window.clearInterval(livePollIntervalRef.current);
      livePollIntervalRef.current = null;
    }
    if (livePollAbortRef.current) {
      livePollAbortRef.current.abort();
      livePollAbortRef.current = null;
    }
    livePollInFlightRef.current = false;
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {
        // Ignore stop errors
      }
      recognitionRef.current = null;
    }
  }, []);

  const stopAudioMeter = useCallback(() => {
    if (rafRef.current !== null) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (recordTimerRef.current !== null) {
      window.clearInterval(recordTimerRef.current);
      recordTimerRef.current = null;
    }
    if (audioContextRef.current) {
      void audioContextRef.current.close().catch(() => {});
      audioContextRef.current = null;
    }
    setAudioLevel(0);
  }, []);

  const playTranscriptCompleteChime = useCallback(() => {
    try {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext })
          .webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const now = ctx.currentTime;
      const notes = [587.33, 880]; // D5 -> A5 gentle rising chime
      notes.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now + idx * 0.11);
        gain.gain.setValueAtTime(0.001, now + idx * 0.11);
        gain.gain.exponentialRampToValueAtTime(0.06, now + idx * 0.11 + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.11 + 0.24);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + idx * 0.11);
        osc.stop(now + idx * 0.11 + 0.26);
      });
      window.setTimeout(() => {
        void ctx.close().catch(() => {});
      }, 650);
    } catch {
      // Non-blocking: visual confirmation still displays
    }
  }, []);

  useEffect(() => {
    return () => {
      if (flashTimerRef.current !== null) {
        window.clearTimeout(flashTimerRef.current);
      }
      stopLiveTranscription();
      stopAudioMeter();
      try {
        if (mediaRecorderRef.current?.state === 'recording') {
          mediaRecorderRef.current.stop();
        }
      } catch {
        // Ignore cleanup stop errors
      }
      mediaStreamRef.current?.getTracks().forEach((t) => t.stop());
    };
  }, [stopAudioMeter, stopLiveTranscription]);

  const resolveRealtimePostcode = useCallback(
    async (payload: {
      reportText?: string;
      latitude?: number;
      longitude?: number;
      channelLabel?: string;
      languageHint?: string;
      audioBase64?: string;
      audioMimeType?: string;
      formattedAddress?: string;
      googlePostalCode?: string;
      plusCode?: string;
      placeId?: string;
    }) => {
      setIsResolvingLive(true);
      setVoiceStatusTone('info');
      setVoiceNoteStatus(
        payload.audioBase64
          ? 'Transcribing & translating voice note…'
          : null
      );
      setRouteMetrics(null);
      setShowSuggestions(false);
      clearTimers();
      setRevealedStage(2);

      try {
        const response = await fetch('/api/resolve-postcode', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            ...payload,
            languageHint: payload.languageHint ?? languageHint,
          }),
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
          detectedLanguage: data.detectedLanguage,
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
          callerFirstAidLocalized: data.callerFirstAidLocalized,
        };

        setCustomScenario(liveScenario);
        if (payload.audioBase64) {
          if (data.originalTranscript) {
            const cleanFinal = String(data.originalTranscript)
              .replace(/^["“]|["”]$/g, '')
              .trim();
            const prior = (payload.reportText || '').trim();
            if (cleanFinal) {
              setCustomInput(prior ? `${prior} ${cleanFinal}` : cleanFinal);
            }
          }
          setVoiceStatusTone('success');
          setVoiceNoteStatus(
            `Voice note fully transcribed (${
              data.languageTag || data.detectedLanguage || 'Audio'
            }) · Postcode locked: ${data.postcode}`
          );
          setTranscriptFlash(true);
          if (flashTimerRef.current !== null) {
            window.clearTimeout(flashTimerRef.current);
          }
          flashTimerRef.current = window.setTimeout(() => {
            setTranscriptFlash(false);
          }, 4000);
          playTranscriptCompleteChime();
        }
        setRevealedStage(4);
        sessionCompletedRef.current = true;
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
          setVoiceStatusTone('error');
          setVoiceNoteStatus(`Offline fallback active (${msg}).`);
          sessionCompletedRef.current = true;
        } else {
          setVoiceStatusTone('error');
          setVoiceNoteStatus(msg);
        }
        setRevealedStage(4);
      } finally {
        setIsResolvingLive(false);
      }
    },
    [languageHint]
  );

  const handleSelectPreset = (id: SimulatorScenario['id']) => {
    setCustomScenario(null);
    setRouteMetrics(null);
    setVoiceNoteStatus(null);
    setTranscriptFlash(false);
    setShowSuggestions(false);
    sessionCompletedRef.current = false;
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

  const submitAudioBlob = useCallback(
    (
      audioBlob: Blob,
      mimeType: string,
      label: string,
      supplementalText?: string
    ) => {
      if (audioBlob.size < 350) {
        setVoiceStatusTone('error');
        setVoiceNoteStatus(
          'Recording was empty or too short. Hold/speak for at least 2 seconds, then tap Stop.'
        );
        return;
      }
      if (audioBlob.size > 10 * 1024 * 1024) {
        setVoiceStatusTone('error');
        setVoiceNoteStatus(
          'Audio file is too large (max 10 MB). Upload a shorter voice note.'
        );
        return;
      }

      const reader = new FileReader();
      reader.onerror = () => {
        setVoiceStatusTone('error');
        setVoiceNoteStatus('Could not read recorded audio. Please try again.');
      };
      reader.onloadend = () => {
        const resultStr = String(reader.result || '');
        const base64 = resultStr.includes(',') ? resultStr.split(',')[1] : '';
        if (!base64) {
          setVoiceStatusTone('error');
          setVoiceNoteStatus('Could not encode audio data. Please try again.');
          return;
        }
        setVoiceStatusTone('info');
        setVoiceNoteStatus('Transcribing & translating voice note...');
        const extraNote = (
          supplementalText !== undefined ? supplementalText : customInput
        ).trim();
        void resolveRealtimePostcode({
          audioBase64: base64,
          audioMimeType: mimeType || 'audio/webm',
          reportText: extraNote || undefined,
          languageHint,
          channelLabel: label,
        });
      };
      reader.readAsDataURL(audioBlob);
    },
    [customInput, languageHint, resolveRealtimePostcode]
  );

  const handleAudioFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setCustomInput('');
    setTranscriptFlash(false);
    baseInputBeforeRecordRef.current = '';
    sessionCompletedRef.current = false;
    submitAudioBlob(
      file,
      file.type || 'audio/webm',
      'Uploaded Voice Note',
      ''
    );
  };

  const toggleVoiceCapture = async () => {
    setVoiceNoteStatus(null);
    setVoiceStatusTone('info');
    setTranscriptFlash(false);

    if (isListening) {
      stopLiveTranscription();
      const recorder = mediaRecorderRef.current;
      try {
        if (recorder && recorder.state === 'recording') {
          try {
            recorder.requestData();
          } catch {
            // Some browsers throw if requestData is called just before stop
          }
          recorder.stop();
        } else {
          stopAudioMeter();
          mediaStreamRef.current?.getTracks().forEach((t) => t.stop());
          mediaStreamRef.current = null;
          setIsListening(false);
        }
      } catch {
        stopAudioMeter();
        setIsListening(false);
      }
      return;
    }

    // Starting a brand-new voice session: clear previous session text immediately
    setCustomInput('');
    baseInputBeforeRecordRef.current = '';
    sessionCompletedRef.current = false;
    setShowSuggestions(false);

    if (
      !navigator.mediaDevices?.getUserMedia ||
      typeof MediaRecorder === 'undefined'
    ) {
      setVoiceStatusTone('error');
      setVoiceNoteStatus(
        'Live microphone recording is unavailable in this browser. Use Upload Audio or type below.'
      );
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
        },
      });
      mediaStreamRef.current = stream;
      audioChunksRef.current = [];
      peakLevelRef.current = 0;
      browserSttGotTextRef.current = false;
      lastPolledBytesRef.current = 0;
      baseInputBeforeRecordRef.current = '';
      setShowSuggestions(false);

      const candidateTypes = [
        'audio/webm;codecs=opus',
        'audio/webm',
        'audio/ogg;codecs=opus',
        'audio/mp4',
        'audio/mpeg',
      ];
      const mimeType =
        candidateTypes.find((type) => {
          try {
            return MediaRecorder.isTypeSupported(type);
          } catch {
            return false;
          }
        }) ?? '';

      const recorder = mimeType
        ? new MediaRecorder(stream, { mimeType })
        : new MediaRecorder(stream);

      recorder.ondataavailable = (ev) => {
        if (ev.data && ev.data.size > 0) {
          audioChunksRef.current.push(ev.data);
        }
      };

      recorder.onerror = () => {
        stopLiveTranscription();
        stopAudioMeter();
        setIsListening(false);
        stream.getTracks().forEach((t) => t.stop());
        mediaStreamRef.current = null;
        setVoiceStatusTone('error');
        setVoiceNoteStatus(
          'Recording failed unexpectedly. Try Upload Audio or type your message.'
        );
      };

      recorder.onstop = () => {
        stopLiveTranscription();
        stopAudioMeter();
        setIsListening(false);
        stream.getTracks().forEach((t) => t.stop());
        mediaStreamRef.current = null;
        mediaRecorderRef.current = null;

        const blobType = recorder.mimeType || mimeType || 'audio/webm';
        const audioBlob = new Blob(audioChunksRef.current, { type: blobType });
        audioChunksRef.current = [];

        if (peakLevelRef.current < 2 && audioBlob.size < 4000) {
          setVoiceStatusTone('error');
          setVoiceNoteStatus(
            'No microphone sound was captured. Check that the right mic is selected and unmuted, or use Upload Audio.'
          );
          return;
        }

        submitAudioBlob(
          audioBlob,
          blobType,
          'Live Voice Note',
          baseInputBeforeRecordRef.current
        );
      };

      // Live volume meter via Web Audio API so callers can verify mic input
      try {
        const AudioCtx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext?: typeof AudioContext })
            .webkitAudioContext;
        if (AudioCtx) {
          const ctx = new AudioCtx();
          audioContextRef.current = ctx;
          if (ctx.state === 'suspended') {
            void ctx.resume().catch(() => {});
          }
          const source = ctx.createMediaStreamSource(stream);
          const analyser = ctx.createAnalyser();
          analyser.fftSize = 256;
          source.connect(analyser);
          const dataArray = new Uint8Array(analyser.frequencyBinCount);
          const tick = () => {
            analyser.getByteTimeDomainData(dataArray);
            let sum = 0;
            for (let i = 0; i < dataArray.length; i++) {
              const v = (dataArray[i] - 128) / 128;
              sum += v * v;
            }
            const rms = Math.sqrt(sum / dataArray.length);
            const scaled = Math.min(100, Math.round(rms * 280));
            if (scaled > peakLevelRef.current) {
              peakLevelRef.current = scaled;
            }
            setAudioLevel(scaled);
            rafRef.current = window.requestAnimationFrame(tick);
          };
          rafRef.current = window.requestAnimationFrame(tick);
        }
      } catch {
        // Non-blocking: recording still proceeds without level meter
      }

      // Live text preview in the typing box via browser SpeechRecognition (instant)
      // Skipped when user explicitly picks Yoruba, where server STT is far more accurate.
      if (languageHint !== 'Yoruba') {
        try {
          const SpeechCtor = (
            window as unknown as {
              SpeechRecognition?: new () => {
                continuous: boolean;
                interimResults: boolean;
                lang: string;
                onresult: ((ev: { results: ArrayLike<{ 0: { transcript: string } }> }) => void) | null;
                onerror: (() => void) | null;
                start: () => void;
                stop: () => void;
                abort: () => void;
              };
              webkitSpeechRecognition?: new () => {
                continuous: boolean;
                interimResults: boolean;
                lang: string;
                onresult: ((ev: { results: ArrayLike<{ 0: { transcript: string } }> }) => void) | null;
                onerror: (() => void) | null;
                start: () => void;
                stop: () => void;
                abort: () => void;
              };
            }
          ).SpeechRecognition ||
            (
              window as unknown as {
                webkitSpeechRecognition?: new () => {
                  continuous: boolean;
                  interimResults: boolean;
                  lang: string;
                  onresult: ((ev: { results: ArrayLike<{ 0: { transcript: string } }> }) => void) | null;
                  onerror: (() => void) | null;
                  start: () => void;
                  stop: () => void;
                  abort: () => void;
                };
              }
            ).webkitSpeechRecognition;

          if (SpeechCtor) {
            const recognition = new SpeechCtor();
            recognition.continuous = true;
            recognition.interimResults = true;
            recognition.lang = 'en-NG';
            recognition.onresult = (ev) => {
              let spoken = '';
              for (let i = 0; i < ev.results.length; i++) {
                spoken += ev.results[i][0].transcript + ' ';
              }
              const cleaned = spoken.trim();
              if (cleaned) {
                browserSttGotTextRef.current = true;
                const base = baseInputBeforeRecordRef.current;
                setCustomInput(base ? `${base} ${cleaned}` : cleaned);
              }
            };
            recognition.onerror = () => {
              // Silent fallback to server live transcription polling below
            };
            recognition.start();
            recognitionRef.current = recognition;
          }
        } catch {
          // Silent fallback to server live transcription polling below
        }
      }

      mediaRecorderRef.current = recorder;
      recorder.start(250);

      // Server-powered live captions fallback (Yoruba + Pidgin + browsers without SpeechRecognition)
      const blobMimeForPoll = recorder.mimeType || mimeType || 'audio/webm';
      livePollIntervalRef.current = window.setInterval(() => {
        if (livePollInFlightRef.current) return;
        if (languageHint !== 'Yoruba' && browserSttGotTextRef.current) return;
        if (peakLevelRef.current < 2) return;
        const snapshot = new Blob(audioChunksRef.current, {
          type: blobMimeForPoll,
        });
        if (snapshot.size < 4500 || snapshot.size <= lastPolledBytesRef.current) {
          return;
        }
        lastPolledBytesRef.current = snapshot.size;
        livePollInFlightRef.current = true;
        const controller = new AbortController();
        livePollAbortRef.current = controller;

        const reader = new FileReader();
        reader.onerror = () => {
          livePollInFlightRef.current = false;
        };
        reader.onloadend = () => {
          const resultStr = String(reader.result || '');
          const base64 = resultStr.includes(',') ? resultStr.split(',')[1] : '';
          if (!base64 || controller.signal.aborted) {
            livePollInFlightRef.current = false;
            return;
          }
          fetch('/api/transcribe-live', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              audioBase64: base64,
              audioMimeType: blobMimeForPoll,
              languageHint,
            }),
            signal: controller.signal,
          })
            .then((r) => (r.ok ? r.json() : null))
            .then((d: { transcript?: string } | null) => {
              const liveText = d?.transcript?.trim();
              if (
                liveText &&
                !controller.signal.aborted &&
                (languageHint === 'Yoruba' || !browserSttGotTextRef.current)
              ) {
                const base = baseInputBeforeRecordRef.current;
                setCustomInput(base ? `${base} ${liveText}` : liveText);
              }
            })
            .catch(() => {
              // Ignore aborted/transient live preview errors
            })
            .finally(() => {
              if (livePollAbortRef.current === controller) {
                livePollAbortRef.current = null;
              }
              livePollInFlightRef.current = false;
            });
        };
        reader.readAsDataURL(snapshot);
      }, 2200);

      setRecordingSeconds(0);
      recordTimerRef.current = window.setInterval(() => {
        setRecordingSeconds((prev) => prev + 1);
      }, 1000);
      setIsListening(true);
      setVoiceStatusTone('info');
      setVoiceNoteStatus(
        'Recording live audio (Yoruba, Pidgin, or English). Speak clearly, then tap Stop.'
      );
    } catch (err) {
      stopLiveTranscription();
      stopAudioMeter();
      setIsListening(false);
      mediaStreamRef.current?.getTracks().forEach((t) => t.stop());
      mediaStreamRef.current = null;
      const errName =
        err instanceof DOMException || err instanceof Error ? err.name : '';
      setVoiceStatusTone('error');
      if (errName === 'NotAllowedError' || errName === 'PermissionDeniedError') {
        setVoiceNoteStatus(
          'Microphone permission denied. Allow microphone access in your browser bar (or preview iframe), or tap Upload Audio.'
        );
      } else if (
        errName === 'NotFoundError' ||
        errName === 'DevicesNotFoundError'
      ) {
        setVoiceNoteStatus(
          'No microphone found on this device. Use Upload Audio or type your message below.'
        );
      } else if (
        errName === 'NotReadableError' ||
        errName === 'TrackStartError'
      ) {
        setVoiceNoteStatus(
          'Microphone is busy in another app/tab. Close it and retry, or use Upload Audio.'
        );
      } else if (errName === 'SecurityError') {
        setVoiceNoteStatus(
          'Microphone capture is blocked in this embedded view. Open the app in a new tab or use Upload Audio.'
        );
      } else {
        setVoiceNoteStatus(
          'Could not start microphone capture. Try Upload Audio or type Yoruba, Pidgin, or English below.'
        );
      }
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
      className="relative overflow-hidden scroll-mt-16 bg-simulator-glow border-b border-slate-200/70"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-coord-grid"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-20 right-10 w-80 h-80 rounded-full bg-emerald-400/18 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-10 -left-20 w-96 h-96 rounded-full bg-blue-500/16 blur-3xl"
      />
      <div className="relative max-w-7xl mx-auto px-6 py-12 lg:py-16">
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
          {SIMULATOR_SCENARIOS.map((item, idx) => {
            const isSelected = !customScenario && item.id === scenario.id;
            const delays: Array<0 | 100 | 200> = [0, 100, 200];
            return (
              <Reveal key={item.id} variant="fade-up" delay={delays[idx] ?? 0}>
                <button
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => handleSelectPreset(item.id)}
                  className={`w-full text-left p-3.5 rounded-xl border transition-all duration-200 hover:-translate-y-0.5 ${
                    isSelected
                      ? 'bg-white border-[#0F172A] shadow-md ring-1 ring-[#0F172A]/10'
                      : 'bg-white/80 border-slate-200 hover:bg-white hover:border-slate-300 hover:shadow-sm'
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
              </Reveal>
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
                onClick={() => {
                  void toggleVoiceCapture();
                }}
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

              <button
                type="button"
                disabled={isResolvingLive || isListening}
                onClick={() => fileInputRef.current?.click()}
                title="Upload audio voice note"
                className="inline-flex items-center justify-center gap-1.5 px-2.5 py-2 text-xs font-semibold rounded-lg border border-slate-200 bg-slate-50 text-[#0F172A] hover:bg-slate-100 transition-colors whitespace-nowrap shrink-0 disabled:opacity-50"
              >
                <Upload className="w-3.5 h-3.5 text-slate-600" aria-hidden="true" />
                <span className="hidden md:inline">Audio</span>
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="audio/*"
                onChange={handleAudioFileUpload}
                className="hidden"
                aria-label="Upload audio voice note"
              />

              <select
                value={languageHint}
                onChange={(e) =>
                  setLanguageHint(
                    e.target.value as
                      | 'auto'
                      | 'Yoruba'
                      | 'Nigerian Pidgin'
                      | 'English'
                  )
                }
                aria-label="Language hint"
                className="px-2.5 py-2 text-xs font-medium text-[#0F172A] bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:border-[#1E3A8A]"
              >
                <option value="auto">Auto (YO/PCM/EN)</option>
                <option value="Yoruba">Yoruba</option>
                <option value="Nigerian Pidgin">Pidgin</option>
                <option value="English">English</option>
              </select>
            </div>

            <input
              type="text"
              value={customInput}
              onClick={() => {
                if (!isListening && sessionCompletedRef.current) {
                  setCustomInput('');
                  setVoiceNoteStatus(null);
                  setTranscriptFlash(false);
                  sessionCompletedRef.current = false;
                }
              }}
              onFocus={() => {
                if (!isListening && sessionCompletedRef.current) {
                  setCustomInput('');
                  setVoiceNoteStatus(null);
                  setTranscriptFlash(false);
                  sessionCompletedRef.current = false;
                }
                if (!isListening) setShowSuggestions(true);
              }}
              onChange={(e) => {
                sessionCompletedRef.current = false;
                setTranscriptFlash(false);
                setCustomInput(e.target.value);
                if (!isListening) setShowSuggestions(true);
              }}
              placeholder={
                isListening
                  ? 'Listening… your words appear here as you speak'
                  : "Type Yoruba, Pidgin, or English (e.g. 'Ina ti jo ni Sabo Line')..."
              }
              aria-label="Real-time Nigerian address or emergency report"
              className={`flex-1 px-3 py-1.5 text-sm text-[#0F172A] placeholder:text-slate-400 focus:outline-none rounded-lg transition-colors ${
                isListening
                  ? 'bg-red-50/60 border border-red-200'
                  : transcriptFlash
                    ? 'bg-emerald-50/70 border border-emerald-300'
                    : 'bg-transparent border border-transparent'
              }`}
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

          {isListening && (
            <div className="mt-2 bg-red-50 border border-red-200 rounded-lg px-3 py-2 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2 min-w-0">
                <span className="w-2.5 h-2.5 rounded-full bg-[#DC2626] animate-pulse shrink-0" />
                <span className="font-mono text-xs font-bold text-[#DC2626] tabular-nums shrink-0">
                  {String(Math.floor(recordingSeconds / 60)).padStart(2, '0')}:
                  {String(recordingSeconds % 60).padStart(2, '0')}
                </span>
                <span className="text-xs text-slate-700 truncate">
                  {audioLevel > 3
                    ? 'Capturing audio…'
                    : 'Listening — speak closer to your mic'}
                </span>
              </div>
              <div className="w-24 sm:w-32 h-2 bg-red-100 rounded-full overflow-hidden shrink-0">
                <div
                  className="h-full bg-[#DC2626] transition-all duration-75"
                  style={{ width: `${Math.max(4, audioLevel)}%` }}
                />
              </div>
            </div>
          )}

          {voiceNoteStatus && !isListening && (
            <div
              role="status"
              aria-live="polite"
              className={`mt-2 px-3 py-2 rounded-lg text-xs flex items-center justify-between gap-2 ${
                voiceStatusTone === 'success'
                  ? 'bg-emerald-50 border border-emerald-200 text-[#059669] font-semibold'
                  : voiceStatusTone === 'error'
                    ? 'bg-red-50 border border-red-200 text-[#DC2626] font-medium'
                    : 'bg-slate-50 border border-slate-200 text-slate-600'
              }`}
            >
              <span className="inline-flex items-center gap-1.5 min-w-0">
                {voiceStatusTone === 'success' && (
                  <CheckCircle2
                    className="w-4 h-4 text-[#059669] shrink-0"
                    aria-hidden="true"
                  />
                )}
                <span className="truncate">{voiceNoteStatus}</span>
              </span>
              {voiceStatusTone !== 'info' && (
                <button
                  type="button"
                  onClick={() => {
                    setVoiceNoteStatus(null);
                    setTranscriptFlash(false);
                  }}
                  aria-label="Dismiss status message"
                  className="p-0.5 rounded hover:bg-black/5 shrink-0"
                >
                  <X className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              )}
            </div>
          )}
        </div>

        {/* Main Workspace: Compact Pipeline + Live Google Map */}
        <Reveal variant="scale-in" delay={100}>
        <div className="mt-4 bg-white border border-white/80 ring-1 ring-slate-900/5 shadow-lg shadow-slate-900/8 rounded-2xl p-5 lg:p-6 flex flex-col gap-5">
          {/* 3-Card Stage Row: Intake, Triage, Postcode Lock */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            {/* Stage 1: Intake & Translation */}
            <div
              className={`p-4 rounded-xl border border-slate-200 bg-[#F8FAFC] transform transition-all duration-500 ease-out ${
                revealedStage >= 1
                  ? 'opacity-100 translate-y-0 shadow-xs'
                  : 'opacity-25 translate-y-3'
              }`}
            >
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="font-bold text-[#0F172A]">1. Intake</span>
                <span className="font-mono text-[11px] font-semibold text-[#1E3A8A]">
                  {scenario.languageTag}
                </span>
              </div>
              <p className="mt-2 text-xs sm:text-sm font-medium text-[#0F172A] leading-snug">
                {scenario.rawInput}
              </p>
              <div className="mt-2 pt-2 border-t border-slate-200">
                <p className="text-[10px] font-mono uppercase tracking-wide text-slate-400">
                  English Translation
                </p>
                <p className="mt-0.5 text-xs text-slate-700 leading-snug">
                  {scenario.translatedSummary}
                </p>
              </div>
            </div>

            {/* Stage 2: Triage */}
            <div
              className={`p-4 rounded-xl border border-slate-200 bg-[#F8FAFC] transform transition-all duration-500 ease-out ${
                revealedStage >= 2
                  ? 'opacity-100 translate-y-0 shadow-xs'
                  : 'opacity-20 translate-y-3'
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
              className={`p-4 rounded-xl border border-slate-200 bg-[#F8FAFC] transform transition-all duration-500 ease-out ${
                revealedStage >= 3 || isResolvingLive
                  ? 'opacity-100 translate-y-0 shadow-xs'
                  : 'opacity-20 translate-y-3'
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
              className={`lg:col-span-5 flex flex-col gap-4 transform transition-all duration-500 ease-out ${
                revealedStage >= 4 && !isResolvingLive
                  ? 'opacity-100 translate-x-0'
                  : 'opacity-20 translate-x-4'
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
                    {scenario.detectedLanguage &&
                    scenario.detectedLanguage.toLowerCase() !== 'english'
                      ? `${scenario.detectedLanguage} + EN`
                      : 'SMS'}
                  </span>
                </div>
                {scenario.callerFirstAidLocalized &&
                scenario.callerFirstAidLocalized !== scenario.callerFirstAid ? (
                  <div className="flex flex-col gap-2">
                    <p className="text-xs sm:text-sm font-medium text-[#0F172A] leading-snug bg-white border border-emerald-200 rounded-lg p-3">
                      “{scenario.callerFirstAidLocalized}”
                    </p>
                    <p className="text-[11px] text-slate-600 leading-snug px-1">
                      EN: {scenario.callerFirstAid}
                    </p>
                  </div>
                ) : (
                  <p className="text-xs sm:text-sm text-[#0F172A] leading-snug bg-white border border-slate-200 rounded-lg p-3">
                    “{scenario.callerFirstAid}”
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>
        </Reveal>
      </div>
    </section>
  );
};
