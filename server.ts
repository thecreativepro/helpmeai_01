import 'dotenv/config';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';
import {
  ILORIN_POSTCODES,
  ILORIN_RESPONDER_ASSETS,
  haversineKm,
} from './src/data/ilorinData.ts';
import type { IntakeChannel, TriageResult } from './src/types/triage.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    },
  },
});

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
   - Select the optimal primaryUnitId from AUTHORITATIVE ILORIN EMERGENCY RESPONDER ASSETS based on BOTH required emergency capability AND geographic proximity to the locked postcode:
     - Maternal / Trauma near Tanke/Tipper Garage -> "unit-tanke-amb" (rapid ALS dispatch) with "UITH Emergency Unit" or "General Hospital Ilorin" backup.
     - Fire / Extrication / Entrapment ("trapped" in car collision or fire outbreak) -> "unit-fire-hq" ("Kwara State Fire Service Headquarters") as primary or co-dispatched rescue with closest Trauma hospital as backupUnitName.
     - Civic Hazard / Drainage -> "unit-civic-works" ("Kwara Civic Hazard & Drainage Rapid Team") with dispatchAction = "MUNICIPAL_QUEUE_ROUTING".
   - Write a crisp, actionable responderAlertPayload formatted like a real CAD/SMS dispatch bulletin (including postcode, coordinates, casualties, and last-100m road access guidance).
   - Write calm, medically safe, immediately actionable citizenFeedbackEnglish AND citizenFeedbackLocalized (matching the caller's language: e.g., natural Nigerian Pidgin or Yoruba if the caller spoke Pidgin/Yoruba, or clear concise English SMS if English). Never advise moving a spinal/RTA trapped victim unless fire is immediate; for maternal bleeding advise lying flat on left lateral tilt and applying clean gentle pressure without packing.`;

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

async function createServer() {
  const app = express();
  app.use(express.json({ limit: '15mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({
      ok: true,
      hasApiKey: Boolean(process.env.GEMINI_API_KEY),
      model: 'gemini-4-hydrogen',
    });
  });

  app.post('/api/triage', async (req, res) => {
    try {
      if (!process.env.GEMINI_API_KEY) {
        return res.status(500).json({
          error:
            'GEMINI_API_KEY is not configured in environment secrets. Add it in Settings > Secrets.',
        });
      }

      const {
        reportText,
        channel = 'whatsapp',
        postcodeHint,
        audioBase64,
        audioMimeType,
      } = req.body as {
        reportText?: string;
        channel?: IntakeChannel;
        postcodeHint?: string;
        audioBase64?: string;
        audioMimeType?: string;
      };

      const trimmedText = (reportText ?? '').trim();
      const trimmedPostcode = (postcodeHint ?? '').trim();

      if (!trimmedText && !audioBase64) {
        return res.status(400).json({
          error:
            'Provide either an emergency report message, a postcode, or a recorded voice note.',
        });
      }

      const parts: Array<
        | { text: string }
        | { inlineData: { mimeType: string; data: string } }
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

      const generateTriageWithRetry = async () => {
        const modelsToTry = [
          { model: 'gemini-4-hydrogen', thinkingLevel: ThinkingLevel.LOW },
          { model: 'gemini-4-hydrogen', thinkingLevel: ThinkingLevel.LOW },
          { model: 'gemini-3.1-flash-lite', thinkingLevel: ThinkingLevel.MINIMAL },
        ];
        let lastError: unknown = null;

        for (let attempt = 0; attempt < modelsToTry.length; attempt++) {
          const { model, thinkingLevel } = modelsToTry[attempt];
          try {
            return await ai.models.generateContent({
              model,
              contents: { parts },
              config: {
                systemInstruction: TRIAGE_SYSTEM_INSTRUCTION,
                responseMimeType: 'application/json',
                responseSchema: triageResponseSchema,
                thinkingConfig: { thinkingLevel },
              },
            });
          } catch (err) {
            lastError = err;
            const msg = err instanceof Error ? err.message : String(err);
            const isTransient =
              msg.includes('503') ||
              msg.includes('UNAVAILABLE') ||
              msg.includes('429');
            if (!isTransient || attempt === modelsToTry.length - 1) {
              throw err;
            }
            await new Promise((r) => setTimeout(r, 750 * (attempt + 1)));
          }
        }
        throw lastError;
      };

      const response = await generateTriageWithRetry();

      const rawJson = (response.text ?? '').trim();
      if (!rawJson) {
        return res.status(502).json({
          error: 'Gemini returned an empty triage response. Please retry.',
        });
      }

      const parsed = JSON.parse(rawJson) as Omit<
        TriageResult,
        'incidentId' | 'timestamp' | 'channel'
      >;

      // Ground spatial coordinates and Haversine distance against authoritative Ilorin records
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
            parsed.step3_spatialLock.last100mAccessNote ||
            matchedRecord.accessNote,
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

      return res.json(finalResult);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Unexpected server error';
      console.error('[Emerge AI Triage Error]:', message);
      return res.status(500).json({
        error: `Triage pipeline error: ${message}`,
      });
    }
  });

  app.post('/api/resolve-postcode', async (req, res) => {
    try {
      const {
        reportText = '',
        latitude,
        longitude,
        channelLabel = 'Live Intake',
      } = req.body as {
        reportText?: string;
        latitude?: number;
        longitude?: number;
        channelLabel?: string;
      };

      const hasCoords =
        typeof latitude === 'number' &&
        Number.isFinite(latitude) &&
        typeof longitude === 'number' &&
        Number.isFinite(longitude);

      const trimmedText = reportText.trim();
      if (!trimmedText && !hasCoords) {
        return res.status(400).json({
          error: 'Provide an emergency report or live GPS coordinates.',
        });
      }

      // 1. Live Nominatim Reverse Geocoding when device GPS is provided
      let nominatimData: {
        displayName?: string;
        road?: string;
        suburb?: string;
        city?: string;
        county?: string;
        state?: string;
        postcode?: string;
        lat?: number;
        lon?: number;
      } | null = null;

      if (hasCoords) {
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
            nominatimData = {
              displayName: nomJson.display_name,
              road: addr.road || addr.pedestrian || addr.neighbourhood,
              suburb: addr.suburb || addr.city_district || addr.town,
              city: addr.city || addr.town || addr.village,
              county: addr.county || addr.state_district,
              state: addr.state,
              postcode: addr.postcode,
              lat: nomJson.lat ? Number(nomJson.lat) : latitude,
              lon: nomJson.lon ? Number(nomJson.lon) : longitude,
            };
          }
        } catch {
          // Continue cleanly with coordinates even if Nominatim times out
        }
      }

      if (!process.env.GEMINI_API_KEY) {
        return res.status(500).json({
          error: 'GEMINI_API_KEY is not configured for live postcode resolution.',
        });
      }

      const resolveSchema = {
        type: Type.OBJECT,
        properties: {
          languageTag: { type: Type.STRING },
          translatedSummary: { type: Type.STRING },
          severity: {
            type: Type.STRING,
            enum: ['CRITICAL', 'URGENT', 'MODERATE'],
          },
          incidentType: { type: Type.STRING },
          geocodeSearchQuery: { type: Type.STRING },
          stateCode: { type: Type.STRING },
          lgaCode: { type: Type.STRING },
          lgaName: { type: Type.STRING },
          nipostSixDigitPostcode: { type: Type.STRING },
          polygonLandmark: { type: Type.STRING },
          fallbackLatitude: { type: Type.NUMBER },
          fallbackLongitude: { type: Type.NUMBER },
          accessNote: { type: Type.STRING },
          matchedUnit: { type: Type.STRING },
          etaMinutes: { type: Type.INTEGER },
          distanceKm: { type: Type.NUMBER },
          callerFirstAid: { type: Type.STRING },
        },
        required: [
          'languageTag',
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
          'matchedUnit',
          'etaMinutes',
          'distanceKm',
          'callerFirstAid',
        ],
      };

      const promptContext = hasCoords
        ? `Live GPS Coordinates: ${latitude}, ${longitude}.
Reverse-Geocoded Address: ${
            nominatimData
              ? JSON.stringify(nominatimData)
              : 'Unavailable, infer from coordinates'
          }.
Caller Report Text: "${
            trimmedText || 'Emergency alert triggered from live device GPS location.'
          }".`
        : `Caller Report Text: "${trimmedText}".
Note: Default region is Kwara State, Nigeria (Ilorin metro unless another Nigerian city/state is explicitly named).`;

      const sysPrompt = `You are HELPME AI's real-time Nigerian NIPOST postcode & emergency triage resolver.
Reference facts for Kwara State & Ilorin NIPOST postcodes:
- Kwara State code: "KW". Official alphabetical LGA codes in Kwara: 01 Asa, 02 Baruten, 03 Edu, 04 Ekiti, 05 Ifelodun, 06 Ilorin East, 07 Ilorin South, 08 Ilorin West, 09 Irepodun, 10 Isin, 11 Kaiama, 12 Moro, 13 Offa, 14 Oke-Ero, 15 Oyun, 16 Patigi.
- Verified NIPOST 6-digit postcodes in Ilorin:
  - Tanke, Fate, Gaa Akanbi (Ilorin South, LGA 07): 240103
  - Sabo Line, Murtala Muhammed Way (Ilorin East/West): 240223
  - Ilorin Post Office / GPO / Challenge / Oja Oba (Ilorin West, LGA 08): 240001
  - G.R.A. Ilorin (Ilorin South, LGA 07): 240212
  - Adewole Estate (Ilorin West, LGA 08): 240243
  - Taiwo Road / Ilorin West Urban: 240005
  - Sobi / Ilorin East Urban: 240001
  - Offa (Offa LGA 13): 243001
- If the location is outside Kwara (e.g. Lagos "LA", FCT Abuja "FC", Oyo "OY", Ogun "OG", Rivers "RV"), return the accurate 2-letter Nigerian state code, 2-digit LGA code, and real NIPOST 6-digit postal code for that city/district.
- Return a clean geocodeSearchQuery suitable for OpenStreetMap Nominatim in Nigeria (e.g., "Tanke Tipper Garage, Ilorin, Kwara, Nigeria").`;

      const aiResponse = await ai.models.generateContent({
        model: 'gemini-3.1-flash-lite',
        contents: promptContext,
        config: {
          systemInstruction: sysPrompt,
          responseMimeType: 'application/json',
          responseSchema: resolveSchema,
          thinkingConfig: { thinkingLevel: ThinkingLevel.MINIMAL },
        },
      });

      const resolved = JSON.parse((aiResponse.text ?? '{}').trim()) as {
        languageTag: string;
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
        matchedUnit: string;
        etaMinutes: number;
        distanceKm: number;
        callerFirstAid: string;
      };

      // 2. If coordinates weren't passed directly, live-geocode the extracted place via Nominatim
      let finalLat = hasCoords ? latitude! : resolved.fallbackLatitude;
      let finalLon = hasCoords ? longitude! : resolved.fallbackLongitude;
      let resolutionSource: 'Live GPS + Nominatim' | 'Live Nominatim + AI' | 'AI Spatial Resolver' =
        hasCoords ? 'Live GPS + Nominatim' : 'AI Spatial Resolver';

      if (!hasCoords && resolved.geocodeSearchQuery) {
        try {
          const searchUrl = `https://nominatim.openstreetmap.org/search?format=jsonv2&q=${encodeURIComponent(
            resolved.geocodeSearchQuery
          )}&countrycodes=ng&addressdetails=1&limit=1`;
          const geoRes = await fetch(searchUrl, {
            headers: {
              'User-Agent': 'HELPME-AI-Kwara-Dispatch/1.0',
              'Accept-Language': 'en',
            },
            signal: AbortSignal.timeout(4000),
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
              resolutionSource = 'Live Nominatim + AI';
              if (items[0].address?.postcode) {
                resolved.nipostSixDigitPostcode = items[0].address.postcode;
              }
            }
          }
        } catch {
          // Keep Gemini-grounded fallback coordinates if Nominatim times out
        }
      }

      // 3. Deterministically compute coordinate-anchored 11-char Digital Postcode (XX 00 XXX XX 00)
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
      const dLetter = letters[Math.floor((latScaled + lonScaled) / 17) % letters.length];
      const dNum = String((latScaled % 89) + 10).padStart(2, '0');
      const areaA = letters[Math.floor(latScaled / 7) % letters.length];
      const areaB = letters[Math.floor(lonScaled / 7) % letters.length];
      const bldgNum = String(((latScaled + lonScaled) % 89) + 10).padStart(2, '0');

      const digitalPostcode = `${statePrefix} ${lgaDigits} ${dLetter}${dNum} ${areaA}${areaB} ${bldgNum}`;
      const formattedCoords = `${finalLat.toFixed(4)}° N, ${finalLon.toFixed(4)}° E`;

      const sixDigit =
        nominatimData?.postcode && /^\d{6}$/.test(nominatimData.postcode)
          ? nominatimData.postcode
          : resolved.nipostSixDigitPostcode;

      const responderSms = `HELPME-CAD [${resolved.severity}] ${resolved.incidentType.toUpperCase()} | DIGITAL: ${digitalPostcode} | NIPOST: ${sixDigit} (${finalLat.toFixed(
        4
      )}N, ${finalLon.toFixed(4)}E) | ${resolved.polygonLandmark}, ${
        resolved.lgaName
      }. ACCESS: ${resolved.accessNote} Unit: ${resolved.matchedUnit}. ETA ${
        resolved.etaMinutes
      }m.`;

      return res.json({
        channelLabel: hasCoords ? 'Live Device GPS' : channelLabel,
        languageTag: resolved.languageTag,
        rawInput: trimmedText
          ? `“${trimmedText}”`
          : `Live GPS (${finalLat.toFixed(4)}°, ${finalLon.toFixed(4)}°)`,
        translatedSummary: resolved.translatedSummary,
        severity: resolved.severity,
        incidentType: resolved.incidentType,
        postcode: digitalPostcode,
        nipostSixDigit: sixDigit,
        lga: resolved.lgaName,
        coordinates: formattedCoords,
        polygonLandmark:
          nominatimData?.road && nominatimData?.suburb
            ? `${nominatimData.road} · ${nominatimData.suburb}`
            : resolved.polygonLandmark,
        accessNote: resolved.accessNote,
        matchedUnit: resolved.matchedUnit,
        etaMinutes: resolved.etaMinutes,
        distanceKm: resolved.distanceKm,
        responderSms,
        callerFirstAid: resolved.callerFirstAid,
        resolutionSource,
        resolvedAt: new Date().toISOString(),
      });
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Unable to resolve live postcode';
      console.error('[HELPME Resolve Postcode Error]:', message);
      return res.status(500).json({ error: message });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Emerge AI server running on http://0.0.0.0:${PORT}`);
  });
}

createServer().catch((err) => {
  console.error('Failed to start Emerge AI server:', err);
  process.exit(1);
});
