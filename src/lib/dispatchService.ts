import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';
import {
  ILORIN_POSTCODES,
  ILORIN_RESPONDER_ASSETS,
  haversineKm,
} from '../data/ilorinData.ts';
import type { IntakeChannel, TriageResult } from '../types/triage.ts';

export interface DispatchEnvConfig {
  geminiApiKey?: string;
  mapsApiKey?: string;
  appUrl?: string;
}

const TRIAGE_SYSTEM_INSTRUCTION = `You are Emerge AI, an autonomous civic emergency triage, spatial postcode resolution, and dispatch orchestration engine for Ilorin, Kwara State, Nigeria.

You operate on Nigeria's NIPOST digital alphanumeric postcode architecture and coordinate life-safety dispatch across Ilorin South, Ilorin West, and Ilorin East LGAs.

AUTHORITATIVE ILORIN NIPOST POSTCODE DIRECTORY:
${JSON.stringify(ILORIN_POSTCODES, null, 2)}

AUTHORITATIVE ILORIN EMERGENCY RESPONDER ASSETS:
${JSON.stringify(ILORIN_RESPONDER_ASSETS, null, 2)}

STRICT TRIAGE RULES:
1. Step 1 (Intake & Multilingual Translation):
   - Detect the caller's language accurately (English, Yoruba, Nigerian Pidgin, or mixed Yoruba/Pidgin).
   - If audio is provided, transcribe verbatim in originalText first, then translate cleanly into unambiguous clinical/dispatch English in englishTranslation.
   - Understand local Nigerian & Ilorin context: "okada" = commercial motorcycle, "jam" = hit/struck, "bleed plenty" = severe hemorrhage, "pregnant woman" = high-risk obstetric/maternal trauma, "gutter blockage" = non-life-threatening municipal drainage hazard.
2. Step 2 (Severity & Incident Classification):
   - CRITICAL: Active life threat, severe maternal hemorrhage, multiple trapped RTA victims, active residential/commercial fire outbreak, severe trauma.
   - URGENT: Moderate injury or medical event needing prompt hospital response without immediate multi-casualty collapse.
   - NON-CRITICAL: Minor municipal hazards, blocked drainage, duplicate/low-urgency civic complaints (set isDuplicateOrNonEmergency = true when appropriate).
   - incidentType must be one of: "Maternal", "Trauma/RTA", "Fire", "Civic Hazard", "Medical".
3. Step 3 (Postcode & Last-100-Meter Spatial Lock):
   - Match explicit postcodes (e.g. "240102-KW-ILR-048") or landmark descriptions (e.g. "Tanke Tipper Garage", "Post Office flyover towards Challenge", "Taiwo Isale") to the exact matching record from the AUTHORITATIVE ILORIN NIPOST POSTCODE DIRECTORY.
   - Copy the exact postcode, zoneName, lga, latitude, longitude, and last100mAccessNote from that record.
4. Step 4 (Unit Matching & Automated Dispatch):
   - Select the optimal primaryUnitId from AUTHORITATIVE ILORIN EMERGENCY RESPONDER ASSETS based on BOTH required emergency capability AND geographic proximity to the locked postcode.
   - Write a crisp, actionable responderAlertPayload formatted like a real CAD/SMS dispatch bulletin (including postcode, coordinates, casualties, and last-100m road access guidance).
   - Write calm, medically safe, immediately actionable citizenFeedbackEnglish AND citizenFeedbackLocalized.`;

const triageResponseSchema = {
  type: Type.OBJECT,
  properties: {
    step1_intake: {
      type: Type.OBJECT,
      properties: {
        originalText: { type: Type.STRING },
        detectedLanguage: { type: Type.STRING },
        englishTranslation: { type: Type.STRING },
        confidenceNote: { type: Type.STRING },
      },
      required: [
        'originalText',
        'detectedLanguage',
        'englishTranslation',
        'confidenceNote',
      ],
    },
    step2_triage: {
      type: Type.OBJECT,
      properties: {
        severity: {
          type: Type.STRING,
          enum: ['CRITICAL', 'URGENT', 'NON-CRITICAL'],
        },
        incidentType: {
          type: Type.STRING,
          enum: ['Maternal', 'Trauma/RTA', 'Fire', 'Civic Hazard', 'Medical'],
        },
        isDuplicateOrNonEmergency: { type: Type.BOOLEAN },
        triageRationale: { type: Type.STRING },
        estimatedCasualties: { type: Type.INTEGER },
        requiredCapabilities: {
          type: Type.ARRAY,
          items: { type: Type.STRING },
        },
      },
      required: [
        'severity',
        'incidentType',
        'isDuplicateOrNonEmergency',
        'triageRationale',
        'estimatedCasualties',
        'requiredCapabilities',
      ],
    },
    step3_spatialLock: {
      type: Type.OBJECT,
      properties: {
        matchedPostcode: { type: Type.STRING },
        zoneName: { type: Type.STRING },
        lga: {
          type: Type.STRING,
          enum: ['Ilorin South', 'Ilorin West', 'Ilorin East'],
        },
        latitude: { type: Type.NUMBER },
        longitude: { type: Type.NUMBER },
        landmarkSummary: { type: Type.STRING },
        last100mAccessNote: { type: Type.STRING },
        matchMethod: { type: Type.STRING },
      },
      required: [
        'matchedPostcode',
        'zoneName',
        'lga',
        'latitude',
        'longitude',
        'landmarkSummary',
        'last100mAccessNote',
        'matchMethod',
      ],
    },
    step4_dispatch: {
      type: Type.OBJECT,
      properties: {
        primaryUnitId: { type: Type.STRING },
        primaryUnitName: { type: Type.STRING },
        backupUnitName: { type: Type.STRING },
        dispatchAction: {
          type: Type.STRING,
          enum: [
            'IMMEDIATE_CODE_RED_DISPATCH',
            'PRIORITY_UNIT_DISPATCH',
            'MUNICIPAL_QUEUE_ROUTING',
          ],
        },
        estimatedEtaMinutes: { type: Type.INTEGER },
        distanceKm: { type: Type.NUMBER },
        responderAlertPayload: { type: Type.STRING },
        citizenFeedbackEnglish: { type: Type.STRING },
        citizenFeedbackLocalized: { type: Type.STRING },
      },
      required: [
        'primaryUnitId',
        'primaryUnitName',
        'backupUnitName',
        'dispatchAction',
        'estimatedEtaMinutes',
        'distanceKm',
        'responderAlertPayload',
        'citizenFeedbackEnglish',
        'citizenFeedbackLocalized',
      ],
    },
  },
  required: [
    'step1_intake',
    'step2_triage',
    'step3_spatialLock',
    'step4_dispatch',
  ],
};

function createAiClient(apiKey: string) {
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function createAudioAiClient(apiKey: string) {
  return new GoogleGenAI({
    apiKey,
    apiVersion: 'v1beta',
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function normalizeAudioMimeType(rawMime: string): string {
  const base = rawMime.split(';')[0].trim().toLowerCase();
  if (base === 'audio/x-m4a' || base === 'audio/m4a') return 'audio/mp4';
  if (base === 'audio/mpeg' || base === 'audio/mpga') return 'audio/mp3';
  if (base === 'audio/x-wav' || base === 'audio/wave') return 'audio/wav';
  return base || 'audio/webm';
}

export async function transcribeLiveAudioChunk(
  body: {
    audioBase64?: string;
    audioMimeType?: string;
    languageHint?: string;
  },
  env: DispatchEnvConfig
): Promise<{ status: number; payload: unknown }> {
  const { audioBase64, audioMimeType, languageHint = 'auto' } = body;
  if (!audioBase64 || !audioMimeType) {
    return { status: 400, payload: { error: 'Missing audio data.' } };
  }
  if (!env.geminiApiKey) {
    return { status: 500, payload: { error: 'GEMINI_API_KEY not configured.' } };
  }

  const audioAi = createAudioAiClient(env.geminiApiKey);
  const cleanMime = normalizeAudioMimeType(audioMimeType);
  const sttHint =
    languageHint && languageHint !== 'auto'
      ? `The speaker is likely using ${languageHint}.`
      : 'The speaker may use Yoruba, Nigerian Pidgin, English, or code-switching.';

  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    const sttRes = await Promise.race([
      audioAi.interactions.create({
        model: 'gemini-3.5-transcribe',
        input: [
          {
            type: 'audio',
            mime_type: cleanMime,
            data: audioBase64,
          },
          {
            type: 'text',
            text: `Transcribe verbatim without translating. ${sttHint} Kwara/Ilorin places: Tanke, Tipper Garage, Oke Odo, Sabo Line, Maraba, Oja Oba, Post Office, Challenge, Adewole, Taiwo Isale, Sobi, UNILORIN, UITH, Offa.`,
          },
        ],
        store: false,
      }),
      new Promise<never>((_, reject) => {
        timer = setTimeout(() => reject(new Error('STT_TIMEOUT')), 8000);
      }),
    ]);

    return {
      status: 200,
      payload: { transcript: (sttRes.output_text ?? '').trim() },
    };
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    return { status: 502, payload: { error: msg, transcript: '' } };
  } finally {
    if (timer) clearTimeout(timer);
  }
}

export async function runTriagePipeline(
  body: {
    reportText?: string;
    channel?: IntakeChannel;
    postcodeHint?: string;
    audioBase64?: string;
    audioMimeType?: string;
  },
  env: DispatchEnvConfig
): Promise<{ status: number; payload: unknown }> {
  if (!env.geminiApiKey) {
    return {
      status: 500,
      payload: {
        error: 'GEMINI_API_KEY is not configured in environment secrets.',
      },
    };
  }

  const {
    reportText,
    channel = 'whatsapp',
    postcodeHint,
    audioBase64,
    audioMimeType,
  } = body;

  const trimmedText = (reportText ?? '').trim();
  const trimmedPostcode = (postcodeHint ?? '').trim();

  if (!trimmedText && !audioBase64) {
    return {
      status: 400,
      payload: {
        error:
          'Provide either an emergency report message, a postcode, or a recorded voice note.',
      },
    };
  }

  const parts: Array<
    { text: string } | { inlineData: { mimeType: string; data: string } }
  > = [];

  if (audioBase64 && audioMimeType) {
    parts.push({
      inlineData: {
        mimeType: audioMimeType,
        data: audioBase64,
      },
    });
    parts.push({
      text: `Listen to this emergency voice note from a citizen in Ilorin, Kwara State (intake channel: ${channel}). ${
        trimmedText ? `Supplemental transcript/note: "${trimmedText}".` : ''
      } ${
        trimmedPostcode ? `Explicit postcode hint: "${trimmedPostcode}".` : ''
      } Perform full 4-step triage and spatial postcode resolution.`,
    });
  } else {
    parts.push({
      text: `Incoming emergency report via ${channel.toUpperCase()} channel:
Report Text: "${trimmedText}"
${trimmedPostcode ? `Selected Postcode Input: "${trimmedPostcode}"` : ''}

Perform full 4-step triage, NIPOST digital postcode spatial lock, responder unit matching, CAD dispatch payload generation, and caller first-aid response.`,
    });
  }

  const ai = createAiClient(env.geminiApiKey);
  const modelsToTry = [
    { model: 'gemini-4-hydrogen', thinkingLevel: ThinkingLevel.LOW },
    { model: 'gemini-4-hydrogen', thinkingLevel: ThinkingLevel.LOW },
    { model: 'gemini-3.1-flash-lite', thinkingLevel: ThinkingLevel.MINIMAL },
  ];

  let response = null;
  let lastError: unknown = null;

  for (let attempt = 0; attempt < modelsToTry.length; attempt++) {
    const { model, thinkingLevel } = modelsToTry[attempt];
    try {
      response = await ai.models.generateContent({
        model,
        contents: { parts },
        config: {
          systemInstruction: TRIAGE_SYSTEM_INSTRUCTION,
          responseMimeType: 'application/json',
          responseSchema: triageResponseSchema,
          thinkingConfig: { thinkingLevel },
        },
      });
      break;
    } catch (err) {
      lastError = err;
      const msg = err instanceof Error ? err.message : String(err);
      const isTransient =
        msg.includes('503') || msg.includes('UNAVAILABLE') || msg.includes('429');
      if (!isTransient || attempt === modelsToTry.length - 1) {
        throw err;
      }
      await new Promise((r) => setTimeout(r, 750 * (attempt + 1)));
    }
  }

  if (!response) {
    throw lastError ?? new Error('No response from Gemini');
  }

  const rawJson = (response.text ?? '').trim();
  if (!rawJson) {
    return {
      status: 502,
      payload: {
        error: 'Gemini returned an empty triage response. Please retry.',
      },
    };
  }

  const parsed = JSON.parse(rawJson) as Omit<
    TriageResult,
    'incidentId' | 'timestamp' | 'channel'
  >;

  const matchedRecord =
    ILORIN_POSTCODES.find(
      (p) => p.postcode === parsed.step3_spatialLock.matchedPostcode
    ) ??
    ILORIN_POSTCODES.find((p) =>
      p.zoneName
        .toLowerCase()
        .includes(parsed.step3_spatialLock.zoneName.toLowerCase())
    ) ??
    ILORIN_POSTCODES[0];

  const matchedUnit =
    ILORIN_RESPONDER_ASSETS.find(
      (u) => u.id === parsed.step4_dispatch.primaryUnitId
    ) ??
    ILORIN_RESPONDER_ASSETS.find((u) =>
      u.name
        .toLowerCase()
        .includes(parsed.step4_dispatch.primaryUnitName.toLowerCase())
    ) ??
    ILORIN_RESPONDER_ASSETS[0];

  const exactDistanceKm = haversineKm(
    matchedUnit.latitude,
    matchedUnit.longitude,
    matchedRecord.latitude,
    matchedRecord.longitude
  );
  const realisticEta = Math.max(
    3,
    Math.round((exactDistanceKm / 32) * 60) + 2
  );

  const incidentId = `ILR-${new Date()
    .toISOString()
    .slice(11, 19)
    .replace(/:/g, '')}-${Math.floor(100 + Math.random() * 900)}`;

  const finalResult: TriageResult = {
    incidentId,
    timestamp: new Date().toISOString(),
    channel,
    step1_intake: parsed.step1_intake,
    step2_triage: parsed.step2_triage,
    step3_spatialLock: {
      ...parsed.step3_spatialLock,
      matchedPostcode: matchedRecord.postcode,
      zoneName: matchedRecord.zoneName,
      lga: matchedRecord.lga,
      latitude: matchedRecord.latitude,
      longitude: matchedRecord.longitude,
      last100mAccessNote:
        parsed.step3_spatialLock.last100mAccessNote || matchedRecord.accessNote,
    },
    step4_dispatch: {
      ...parsed.step4_dispatch,
      primaryUnitId: matchedUnit.id,
      primaryUnitName: matchedUnit.name,
      distanceKm: exactDistanceKm,
      estimatedEtaMinutes:
        parsed.step4_dispatch.estimatedEtaMinutes > 0
          ? parsed.step4_dispatch.estimatedEtaMinutes
          : realisticEta,
    },
  };

  return { status: 200, payload: finalResult };
}

export async function resolveRealtimePostcode(
  body: {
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
  },
  env: DispatchEnvConfig
): Promise<{ status: number; payload: unknown }> {
  const {
    reportText = '',
    latitude,
    longitude,
    channelLabel = 'Live Intake',
    languageHint = 'auto',
    audioBase64,
    audioMimeType,
    formattedAddress: clientFormattedAddress,
    googlePostalCode: clientPostalCode,
    plusCode: clientPlusCode,
    placeId: clientPlaceId,
  } = body;

  const hasCoords =
    typeof latitude === 'number' &&
    Number.isFinite(latitude) &&
    typeof longitude === 'number' &&
    Number.isFinite(longitude);

  const hasAudio = Boolean(audioBase64 && audioMimeType);
  const trimmedText = reportText.trim();
  if (!trimmedText && !hasCoords && !hasAudio) {
    return {
      status: 400,
      payload: {
        error:
          'Provide an emergency report, voice recording, place, or live GPS coordinates.',
      },
    };
  }

  if (!env.geminiApiKey) {
    return {
      status: 500,
      payload: {
        error: 'GEMINI_API_KEY is not configured for live postcode resolution.',
      },
    };
  }

  const mapsApiKey = env.mapsApiKey || '';
  const appReferer = env.appUrl || 'http://localhost:3000/';
  let mapsQuotaExceeded = false;

  interface GeocodeInfo {
    lat?: number;
    lng?: number;
    formattedAddress?: string;
    postalCode?: string;
    plusCode?: string;
    placeId?: string;
    lgaHint?: string;
    source: 'Google Maps' | 'Nominatim';
  }

  let geoInfo: GeocodeInfo | null = null;

  if (hasCoords && mapsApiKey && !clientFormattedAddress) {
    try {
      const revUrl = new URL(
        'https://geocode.googleapis.com/v4/geocode/location'
      );
      revUrl.searchParams.set('location.latitude', String(latitude));
      revUrl.searchParams.set('location.longitude', String(longitude));
      revUrl.searchParams.set('languageCode', 'en');
      revUrl.searchParams.set('regionCode', 'NG');

      const gRes = await fetch(revUrl.toString(), {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'X-Goog-Api-Key': mapsApiKey,
          'X-Goog-FieldMask':
            'results.placeId,results.location,results.formattedAddress,results.postalAddress,results.addressComponents,results.plusCode',
          'X-Goog-Maps-Solution-ID': 'gmp_mcp_codeassist_v1_aistudio',
          Referer: appReferer,
        },
        signal: AbortSignal.timeout(2500),
      });

      if (gRes.status === 429) {
        mapsQuotaExceeded = true;
      } else if (gRes.ok) {
        const gJson = (await gRes.json()) as {
          results?: Array<{
            placeId?: string;
            formattedAddress?: string;
            location?: { latitude?: number; longitude?: number };
            postalAddress?: { postalCode?: string };
            plusCode?: { globalCode?: string; compoundCode?: string };
            addressComponents?: Array<{
              longText?: string;
              types?: string[];
            }>;
          }>;
          error?: { status?: string };
        };
        if (gJson.error?.status === 'RESOURCE_EXHAUSTED') {
          mapsQuotaExceeded = true;
        }
        const top = gJson.results?.[0];
        if (top) {
          const lgaComp = top.addressComponents?.find((c) =>
            c.types?.includes('administrative_area_level_2')
          );
          geoInfo = {
            lat: top.location?.latitude ?? latitude,
            lng: top.location?.longitude ?? longitude,
            formattedAddress: top.formattedAddress,
            postalCode: top.postalAddress?.postalCode,
            plusCode: top.plusCode?.compoundCode || top.plusCode?.globalCode,
            placeId: top.placeId,
            lgaHint: lgaComp?.longText,
            source: 'Google Maps',
          };
        }
      }
    } catch {
      // Fall back cleanly to Nominatim below
    }
  }

  if (hasCoords && !geoInfo && !clientFormattedAddress) {
    try {
      const nomRes = await fetch(
        `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${latitude}&lon=${longitude}&zoom=18&addressdetails=1`,
        {
          headers: {
            'User-Agent': 'HELPME-AI-Kwara-Dispatch/1.0',
            'Accept-Language': 'en',
          },
          signal: AbortSignal.timeout(2000),
        }
      );
      if (nomRes.ok) {
        const nomJson = (await nomRes.json()) as {
          display_name?: string;
          lat?: string;
          lon?: string;
          address?: Record<string, string>;
        };
        const addr = nomJson.address ?? {};
        geoInfo = {
          formattedAddress: nomJson.display_name,
          postalCode: addr.postcode,
          lgaHint: addr.county || addr.city_district || addr.suburb,
          lat: nomJson.lat ? Number(nomJson.lat) : latitude,
          lng: nomJson.lon ? Number(nomJson.lon) : longitude,
          source: 'Nominatim',
        };
      }
    } catch {
      // Continue with raw coordinates
    }
  }

  if (hasCoords && clientFormattedAddress) {
    geoInfo = {
      lat: latitude,
      lng: longitude,
      formattedAddress: clientFormattedAddress,
      postalCode: clientPostalCode,
      plusCode: clientPlusCode,
      placeId: clientPlaceId,
      source: 'Google Maps',
    };
  }

  const resolveJsonSchema = {
    type: 'object',
    properties: {
      detectedLanguage: {
        type: 'string',
        description:
          'Exact language detected, e.g. "Yoruba", "Nigerian Pidgin", "Yoruba + Nigerian Pidgin", "Yoruba + English", or "English".',
      },
      languageTag: {
        type: 'string',
        description:
          'Short badge like "Yoruba → English", "Pidgin → English", "Yoruba + Pidgin → English", or "English".',
      },
      originalTranscript: {
        type: 'string',
        description:
          'Verbatim text from the caller (if audio was given, transcribe the spoken Yoruba, Pidgin, or English faithfully; never translate inside this field).',
      },
      translatedSummary: {
        type: 'string',
        description:
          'Accurate, natural, unambiguous clinical English translation of the emergency report (1–2 concise sentences).',
      },
      severity: {
        type: 'string',
        enum: ['CRITICAL', 'URGENT', 'MODERATE'],
      },
      incidentType: { type: 'string' },
      geocodeSearchQuery: { type: 'string' },
      stateCode: { type: 'string' },
      lgaCode: { type: 'string' },
      lgaName: { type: 'string' },
      nipostSixDigitPostcode: { type: 'string' },
      polygonLandmark: { type: 'string' },
      fallbackLatitude: { type: 'number' },
      fallbackLongitude: { type: 'number' },
      accessNote: { type: 'string' },
      callerFirstAid: {
        type: 'string',
        description: 'Calm, concise first-aid guidance in plain English.',
      },
      callerFirstAidLocalized: {
        type: 'string',
        description:
          'Same calm first-aid guidance written naturally in the caller’s own language (Yoruba if Yoruba caller, Nigerian Pidgin if Pidgin caller, or English if English caller).',
      },
    },
    required: [
      'detectedLanguage',
      'languageTag',
      'originalTranscript',
      'translatedSummary',
      'severity',
      'incidentType',
      'geocodeSearchQuery',
      'stateCode',
      'lgaCode',
      'lgaName',
      'nipostSixDigitPostcode',
      'polygonLandmark',
      'fallbackLatitude',
      'fallbackLongitude',
      'accessNote',
      'callerFirstAid',
      'callerFirstAidLocalized',
    ],
  };

  const ai = createAiClient(env.geminiApiKey);
  const runWithTimeout = async <T>(
    promise: Promise<T>,
    ms: number
  ): Promise<T> => {
    let timer: ReturnType<typeof setTimeout> | undefined;
    try {
      return await Promise.race([
        promise,
        new Promise<T>((_, reject) => {
          timer = setTimeout(
            () => reject(new Error(`AI_TIMEOUT after ${ms}ms`)),
            ms
          );
        }),
      ]);
    } finally {
      if (timer) clearTimeout(timer);
    }
  };

  let transcribedAudioText = '';
  if (hasAudio && audioBase64 && audioMimeType) {
    const audioAi = createAudioAiClient(env.geminiApiKey);
    const cleanMime = normalizeAudioMimeType(audioMimeType);
    const sttHint =
      languageHint && languageHint !== 'auto'
        ? `The speaker is likely using ${languageHint}.`
        : 'The speaker may use Yoruba, Nigerian Pidgin, English, or code-switching between them.';

    try {
      const sttRes = await runWithTimeout(
        audioAi.interactions.create({
          model: 'gemini-3.5-transcribe',
          input: [
            {
              type: 'audio',
              mime_type: cleanMime,
              data: audioBase64,
            },
            {
              type: 'text',
              text: `Transcribe this emergency voice note accurately in the exact language spoken without translating. ${sttHint} Common Kwara State / Ilorin place names include Tanke, Tipper Garage, Oke Odo, Sabo Line, Maraba, Oja Oba, Post Office, Challenge, Adewole, Taiwo Isale, Fate, Gaa Akanbi, Sobi, UNILORIN, UITH, Offa.`,
            },
          ],
          store: false,
        }),
        15000
      );
      transcribedAudioText = (sttRes.output_text ?? '').trim();
    } catch (sttErr) {
      const sttMsg = sttErr instanceof Error ? sttErr.message : String(sttErr);
      console.error('[HELPME STT Error]:', sttMsg);
      if (!trimmedText) {
        return {
          status: 502,
          payload: {
            error: `Audio transcription failed (${sttMsg}). Please record again or type your message.`,
          },
        };
      }
    }

    if (!transcribedAudioText && !trimmedText) {
      return {
        status: 422,
        payload: {
          error:
            'No speech was detected in your recording. Speak closer to the microphone for at least 2 seconds and try again.',
        },
      };
    }
  }

  const effectiveReportText =
    transcribedAudioText && trimmedText
      ? `${transcribedAudioText} (Additional note: ${trimmedText})`
      : transcribedAudioText || trimmedText;

  const hintText =
    languageHint && languageHint !== 'auto'
      ? `Caller language hint: ${languageHint}.`
      : 'Detect language automatically (Yoruba, Nigerian Pidgin, mixed code-switching, or English).';

  const promptContext = hasCoords
    ? `${hintText}
Live Coordinates: ${latitude}, ${longitude}.
Geocoded Address: ${
        geoInfo?.formattedAddress ||
        clientFormattedAddress ||
        'Infer nearest Ilorin / Nigerian street from coordinates'
      }.
Postal Hint: ${geoInfo?.postalCode || clientPostalCode || 'Unknown'}.
LGA Hint: ${geoInfo?.lgaHint || 'Unknown'}.
Caller Report: "${
        effectiveReportText || 'Emergency dispatch pin placed at this location.'
      }".`
    : `${hintText}
Caller Report: "${effectiveReportText}".
Default region: Ilorin, Kwara State, Nigeria unless another Nigerian city/state is explicitly named.`;

  const sysPrompt = `You are HELPME AI's fluent multilingual Nigerian emergency translator (Yoruba, Nigerian Pidgin, code-switched Yoruba/Pidgin/English), triage engine, and NIPOST postcode resolver.

CRITICAL MULTILINGUAL RULES (YORUBA & NIGERIAN PIDGIN):
- Be 100% fluent in everyday **Yoruba** (both with AND without tonal marks/diacritics, e.g. Ilorin/Oyo dialect and informal SMS spelling) and **Nigerian Pidgin**.
- Note: voice notes may contain slight speech-to-text phonetic spelling errors for Ilorin places (e.g. "Tonge" -> "Tanke", "Oldham" -> "Ilorin", "Ojaoba" -> "Oja Oba", "Sabo line" -> "Sabo Line"). Correct obvious Kwara place-name typos intelligently.
- Copy the caller's spoken/typed words faithfully into originalTranscript (do not translate inside originalTranscript).
- Never copy Yoruba or Pidgin verbatim into translatedSummary—always produce clear, accurate clinical English.
- Always write callerFirstAidLocalized in natural, respectful, easy-to-follow **Yoruba** (with standard diacritics where helpful) when the caller uses Yoruba, or natural **Nigerian Pidgin** when the caller uses Pidgin, or clear English otherwise.
- Common Yoruba emergency expressions (with/without diacritics):
  - "e gba wa" / "ẹ gbà wá" / "gbawa" = help/save us
  - "ina ti jo" / "iná ti jó" / "ina n jo" = fire is burning / fire outbreak
  - "eefi" / "èéfí" = heavy smoke
  - "aboyun" / "aloyun" / "oyun" = pregnant woman / pregnancy
  - "eje n da" / "ẹ̀jẹ̀ ń dà" / "eje n san" = bleeding heavily
  - "ijamba oko" / "ìjàmbá ọkọ̀" / "oko ti gbá" = road traffic accident / car crash
  - "okada" / "alokada" = commercial motorcycle
  - "awon eniyan wa ninu oko" / "won ti mo ninu" = people are trapped inside the vehicle
  - "orimi" / "ara n ni" / "ko le mi" / "ko le s'emi" = cannot breathe / gasping
  - "o ti daku" / "ó ti dákú" / "subu lule" = collapsed / fainted / unconscious
  - "ole" / "olosa" / "jagidijagan" = armed robbery / attack / violence
  - "omo" / "omode" = child / infant
  - "ile" = house / compound; "oja" = market; "titi" = road; "legbe" / "nitosi" / "niwaju" = beside / near / in front of; "lehin" = behind
  - "omi n ya" / "agbara omi" / "ekun omi" = flooding / rising water
- Common Nigerian Pidgin emergency expressions:
  - "abeg help us" / "e don happen" / "wahala don burst" = please help / emergency occurred
  - "jam" / "bash" / "hit" / "knock" = struck / collided with
  - "bleed plenty" / "blood dey comot" = severe bleeding / hemorrhage
  - "belle" / "get belle" / "pregnant woman" = pregnant
  - "faint" / "slump" / "no dey move" / "no gree wake" = collapsed / unresponsive
  - "no fit breathe" / "chest dey pain am" = difficulty breathing / chest pain
  - "don catch fire" / "fire dey burn" / "smoke full everywhere" = active fire outbreak
  - "trapped" / "jam inside moto" / "dem no fit comot" = occupants trapped in vehicle
  - "pikin" = child; "mama" = older woman / mother; "baba" = older man / father; "person don kpai" = possible fatality
  - "near" / "for back of" / "for front of" / "inside junction" = landmark preposition
  - "gutter block" / "water dey full street" = blocked drainage / flooding
  - "thief" / "armed robber" / "bad boys" / "gunshot" = security / violent trauma
- Preserve exact place names, junctions, estates, markets, and landmarks (e.g., Tanke, Tipper Garage, Sabo Line, Maraba, Oja Oba, Post Office, Challenge, Adewole, Taiwo, Fate, Sobi, G.R.A., UNILORIN, Offa) in geocodeSearchQuery and polygonLandmark.

NIPOST KWARA STATE POSTCODE REFERENCE:
- Kwara State code: "KW". Official LGA codes: 01 Asa, 02 Baruten, 03 Edu, 04 Ekiti, 05 Ifelodun, 06 Ilorin East, 07 Ilorin South, 08 Ilorin West, 09 Irepodun, 10 Isin, 11 Kaiama, 12 Moro, 13 Offa, 14 Oke-Ero, 15 Oyun, 16 Patigi.
- Verified NIPOST 6-digit codes in Ilorin:
  - Tanke, Fate, Gaa Akanbi (Ilorin South, 07): 240103
  - Sabo Line, Maraba, Murtala Muhammed Way (Ilorin East, 06): 240223
  - Post Office / GPO / Challenge / Oja Oba (Ilorin West, 08): 240001
  - G.R.A. Ilorin (Ilorin South, 07): 240212
  - Adewole Estate (Ilorin West, 08): 240243
  - Taiwo Road (Ilorin West, 08): 240005
  - Sobi (Ilorin East, 06): 240001
  - Offa (Offa, 13): 243001
- If outside Kwara, return the accurate 2-letter Nigerian state code, 2-digit LGA code, and real NIPOST 6-digit code.
- Return geocodeSearchQuery formatted for Nigeria geocoding (e.g., "Tanke Tipper Garage, Ilorin, Kwara State, Nigeria").`;

  const interactionInput: Array<{ type: 'text'; text: string }> = [
    {
      type: 'text',
      text: promptContext,
    },
  ];

  const modelsToTry = [
    { model: 'gemini-4-hydrogen', thinkingLevel: 'low' as const },
    { model: 'gemini-3.5-flash-lite', thinkingLevel: 'minimal' as const },
  ];

  const attemptTimeoutMs = 12000;

  let rawJsonText = '';
  let lastAiErr: unknown = null;

  for (let attempt = 0; attempt < modelsToTry.length; attempt++) {
    const candidate = modelsToTry[attempt];
    try {
      const interaction = await runWithTimeout(
        ai.interactions.create({
          model: candidate.model,
          input: interactionInput,
          system_instruction: sysPrompt,
          store: false,
          generation_config: {
            thinking_level: candidate.thinkingLevel,
          },
          response_format: {
            type: 'text',
            mime_type: 'application/json',
            schema: resolveJsonSchema,
          },
        }),
        attemptTimeoutMs
      );
      rawJsonText = (interaction.output_text ?? '').trim();
      if (rawJsonText) break;
      lastAiErr = new Error(`Empty response from ${candidate.model}`);
    } catch (err) {
      lastAiErr = err;
      const msg = err instanceof Error ? err.message : String(err);
      const isPermanentClientErr =
        msg.includes('INVALID_ARGUMENT') ||
        msg.includes('API_KEY_INVALID') ||
        msg.includes('PERMISSION_DENIED') ||
        /\b(400|401|403)\b/.test(msg);
      const isRetryable =
        !isPermanentClientErr &&
        (msg.includes('AI_TIMEOUT') ||
          msg.includes('DEADLINE_EXCEEDED') ||
          msg.includes('UNAVAILABLE') ||
          msg.includes('RESOURCE_EXHAUSTED') ||
          /\b(404|429|500|502|503|504)\b/.test(msg));

      if (!isRetryable || attempt === modelsToTry.length - 1) {
        throw err;
      }
      await new Promise((r) => setTimeout(r, 300));
    }
  }

  if (!rawJsonText) {
    throw lastAiErr ?? new Error('Unable to translate emergency report.');
  }

  const resolved = JSON.parse(rawJsonText) as {
    detectedLanguage: string;
    languageTag: string;
    originalTranscript: string;
    translatedSummary: string;
    severity: 'CRITICAL' | 'URGENT' | 'MODERATE';
    incidentType: string;
    geocodeSearchQuery: string;
    stateCode: string;
    lgaCode: string;
    lgaName: string;
    nipostSixDigitPostcode: string;
    polygonLandmark: string;
    fallbackLatitude: number;
    fallbackLongitude: number;
    accessNote: string;
    callerFirstAid: string;
    callerFirstAidLocalized: string;
  };

  let finalLat = hasCoords
    ? (geoInfo?.lat ?? latitude!)
    : resolved.fallbackLatitude;
  let finalLon = hasCoords
    ? (geoInfo?.lng ?? longitude!)
    : resolved.fallbackLongitude;
  let resolutionSource = hasCoords
    ? geoInfo?.source === 'Google Maps'
      ? 'Google Maps + NIPOST'
      : 'Live GPS + Nominatim'
    : 'AI Spatial Resolver';

  if (!hasCoords && resolved.geocodeSearchQuery && mapsApiKey) {
    try {
      const fwdUrl = new URL(
        `https://geocode.googleapis.com/v4/geocode/address/${encodeURIComponent(
          resolved.geocodeSearchQuery
        )}`
      );
      fwdUrl.searchParams.set('regionCode', 'ng');
      fwdUrl.searchParams.set('languageCode', 'en');
      fwdUrl.searchParams.set('locationBias.rectangle.low.latitude', '8.35');
      fwdUrl.searchParams.set('locationBias.rectangle.low.longitude', '4.40');
      fwdUrl.searchParams.set('locationBias.rectangle.high.latitude', '8.65');
      fwdUrl.searchParams.set('locationBias.rectangle.high.longitude', '4.75');

      const gRes = await fetch(fwdUrl.toString(), {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'X-Goog-Api-Key': mapsApiKey,
          'X-Goog-FieldMask':
            'results.placeId,results.location,results.formattedAddress,results.postalAddress,results.plusCode',
          'X-Goog-Maps-Solution-ID': 'gmp_mcp_codeassist_v1_aistudio',
          Referer: appReferer,
        },
        signal: AbortSignal.timeout(2500),
      });

      if (gRes.status === 429) {
        mapsQuotaExceeded = true;
      } else if (gRes.ok) {
        const gJson = (await gRes.json()) as {
          results?: Array<{
            placeId?: string;
            formattedAddress?: string;
            location?: { latitude?: number; longitude?: number };
            postalAddress?: { postalCode?: string };
            plusCode?: { globalCode?: string; compoundCode?: string };
          }>;
          error?: { status?: string };
        };
        if (gJson.error?.status === 'RESOURCE_EXHAUSTED') {
          mapsQuotaExceeded = true;
        }
        const top = gJson.results?.[0];
        if (top?.location?.latitude && top?.location?.longitude) {
          finalLat = top.location.latitude;
          finalLon = top.location.longitude;
          resolutionSource = 'Google Maps + NIPOST';
          geoInfo = {
            lat: finalLat,
            lng: finalLon,
            formattedAddress: top.formattedAddress,
            postalCode: top.postalAddress?.postalCode,
            plusCode: top.plusCode?.compoundCode || top.plusCode?.globalCode,
            placeId: top.placeId,
            source: 'Google Maps',
          };
        }
      }
    } catch {
      // Fall back to Nominatim below
    }
  }

  if (!hasCoords && !geoInfo && resolved.geocodeSearchQuery) {
    try {
      const searchUrl = `https://nominatim.openstreetmap.org/search?format=jsonv2&q=${encodeURIComponent(
        resolved.geocodeSearchQuery
      )}&countrycodes=ng&addressdetails=1&limit=1`;
      const geoRes = await fetch(searchUrl, {
        headers: {
          'User-Agent': 'HELPME-AI-Kwara-Dispatch/1.0',
          'Accept-Language': 'en',
        },
        signal: AbortSignal.timeout(2000),
      });
      if (geoRes.ok) {
        const items = (await geoRes.json()) as Array<{
          lat?: string;
          lon?: string;
          display_name?: string;
          address?: Record<string, string>;
        }>;
        if (items[0]?.lat && items[0]?.lon) {
          finalLat = Number(items[0].lat);
          finalLon = Number(items[0].lon);
          resolutionSource = 'Live Nominatim + NIPOST';
          geoInfo = {
            lat: finalLat,
            lng: finalLon,
            formattedAddress: items[0].display_name,
            postalCode: items[0].address?.postcode,
            source: 'Nominatim',
          };
        }
      }
    } catch {
      // Keep Gemini coordinates
    }
  }

  const statePrefix = (resolved.stateCode || 'KW')
    .toUpperCase()
    .replace(/[^A-Z]/g, '')
    .slice(0, 2)
    .padEnd(2, 'W');
  const lgaDigits = (resolved.lgaCode || '07')
    .replace(/\D/g, '')
    .padStart(2, '0')
    .slice(0, 2);

  const letters = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
  const latScaled = Math.abs(Math.round(finalLat * 10000));
  const lonScaled = Math.abs(Math.round(finalLon * 10000));
  const dLetter =
    letters[Math.floor((latScaled + lonScaled) / 17) % letters.length];
  const dNum = String((latScaled % 89) + 10).padStart(2, '0');
  const areaA = letters[Math.floor(latScaled / 7) % letters.length];
  const areaB = letters[Math.floor(lonScaled / 7) % letters.length];
  const bldgNum = String(((latScaled + lonScaled) % 89) + 10).padStart(2, '0');

  const digitalPostcode = `${statePrefix} ${lgaDigits} ${dLetter}${dNum} ${areaA}${areaB} ${bldgNum}`;
  const formattedCoords = `${finalLat.toFixed(4)}° N, ${finalLon.toFixed(4)}° E`;

  const sixDigit =
    geoInfo?.postalCode && /^\d{6}$/.test(geoInfo.postalCode)
      ? geoInfo.postalCode
      : resolved.nipostSixDigitPostcode;

  const lowerSummary = `${trimmedText} ${resolved.translatedSummary} ${resolved.incidentType}`.toLowerCase();
  const isFire =
    lowerSummary.includes('fire') ||
    lowerSummary.includes('smoke') ||
    lowerSummary.includes('burn') ||
    lowerSummary.includes('flame');
  const eligibleUnits = ILORIN_RESPONDER_ASSETS.filter((u) => {
    if (isFire) return u.category === 'Fire Service';
    return u.category === 'Hospital' || u.category === 'Ambulance Bay';
  });
  const rankedUnits = (
    eligibleUnits.length > 0 ? eligibleUnits : ILORIN_RESPONDER_ASSETS
  )
    .map((u) => ({
      unit: u,
      dist: haversineKm(u.latitude, u.longitude, finalLat, finalLon),
    }))
    .sort((a, b) => a.dist - b.dist);

  const bestUnit = rankedUnits[0];
  const distanceKm = bestUnit ? bestUnit.dist : 3.1;
  const etaMinutes = Math.max(3, Math.round((distanceKm / 30) * 60) + 2);
  const matchedUnitName = bestUnit
    ? bestUnit.unit.name
    : 'UITH Emergency Unit';
  const unitLat = bestUnit ? bestUnit.unit.latitude : 8.5062;
  const unitLng = bestUnit ? bestUnit.unit.longitude : 4.642;

  const responderSms = `HELPME-CAD [${resolved.severity}] ${resolved.incidentType.toUpperCase()} | DIGITAL: ${digitalPostcode} | NIPOST: ${sixDigit} (${finalLat.toFixed(
    4
  )}N, ${finalLon.toFixed(4)}E) | ${resolved.polygonLandmark}, ${
    resolved.lgaName
  }. ACCESS: ${resolved.accessNote} Unit: ${matchedUnitName}. ETA ${etaMinutes}m.`;

  const finalTranscript =
    transcribedAudioText || resolved.originalTranscript || trimmedText;

  const displayRaw = hasAudio
    ? `“${(finalTranscript || 'Voice note received').replace(/^["“]|["”]$/g, '')}”`
    : trimmedText
      ? `“${trimmedText}”`
      : `Map Pin (${finalLat.toFixed(4)}°, ${finalLon.toFixed(4)}°)`;

  return {
    status: 200,
    payload: {
      channelLabel: hasAudio
        ? `${resolved.detectedLanguage} Voice`
        : hasCoords
          ? 'Live Map / GPS'
          : channelLabel,
      detectedLanguage: resolved.detectedLanguage,
      languageTag: resolved.languageTag,
      rawInput: displayRaw,
      originalTranscript: finalTranscript,
      translatedSummary: resolved.translatedSummary,
      severity: resolved.severity,
      incidentType: resolved.incidentType,
      postcode: digitalPostcode,
      nipostSixDigit: sixDigit,
      plusCode: geoInfo?.plusCode,
      formattedAddress: geoInfo?.formattedAddress,
      placeId: geoInfo?.placeId,
      lga: resolved.lgaName,
      coordinates: formattedCoords,
      lat: finalLat,
      lng: finalLon,
      unitLat,
      unitLng,
      polygonLandmark:
        geoInfo?.formattedAddress?.split(',').slice(0, 2).join(' · ') ||
        resolved.polygonLandmark,
      accessNote: resolved.accessNote,
      matchedUnit: matchedUnitName,
      etaMinutes,
      distanceKm,
      responderSms,
      callerFirstAid: resolved.callerFirstAid,
      callerFirstAidLocalized: resolved.callerFirstAidLocalized,
      resolutionSource,
      mapsQuotaExceeded,
      resolvedAt: new Date().toISOString(),
    },
  };
}
