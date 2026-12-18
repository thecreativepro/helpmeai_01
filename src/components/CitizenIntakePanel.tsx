import React, { useEffect, useRef, useState } from 'react';
import {
  MapPin,
  MessageSquareText,
  Mic,
  Send,
  Square,
  Volume2,
  AlertCircle,
  CheckCircle2,
} from 'lucide-react';
import { DEMO_SCENARIOS, ILORIN_POSTCODES } from '../data/ilorinData.ts';
import type {
  DemoScenario,
  IntakeChannel,
  TriageResult,
} from '../types/triage.ts';

interface CitizenIntakePanelProps {
  channel: IntakeChannel;
  onChannelChange: (channel: IntakeChannel) => void;
  reportText: string;
  onReportTextChange: (value: string) => void;
  selectedPostcode: string;
  onSelectedPostcodeChange: (value: string) => void;
  isLoading: boolean;
  errorMessage: string | null;
  activeScenarioId: string | null;
  triageResult: TriageResult | null;
  onSubmitReport: (payload: {
    reportText: string;
    channel: IntakeChannel;
    postcodeHint?: string;
    audioBase64?: string;
    audioMimeType?: string;
    scenarioId?: string;
  }) => void;
}

interface SpeechRecognitionAlternativeLike {
  transcript: string;
}

interface SpeechRecognitionResultLike {
  0: SpeechRecognitionAlternativeLike;
  isFinal: boolean;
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

export const CitizenIntakePanel: React.FC<CitizenIntakePanelProps> = ({
  channel,
  onChannelChange,
  reportText,
  onReportTextChange,
  selectedPostcode,
  onSelectedPostcodeChange,
  isLoading,
  errorMessage,
  activeScenarioId,
  triageResult,
  onSubmitReport,
}) => {
  const [isRecording, setIsRecording] = useState(false);
  const [recordingSeconds, setRecordingSeconds] = useState(0);
  const [micError, setMicError] = useState<string | null>(null);
  const [recordedAudio, setRecordedAudio] = useState<{
    base64: string;
    mimeType: string;
    durationSec: number;
  } | null>(null);
  const [feedbackLangTab, setFeedbackLangTab] = useState<'localized' | 'english'>(
    'localized'
  );

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const streamRef = useRef<MediaStream | null>(null);
  const speechRef = useRef<SpeechRecognitionLike | null>(null);
  const timerRef = useRef<number | null>(null);
  const durationRef = useRef(0);

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearInterval(timerRef.current);
      streamRef.current?.getTracks().forEach((t) => t.stop());
      try {
        speechRef.current?.stop();
      } catch {
        // Ignore cleanup stop errors
      }
    };
  }, []);

  const startRecording = async () => {
    setMicError(null);
    setRecordedAudio(null);

    if (!navigator.mediaDevices?.getUserMedia) {
      setMicError(
        'Microphone capture is not available in this browser context. Type or select a demo scenario below.'
      );
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;

      const preferredTypes = [
        'audio/webm;codecs=opus',
        'audio/webm',
        'audio/mp4',
        'audio/ogg',
      ];
      const supportedMime =
        preferredTypes.find((type) => MediaRecorder.isTypeSupported(type)) ?? '';

      const recorder = supportedMime
        ? new MediaRecorder(stream, { mimeType: supportedMime })
        : new MediaRecorder(stream);

      audioChunksRef.current = [];
      recorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      recorder.onstop = async () => {
        const finalMime = recorder.mimeType || 'audio/webm';
        const blob = new Blob(audioChunksRef.current, { type: finalMime });
        stream.getTracks().forEach((t) => t.stop());

        const reader = new FileReader();
        reader.onloadend = () => {
          const dataUrl = typeof reader.result === 'string' ? reader.result : '';
          const base64 = dataUrl.includes(',') ? dataUrl.split(',')[1] : '';
          if (base64) {
            setRecordedAudio({
              base64,
              mimeType: finalMime.split(';')[0],
              durationSec: durationRef.current,
            });
          }
        };
        reader.readAsDataURL(blob);
      };

      // Optional Web Speech API live preview when supported
      const win = window as unknown as {
        SpeechRecognition?: new () => SpeechRecognitionLike;
        webkitSpeechRecognition?: new () => SpeechRecognitionLike;
      };
      const SpeechCtor = win.SpeechRecognition || win.webkitSpeechRecognition;
      if (SpeechCtor) {
        try {
          const recognition = new SpeechCtor();
          recognition.continuous = true;
          recognition.interimResults = true;
          recognition.lang = 'en-NG';
          recognition.onresult = (event) => {
            let combined = '';
            for (let i = 0; i < event.results.length; i++) {
              combined += event.results[i][0].transcript + ' ';
            }
            const clean = combined.trim();
            if (clean) onReportTextChange(clean);
          };
          recognition.onerror = () => {
            // Audio blob fallback still captures speech for Gemini
          };
          recognition.start();
          speechRef.current = recognition;
        } catch {
          // Ignore speech preview failures
        }
      }

      durationRef.current = 0;
      setRecordingSeconds(0);
      timerRef.current = window.setInterval(() => {
        durationRef.current += 1;
        setRecordingSeconds(durationRef.current);
      }, 1000);

      recorder.start(250);
      mediaRecorderRef.current = recorder;
      setIsRecording(true);
    } catch {
      setMicError(
        'Microphone permission was denied or unavailable. You can type a report or run any preset scenario.'
      );
    }
  };

  const stopRecording = () => {
    if (timerRef.current) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
    try {
      speechRef.current?.stop();
    } catch {
      // Ignore stop error
    }
    if (
      mediaRecorderRef.current &&
      mediaRecorderRef.current.state !== 'inactive'
    ) {
      mediaRecorderRef.current.stop();
    }
    setIsRecording(false);
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isLoading) return;

    const trimmedText = reportText.trim();
    const trimmedPostcode = selectedPostcode.trim();

    if (!trimmedText && !trimmedPostcode && !recordedAudio) return;

    onSubmitReport({
      reportText:
        trimmedText ||
        (trimmedPostcode
          ? `Emergency reported at NIPOST postcode ${trimmedPostcode}.`
          : 'Audio emergency voice note.'),
      channel,
      postcodeHint: trimmedPostcode || undefined,
      audioBase64: recordedAudio?.base64,
      audioMimeType: recordedAudio?.mimeType,
    });
  };

  const handleScenarioClick = (scenario: DemoScenario) => {
    if (isLoading) return;
    setMicError(null);
    setRecordedAudio(null);
    onChannelChange(scenario.channel);
    onReportTextChange(scenario.text);
    onSelectedPostcodeChange(scenario.postcodeHint ?? '');

    onSubmitReport({
      reportText: scenario.text,
      channel: scenario.channel,
      postcodeHint: scenario.postcodeHint,
      scenarioId: scenario.id,
    });
  };

  const formatTimer = (sec: number) => {
    const mins = Math.floor(sec / 60)
      .toString()
      .padStart(2, '0');
    const rem = (sec % 60).toString().padStart(2, '0');
    return `${mins}:${rem}`;
  };

  const canSubmit =
    !isLoading &&
    (reportText.trim().length > 0 ||
      selectedPostcode.trim().length > 0 ||
      recordedAudio !== null);

  return (
    <section
      aria-label="Citizen Emergency Intake Simulator"
      className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col gap-6"
    >
      <div>
        <div className="flex items-center justify-between gap-3">
          <h1 className="text-lg font-bold tracking-tight text-slate-900">
            Citizen Intake Simulator
          </h1>
          <span className="text-xs font-mono text-slate-500 tabular-nums">
            Ilorin · 112 / NIPOST
          </span>
        </div>
        <p className="mt-1 text-sm text-slate-600 leading-relaxed">
          Simulate incoming distress voice notes, WhatsApp/SMS reports, or direct
          Nigerian digital postcodes.
        </p>
      </div>

      {/* Intake Channel Selector */}
      <div
        role="tablist"
        aria-label="Intake Channel"
        className="grid grid-cols-3 gap-1 p-1 bg-slate-100 rounded-lg"
      >
        <button
          type="button"
          role="tab"
          aria-selected={channel === 'voice'}
          onClick={() => onChannelChange('voice')}
          className={`flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 ${
            channel === 'voice'
              ? 'bg-white text-slate-900 shadow-xs'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <Mic className="w-3.5 h-3.5" aria-hidden="true" />
          Voice Note
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={channel === 'whatsapp'}
          onClick={() => onChannelChange('whatsapp')}
          className={`flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 ${
            channel === 'whatsapp'
              ? 'bg-white text-slate-900 shadow-xs'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <MessageSquareText className="w-3.5 h-3.5" aria-hidden="true" />
          WhatsApp / SMS
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={channel === 'postcode'}
          onClick={() => onChannelChange('postcode')}
          className={`flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 ${
            channel === 'postcode'
              ? 'bg-white text-slate-900 shadow-xs'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <MapPin className="w-3.5 h-3.5" aria-hidden="true" />
          Postcode
        </button>
      </div>

      {/* Intake Form */}
      <form onSubmit={handleFormSubmit} className="flex flex-col gap-4">
        {channel === 'voice' && (
          <div className="p-4 rounded-lg bg-slate-50 border border-slate-200 flex flex-col gap-3">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-xs font-semibold text-slate-900">
                  Live Voice Intake (English / Yoruba / Pidgin)
                </p>
                <p className="text-xs text-slate-500 mt-0.5">
                  Record directly or dictate into transcript field
                </p>
              </div>
              {isRecording ? (
                <button
                  type="button"
                  onClick={stopRecording}
                  className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-[#DC2626] rounded-lg hover:bg-red-700 transition-colors whitespace-nowrap shrink-0"
                >
                  <Square className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
                  Stop ({formatTimer(recordingSeconds)})
                </button>
              ) : (
                <button
                  type="button"
                  onClick={startRecording}
                  disabled={isLoading}
                  className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#1E3A8A] bg-white border border-slate-300 rounded-lg hover:bg-slate-100 transition-colors whitespace-nowrap shrink-0 disabled:opacity-50"
                >
                  <Mic className="w-3.5 h-3.5" aria-hidden="true" />
                  Record Voice
                </button>
              )}
            </div>

            {isRecording && (
              <div className="flex items-center justify-between gap-3 pt-1">
                <div className="flex items-center gap-1 h-4" aria-hidden="true">
                  {[0.4, 0.8, 1, 0.6, 0.9, 0.5, 0.85, 0.45].map((h, i) => (
                    <span
                      key={i}
                      className="w-1 bg-[#DC2626] rounded-full animate-pulse"
                      style={{
                        height: `${Math.round(h * 16)}px`,
                        animationDelay: `${i * 90}ms`,
                      }}
                    />
                  ))}
                </div>
                <span className="text-xs font-mono text-[#DC2626] tabular-nums">
                  Capturing audio stream · {formatTimer(recordingSeconds)}
                </span>
              </div>
            )}

            {recordedAudio && !isRecording && (
              <div className="flex items-center justify-between text-xs text-emerald-700 pt-1">
                <span className="flex items-center gap-1.5 font-medium">
                  <Volume2 className="w-3.5 h-3.5" aria-hidden="true" />
                  Voice clip ready ({recordedAudio.durationSec}s · {recordedAudio.mimeType})
                </span>
                <button
                  type="button"
                  onClick={() => setRecordedAudio(null)}
                  className="text-slate-500 hover:text-slate-900 underline"
                >
                  Clear audio
                </button>
              </div>
            )}

            {micError && (
              <p className="text-xs text-amber-700 flex items-start gap-1.5">
                <AlertCircle className="w-3.5 h-3.5 mt-0.5 shrink-0" aria-hidden="true" />
                <span>{micError}</span>
              </p>
            )}
          </div>
        )}

        {channel === 'postcode' && (
          <div className="flex flex-col gap-2">
            <label
              htmlFor="nipost-postcode-select"
              className="text-xs font-semibold text-slate-700"
            >
              NIPOST Digital Postcode (Ilorin Grid)
            </label>
            <select
              id="nipost-postcode-select"
              value={selectedPostcode}
              onChange={(e) => onSelectedPostcodeChange(e.target.value)}
              className="w-full px-3 py-2.5 text-sm font-mono bg-white border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:border-[#1E3A8A]"
            >
              <option value="">Select or type postcode below...</option>
              {ILORIN_POSTCODES.map((rec) => (
                <option key={rec.postcode} value={rec.postcode}>
                  {rec.postcode} — {rec.zoneName} ({rec.lga})
                </option>
              ))}
            </select>
          </div>
        )}

        <div className="flex flex-col gap-1.5">
          <div className="flex items-center justify-between">
            <label
              htmlFor="emergency-report-input"
              className="text-xs font-semibold text-slate-700"
            >
              {channel === 'voice'
                ? 'Voice Transcript / Caller Statement'
                : channel === 'postcode'
                  ? 'Incident Details & Postcode Context'
                  : 'Incoming WhatsApp / SMS Message'}
            </label>
            <span className="text-xs font-mono text-slate-400 tabular-nums">
              {reportText.length} chars
            </span>
          </div>
          <textarea
            id="emergency-report-input"
            rows={4}
            value={reportText}
            onChange={(e) => onReportTextChange(e.target.value)}
            placeholder={
              channel === 'postcode'
                ? 'e.g. Heavy smoke at postcode 240102-KW-ILR-048 behind Sabo Line market...'
                : 'Describe the emergency in English, Yoruba, or Nigerian Pidgin (include any Ilorin landmark or NIPOST postcode)...'
            }
            className="w-full px-3.5 py-2.5 text-sm text-slate-900 bg-white border border-slate-300 rounded-lg placeholder:text-slate-400 focus:outline-none focus:border-[#1E3A8A] resize-y"
          />
        </div>

        {errorMessage && (
          <div
            role="alert"
            className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-[#DC2626] flex items-start gap-2"
          >
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
            <span>{errorMessage}</span>
          </div>
        )}

        <button
          type="submit"
          disabled={!canSubmit}
          className="w-full flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-[#1E3A8A] rounded-lg hover:bg-[#172E6E] transition-colors disabled:opacity-45 disabled:cursor-not-allowed focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E3A8A]"
        >
          <Send className="w-4 h-4" aria-hidden="true" />
          {isLoading ? 'Running Gemini Triage Pipeline...' : 'Run Autonomous Triage'}
        </button>
      </form>

      {/* One-Click Demo Scenarios */}
      <div className="pt-4 border-t border-slate-200 flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <h2 className="text-xs font-semibold text-slate-900">
            One-Click Ilorin Demo Scenarios
          </h2>
          <span className="text-xs text-slate-500">Auto-runs triage</span>
        </div>

        <div className="flex flex-col gap-2">
          {DEMO_SCENARIOS.map((scenario) => {
            const isActive = activeScenarioId === scenario.id;
            return (
              <button
                key={scenario.id}
                type="button"
                disabled={isLoading}
                onClick={() => handleScenarioClick(scenario)}
                className={`w-full text-left p-3 rounded-lg border transition-colors disabled:opacity-50 ${
                  isActive
                    ? 'bg-slate-50 border-[#1E3A8A]'
                    : 'bg-white border-slate-200 hover:border-slate-300 hover:bg-slate-50'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-slate-900">
                    {scenario.label}
                  </span>
                  <span className="text-[11px] font-mono text-slate-500 shrink-0">
                    {scenario.channel}
                  </span>
                </div>
                <p className="mt-1 text-xs text-slate-600 line-clamp-2 leading-relaxed">
                  “{scenario.text}”
                </p>
              </button>
            );
          })}
        </div>
      </div>

      {/* Citizen First-Aid & Safety Reply Preview */}
      {triageResult && (
        <div className="pt-4 border-t border-slate-200 flex flex-col gap-3">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5">
              <CheckCircle2
                className="w-4 h-4 text-[#059669] shrink-0"
                aria-hidden="true"
              />
              <h2 className="text-xs font-semibold text-slate-900">
                Citizen First-Aid & Safety Reply
              </h2>
            </div>
            <div className="flex items-center gap-1 p-0.5 bg-slate-100 rounded-md">
              <button
                type="button"
                onClick={() => setFeedbackLangTab('localized')}
                className={`px-2 py-1 text-[11px] font-medium rounded transition-colors ${
                  feedbackLangTab === 'localized'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Caller Language
              </button>
              <button
                type="button"
                onClick={() => setFeedbackLangTab('english')}
                className={`px-2 py-1 text-[11px] font-medium rounded transition-colors ${
                  feedbackLangTab === 'english'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                English
              </button>
            </div>
          </div>

          <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200">
            <div className="flex items-center justify-between text-[11px] text-slate-500 mb-1.5">
              <span>
                Outbound via{' '}
                {triageResult.channel === 'voice'
                  ? 'Voice + SMS Callback'
                  : 'WhatsApp / SMS'}
              </span>
              <span className="font-mono">
                {triageResult.step1_intake.detectedLanguage}
              </span>
            </div>
            <p className="text-xs text-slate-800 leading-relaxed">
              {feedbackLangTab === 'localized'
                ? triageResult.step4_dispatch.citizenFeedbackLocalized
                : triageResult.step4_dispatch.citizenFeedbackEnglish}
            </p>
          </div>
        </div>
      )}
    </section>
  );
};
