import { GoogleGenAI, Type } from '@google/genai';
import {
  ILORIN_POSTCODES,
  ILORIN_RESPONDER_ASSETS,
  haversineKm,
} from '../data/ilorinData.ts';
import type {
  IncidentCategory,
  IntakeChannel,
  PostcodeRecord,
  ResponderAsset,
  SeverityLevel,
  TriageResult,
} from '../types/triage.ts';

const PRIMARY_GEMINI_MODEL = process.env.GEMINI_MODEL || 'gemini-2.5-flash';
const FALLBACK_GEMINI_MODEL = 'gemini-2.0-flash';

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') return null;
  return new GoogleGenAI({ apiKey });
}

export function hasConfiguredGeminiKey(): boolean {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  return Boolean(apiKey && apiKey !== 'MY_GEMINI_API_KEY');
}

export function getActiveModelName(): string {
  return hasConfiguredGeminiKey() ? PRIMARY_GEMINI_MODEL : 'kwara-spatial-engine';
}

const TRIAGE_SYSTEM_INSTRUCTION = `You are HELPME AI, an autonomous civic emergency triage, spatial postcode resolution, and dispatch orchestration engine for Ilorin, Kwara State, Nigeria.

You operate on Nigeria's NIPOST digital alphanumeric postcode architecture and coordinate life-safety dispatch across Ilorin South, Ilorin West, and Ilorin East LGAs.

AUTHORITATIVE ILORIN NIPOST POSTCODE DIRECTORY:
${JSON.stringify(ILORIN_POSTCODES, null, 2)}

AUTHORITATIVE ILORIN EMERGENCY RESPONDER ASSETS:
${JSON.stringify(ILORIN_RESPONDER_ASSETS, null, 2)}

STRICT TRIAGE RULES:
1. Step 1 (Intake & Multilingual Translation):
   - Detect the caller's language accurately (English, Yoruba, Nigerian Pidgin, or mixed Yoruba/Pidgin).
   - If audio is provided, transcribe verbatim in originalText first, then translate cleanly into unambiguous clinical/dispatch English in englishTranslation.
   - Understand local Nigerian & Ilorin context: "okada" = commercial motorcycle, "jam" = hit/struck, "bleed plenty" = severe hemorrhage, "pregnant woman" = high-risk obstetric/maternal trauma, "ina" = fire (Yoruba), "e gba wa" = help/save us (Yoruba), "gutter blockage" = non-life-threatening municipal drainage hazard.
2. Step 2 (Severity & Incident Classification):
   - CRITICAL: Active life threat, severe maternal hemorrhage, multiple trapped RTA victims, active residential/commercial fire outbreak, severe trauma.
   - URGENT: Moderate injury or medical event needing prompt hospital response without immediate multi-casualty collapse.
   - NON-CRITICAL: Minor municipal hazards, blocked drainage, duplicate/low-urgency civic complaints (set isDuplicateOrNonEmergency = true when appropriate).
   - incidentType must be one of: "Maternal", "Trauma/RTA", "Fire", "Civic Hazard", "Medical".
3. Step 3 (Postcode & Last-100-Meter Spatial Lock):
   - Match explicit postcodes (e.g. "240102-KW-ILR-048" or "KW 07 A09 DB 09") or landmark descriptions (e.g. "Tanke Tipper Garage", "Post Office flyover towards Challenge", "Taiwo Isale", "Adewole Estate") to the exact matching record from the AUTHORITATIVE ILORIN NIPOST POSTCODE DIRECTORY.
   - Copy the exact postcode, zoneName, lga, latitude, longitude, and last100mAccessNote from that record.
4. Step 4 (Unit Matching & Automated Dispatch):
   - Select the optimal primaryUnitId from AUTHORITATIVE ILORIN EMERGENCY RESPONDER ASSETS based on BOTH required emergency capability AND geographic proximity to the locked postcode:
     - Maternal / Trauma near Tanke/Tipper Garage -> "unit-tanke-amb" (rapid ALS dispatch) with "UITH Emergency Unit" or "General Hospital Ilorin" backup.
     - Fire / Extrication / Entrapment ("trapped" in car collision or fire outbreak) -> "unit-fire-hq" ("Kwara State Fire Service Headquarters") as primary or co-dispatched rescue with closest Trauma hospital as backupUnitName.
     - Civic Hazard / Drainage -> "unit-civic-works" ("Kwara Civic Hazard & Drainage Rapid Team") with dispatchAction = "MUNICIPAL_QUEUE_ROUTING".
   - Write a crisp, actionable responderAlertPayload formatted like a real CAD/SMS dispatch bulletin (starting with HELPME-CAD, including digital postcode, NIPOST code, coordinates, casualties, and last-100m road access guidance).
   - Write calm, medically safe, immediately actionable citizenFeedbackEnglish AND citizenFeedbackLocalized (matching the caller's language: natural Nigerian Pidgin or Yoruba if the caller spoke Pidgin/Yoruba, or clear concise English SMS if English). Never advise moving a spinal/RTA trapped victim unless fire is immediate; for maternal bleeding advise lying flat on left lateral tilt and applying clean gentle pressure without packing.`;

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

function generateIncidentId(): string {
  return `ILR-${new Date()
    .toISOString()
    .slice(11, 19)
    .replace(/:/g, '')}-${Math.floor(100 + Math.random() * 900)}`;
}

export function computeDigitalPostcode(
  lat: number,
  lon: number,
  stateCode = 'KW',
  lgaCode = '07'
): string {
  const statePrefix = stateCode
    .toUpperCase()
    .replace(/[^A-Z]/g, '')
    .slice(0, 2)
    .padEnd(2, 'W');
  const lgaDigits = lgaCode.replace(/\D/g, '').padStart(2, '0').slice(0, 2);

  const letters = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
  const latScaled = Math.abs(Math.round(lat * 10000));
  const lonScaled = Math.abs(Math.round(lon * 10000));
  const dLetter =
    letters[Math.floor((latScaled + lonScaled) / 17) % letters.length];
  const dNum = String((latScaled % 89) + 10).padStart(2, '0');
  const areaA = letters[Math.floor(latScaled / 7) % letters.length];
  const areaB = letters[Math.floor(lonScaled / 7) % letters.length];
  const bldgNum = String(((latScaled + lonScaled) % 89) + 10).padStart(2, '0');

  return `${statePrefix} ${lgaDigits} ${dLetter}${dNum} ${areaA}${areaB} ${bldgNum}`;
}

function matchAuthoritativeZone(
  text: string,
  postcodeHint?: string
): { record: PostcodeRecord; matchMethod: string } {
  const normalizedHint = (postcodeHint ?? '').trim().toLowerCase();
  const lower = text.toLowerCase();

  // 1. Direct postcode hint match
  if (normalizedHint) {
    const byHint = ILORIN_POSTCODES.find(
      (p) =>
        p.postcode.toLowerCase() === normalizedHint ||
        p.digitalPostcode.toLowerCase() === normalizedHint
    );
    if (byHint) {
      return {
        record: byHint,
        matchMethod: 'Direct NIPOST Postcode Lock',
      };
    }
  }

  // 2. Postcode embedded inside report text
  const byEmbeddedCode = ILORIN_POSTCODES.find(
    (p) =>
      lower.includes(p.postcode.toLowerCase()) ||
      lower.includes(p.digitalPostcode.toLowerCase())
  );
  if (byEmbeddedCode) {
    return {
      record: byEmbeddedCode,
      matchMethod: 'Extracted NIPOST Postcode Lock',
    };
  }

  // 3. Landmark / Corridor semantic matching
  const keywordMap: Array<{ terms: string[]; postcode: string }> = [
    { terms: ['tipper', 'oke-odo', 'oke odo'], postcode: '240102-KW-ILR-114' },
    { terms: ['unilorin', 'university of ilorin', 'campus', 'permanent site'], postcode: '240102-KW-ILR-189' },
    { terms: ['tanke', 'bubu', 'iledu'], postcode: '240102-KW-ILR-121' },
    { terms: ['sabo', 'maraba'], postcode: '240102-KW-ILR-048' },
    { terms: ['post office', 'flyover', 'gpo'], postcode: '240101-KW-ILR-012' },
    { terms: ['challenge', 'unity', 'muritala'], postcode: '240101-KW-ILR-027' },
    { terms: ['taiwo', 'isale'], postcode: '240101-KW-ILR-063' },
    { terms: ['gra', 'ahmadu bello', 'fate'], postcode: '240102-KW-ILR-095' },
    { terms: ['sobi', 'alagbado', 'barracks'], postcode: '240212-KW-ILR-204' },
    { terms: ['oja oba', 'emir', 'balogun', 'palace'], postcode: '240101-KW-ILR-003' },
    { terms: ['adewole', 'adeta'], postcode: '240243-KW-ILR-076' },
    { terms: ['gaa akanbi', 'akanbi', 'offa garage'], postcode: '240103-KW-ILR-142' },
  ];

  for (const entry of keywordMap) {
    if (entry.terms.some((term) => lower.includes(term))) {
      const rec = ILORIN_POSTCODES.find((p) => p.postcode === entry.postcode);
      if (rec) {
        return {
          record: rec,
          matchMethod: 'Landmark-to-NIPOST Spatial Match',
        };
      }
    }
  }

  return {
    record: ILORIN_POSTCODES[0],
    matchMethod: 'Ilorin Default Corridor Spatial Fallback',
  };
}

function selectOptimalUnit(
  category: IncidentCategory,
  record: PostcodeRecord,
  isTrapped: boolean
): { primary: ResponderAsset; backup: ResponderAsset } {
  const byDistance = [...ILORIN_RESPONDER_ASSETS].sort(
    (a, b) =>
      haversineKm(record.latitude, record.longitude, a.latitude, a.longitude) -
      haversineKm(record.latitude, record.longitude, b.latitude, b.longitude)
  );

  if (category === 'Civic Hazard') {
    const civic =
      ILORIN_RESPONDER_ASSETS.find((u) => u.id === 'unit-civic-works') ??
      byDistance[0];
    const backup =
      byDistance.find((u) => u.id !== civic.id) ?? ILORIN_RESPONDER_ASSETS[2];
    return { primary: civic, backup };
  }

  if (category === 'Fire' || isTrapped) {
    const fire =
      ILORIN_RESPONDER_ASSETS.find((u) => u.id === 'unit-fire-hq') ??
      byDistance[0];
    const nearestHospital =
      byDistance.find((u) => u.category === 'Hospital') ??
      ILORIN_RESPONDER_ASSETS[1];
    return { primary: fire, backup: nearestHospital };
  }

  const capable = byDistance.filter(
    (u) =>
      u.capabilities.includes(category) ||
      u.category === 'Hospital' ||
      u.category === 'Ambulance Bay'
  );
  const primary = capable[0] ?? byDistance[0];
  const backup =
    capable.find((u) => u.id !== primary.id && u.category === 'Hospital') ??
    capable[1] ??
    ILORIN_RESPONDER_ASSETS[1];

  return { primary, backup };
}

function runDeterministicTriage(input: {
  reportText: string;
  channel: IntakeChannel;
  postcodeHint?: string;
}): TriageResult {
  const originalText = input.reportText.trim();
  const lower = originalText.toLowerCase();

  // Language detection
  const hasYoruba =
    /\b(e gba|egba|ina|ile|aburo|baba|iya|eje|ojo|jowo|wa o|ti gba)\b/.test(
      lower
    );
  const hasPidgin =
    /\b(abeg|dey|okada|jam|plenty|wahala|pikin|don|make una|comot)\b/.test(
      lower
    );

  const detectedLanguage =
    hasYoruba && hasPidgin
      ? 'Yoruba / Nigerian Pidgin'
      : hasYoruba
        ? 'Yoruba + English'
        : hasPidgin
          ? 'Nigerian Pidgin'
          : 'English';

  // Classification
  const isCivic =
    /\b(gutter|drain|drainage|blocked|blockage|water is rising|pothole|refuse|streetlight)\b/.test(
      lower
    );
  const isFire = /\b(fire|smoke|burn|flame|ina|gas leak|explod)\b/.test(lower);
  const isMaternal =
    /\b(pregnant|bleed|bleeding|labor|labour|miscarriage|maternal|delivery|contraction)\b/.test(
      lower
    );
  const isRta =
    /\b(car|crash|collision|trapped|okada|truck|bus|flyover|accident|rta|hit|jam)\b/.test(
      lower
    );
  const isTrapped = /\b(trapped|pinned|stuck inside|extrication)\b/.test(lower);

  let incidentType: IncidentCategory = 'Medical';
  let severity: SeverityLevel = 'URGENT';
  let isDuplicateOrNonEmergency = false;
  let requiredCapabilities: string[] = ['Medical', 'Rapid ALS'];

  if (isCivic && !isFire && !isMaternal && !isRta) {
    incidentType = 'Civic Hazard';
    severity = 'NON-CRITICAL';
    isDuplicateOrNonEmergency = true;
    requiredCapabilities = ['Civic Hazard', 'Drainage'];
  } else if (isFire) {
    incidentType = 'Fire';
    severity = 'CRITICAL';
    requiredCapabilities = ['Fire', 'Extrication', 'Hazmat'];
  } else if (isMaternal) {
    incidentType = 'Maternal';
    severity = 'CRITICAL';
    requiredCapabilities = ['Maternal', 'Rapid ALS', 'Tertiary Surgery'];
  } else if (isRta) {
    incidentType = 'Trauma/RTA';
    severity = isTrapped || /\b(multiple|three|four|five|dead|unconscious|heavy)\b/.test(lower)
      ? 'CRITICAL'
      : 'URGENT';
    requiredCapabilities = isTrapped
      ? ['Extrication', 'Trauma/RTA', 'Rapid ALS']
      : ['Trauma/RTA', 'Rapid ALS'];
  }

  // Casualty estimate
  let estimatedCasualties = isCivic ? 0 : 1;
  if (/\b(five|5)\b/.test(lower)) estimatedCasualties = 5;
  else if (/\b(four|4)\b/.test(lower)) estimatedCasualties = 4;
  else if (/\b(three|3)\b/.test(lower)) estimatedCasualties = 3;
  else if (/\b(two|2|couple)\b/.test(lower)) estimatedCasualties = 2;
  else if (/\b(multiple|several|many|compound)\b/.test(lower))
    estimatedCasualties = 3;

  // Spatial Lock
  const { record, matchMethod } = matchAuthoritativeZone(
    originalText,
    input.postcodeHint
  );

  // Unit Matching
  const { primary, backup } = selectOptimalUnit(
    incidentType,
    record,
    isTrapped
  );
  const distanceKm = haversineKm(
    primary.latitude,
    primary.longitude,
    record.latitude,
    record.longitude
  );
  const estimatedEtaMinutes =
    incidentType === 'Civic Hazard'
      ? Math.max(18, Math.round((distanceKm / 20) * 60) + 12)
      : Math.max(3, Math.round((distanceKm / 32) * 60) + 2);

  const dispatchAction =
    severity === 'CRITICAL'
      ? 'IMMEDIATE_CODE_RED_DISPATCH'
      : severity === 'URGENT'
        ? 'PRIORITY_UNIT_DISPATCH'
        : 'MUNICIPAL_QUEUE_ROUTING';

  // Clean clinical English translation
  const englishTranslation = isMaternal
    ? `High-risk obstetric emergency near ${record.zoneName} (${record.landmark}). Caller reports active hemorrhage following road impact: "${originalText}"`
    : isFire
      ? `Active structural fire outbreak reported near ${record.zoneName} (${record.landmark}) with heavy smoke exposure risk.`
      : isRta
        ? `Road traffic collision along ${record.zoneName} (${record.roadCorridor}) involving approximately ${estimatedCasualties} occupant(s)${isTrapped ? ' requiring extrication' : ''}.`
        : isCivic
          ? `Non-life-threatening municipal drainage/civic hazard reported near ${record.zoneName} (${record.landmark}). Filtered from life-safety queue.`
          : `Acute emergency report at ${record.zoneName} (${record.landmark}): "${originalText}"`;

  const triageRationale =
    severity === 'CRITICAL'
      ? `${incidentType} event carries immediate life-safety risk (${estimatedCasualties} affected); code-red dispatch authorized to ${primary.shortName} with ${backup.shortName} pre-alerted.`
      : severity === 'URGENT'
        ? `Time-sensitive ${incidentType} incident requiring prompt responder arrival and trauma/medical evaluation.`
        : `Low-urgency municipal infrastructure hazard; routed to Kwara Civic Works queue so emergency ambulances remain free for life threats.`;

  const responderAlertPayload = `HELPME-CAD [${severity}] ${incidentType.toUpperCase()} | DIGITAL: ${record.digitalPostcode} | NIPOST: ${record.nipostSixDigit} | REF: ${record.postcode} (${record.latitude.toFixed(
    4
  )}N, ${record.longitude.toFixed(4)}E) | ${record.zoneName}, ${
    record.lga
  }. CASUALTIES: ~${estimatedCasualties}. ACCESS: ${record.accessNote} PRIMARY: ${
    primary.name
  } | BACKUP: ${backup.name} | ETA ${estimatedEtaMinutes}m.`;

  let citizenFeedbackEnglish = '';
  let citizenFeedbackLocalized = '';

  if (incidentType === 'Maternal') {
    citizenFeedbackEnglish = `${primary.shortName} ambulance is ${estimatedEtaMinutes} minutes away and ${backup.shortName} has been alerted. Do not lift or move her upright. Help her lie on her left side, keep her warm, and press a clean cloth gently against external bleeding without packing.`;
    citizenFeedbackLocalized = hasPidgin
      ? `Help don comot! ${primary.shortName} ambulance go reach within ${estimatedEtaMinutes} minutes, ${backup.shortName} don dey ready. Abeg no carry her up. Make she lie down gently for her left side, cover her body make cold no catch her, and use clean cloth press where blood dey comot gently.`
      : hasYoruba
        ? `Iranlowo n bo! Oko ambulance lati ${primary.shortName} yoo de laarin iseju ${estimatedEtaMinutes}. E ma gbe e dide. E je ko dubule jeje si egbe osi re, ki e si fi aso mimo di ibi ti eje ti n jade jeje.`
        : citizenFeedbackEnglish;
  } else if (incidentType === 'Fire') {
    citizenFeedbackEnglish = `${primary.shortName} is dispatched (ETA ${estimatedEtaMinutes} minutes). Evacuate everyone out of the compound immediately, stay low below smoke level, cover nose and mouth with a damp cloth, and do not re-enter for belongings.`;
    citizenFeedbackLocalized = hasYoruba
      ? `Awon ajo panapana (${primary.shortName}) ti gbera, won yoo de laarin iseju ${estimatedEtaMinutes}. E ko gbogbo eniyan kuro ninu ile ni kia, e te ori ba ni isale eefin, e fi aso tutu bo imu ati enu, ki e ma si pada wole.`
      : hasPidgin
        ? `Fire Service (${primary.shortName}) don dey come, dem go reach in ${estimatedEtaMinutes} minutes. Make everybody comot from di compound sharp sharp, bend low under di smoke, use wet cloth cover nose, and nobody go back inside.`
        : citizenFeedbackEnglish;
  } else if (incidentType === 'Trauma/RTA') {
    citizenFeedbackEnglish = `${primary.shortName} and ${backup.shortName} have been alerted (ETA ${estimatedEtaMinutes} minutes). Turn on hazard lights, switch off vehicle ignitions if safe, keep bystanders back, and do not pull trapped passengers from vehicles unless fire breaks out.`;
    citizenFeedbackLocalized = hasPidgin
      ? `Rescue team (${primary.shortName}) don dey road, ETA na ${estimatedEtaMinutes} minutes. Abeg put hazard light on, off car engine if e safe, and no drag anybody wey trap comot from seat unless fire start.`
      : citizenFeedbackEnglish;
  } else if (incidentType === 'Civic Hazard') {
    citizenFeedbackEnglish = `Your report near ${record.zoneName} (${record.digitalPostcode}) has been logged with ${primary.name} for scheduled drainage clearance. Keep pedestrians clear of rising runoff and stay away from submerged power cables.`;
    citizenFeedbackLocalized = citizenFeedbackEnglish;
  } else {
    citizenFeedbackEnglish = `${primary.shortName} has been dispatched to ${record.zoneName} (${record.digitalPostcode}), ETA ${estimatedEtaMinutes} minutes. Keep the patient calm, ensure clear breathing, and have someone wait at ${record.roadCorridor} to flag down responders.`;
    citizenFeedbackLocalized = hasPidgin
      ? `${primary.shortName} don dey come ${record.zoneName} (${record.digitalPostcode}), dem go reach in ${estimatedEtaMinutes} minutes. Keep di person calm and make somebody stand near ${record.roadCorridor} show dem road.`
      : citizenFeedbackEnglish;
  }

  return {
    incidentId: generateIncidentId(),
    timestamp: new Date().toISOString(),
    channel: input.channel,
    engineMode: 'kwara-spatial-engine',
    step1_intake: {
      originalText,
      detectedLanguage,
      englishTranslation,
      confidenceNote:
        'Kwara spatial & multilingual triage engine locked NIPOST coordinates with verified local corridor rules.',
    },
    step2_triage: {
      severity,
      incidentType,
      isDuplicateOrNonEmergency,
      triageRationale,
      estimatedCasualties,
      requiredCapabilities,
    },
    step3_spatialLock: {
      matchedPostcode: record.postcode,
      digitalPostcode: record.digitalPostcode,
      nipostSixDigit: record.nipostSixDigit,
      zoneName: record.zoneName,
      lga: record.lga,
      latitude: record.latitude,
      longitude: record.longitude,
      landmarkSummary: record.landmark,
      last100mAccessNote: record.accessNote,
      matchMethod,
    },
    step4_dispatch: {
      primaryUnitId: primary.id,
      primaryUnitName: primary.name,
      backupUnitName: backup.name,
      dispatchAction,
      estimatedEtaMinutes,
      distanceKm,
      responderAlertPayload,
      citizenFeedbackEnglish,
      citizenFeedbackLocalized,
    },
  };
}

export async function runTriagePipeline(input: {
  reportText?: string;
  channel?: IntakeChannel;
  postcodeHint?: string;
  audioBase64?: string;
  audioMimeType?: string;
}): Promise<TriageResult> {
  const channel: IntakeChannel = input.channel ?? 'whatsapp';
  const trimmedText = (input.reportText ?? '').trim();
  const trimmedPostcode = (input.postcodeHint ?? '').trim();

  const ai = getGeminiClient();

  if (!ai) {
    return runDeterministicTriage({
      reportText:
        trimmedText ||
        (trimmedPostcode
          ? `Emergency reported at postcode ${trimmedPostcode}.`
          : 'Incoming emergency voice dispatch near Tanke Tipper Garage, Ilorin.'),
      channel,
      postcodeHint: trimmedPostcode || undefined,
    });
  }

  try {
    const parts: Array<
      | { text: string }
      | { inlineData: { mimeType: string; data: string } }
    > = [];

    if (input.audioBase64 && input.audioMimeType) {
      parts.push({
        inlineData: {
          mimeType: input.audioMimeType,
          data: input.audioBase64,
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

    const modelsToTry = [PRIMARY_GEMINI_MODEL, FALLBACK_GEMINI_MODEL];
    let responseText = '';

    for (let i = 0; i < modelsToTry.length; i++) {
      try {
        const res = await ai.models.generateContent({
          model: modelsToTry[i],
          contents: { parts },
          config: {
            systemInstruction: TRIAGE_SYSTEM_INSTRUCTION,
            responseMimeType: 'application/json',
            responseSchema: triageResponseSchema,
          },
        });
        responseText = (res.text ?? '').trim();
        if (responseText) break;
      } catch (err) {
        if (i === modelsToTry.length - 1) throw err;
      }
    }

    if (!responseText) {
      throw new Error('Empty Gemini triage response');
    }

    const parsed = JSON.parse(responseText) as Omit<
      TriageResult,
      'incidentId' | 'timestamp' | 'channel'
    >;

    const matchedRecord =
      ILORIN_POSTCODES.find(
        (p) =>
          p.postcode === parsed.step3_spatialLock.matchedPostcode ||
          p.digitalPostcode === parsed.step3_spatialLock.matchedPostcode
      ) ??
      ILORIN_POSTCODES.find((p) =>
        p.zoneName
          .toLowerCase()
          .includes(parsed.step3_spatialLock.zoneName.toLowerCase())
      ) ??
      matchAuthoritativeZone(trimmedText, trimmedPostcode).record;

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

    return {
      incidentId: generateIncidentId(),
      timestamp: new Date().toISOString(),
      channel,
      engineMode: 'gemini-live',
      step1_intake: parsed.step1_intake,
      step2_triage: parsed.step2_triage,
      step3_spatialLock: {
        ...parsed.step3_spatialLock,
        matchedPostcode: matchedRecord.postcode,
        digitalPostcode: matchedRecord.digitalPostcode,
        nipostSixDigit: matchedRecord.nipostSixDigit,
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
  } catch (err) {
    console.warn(
      '[HELPME AI] Gemini unavailable, seamlessly using Kwara Spatial Engine:',
      err instanceof Error ? err.message : String(err)
    );
    return runDeterministicTriage({
      reportText:
        trimmedText ||
        (trimmedPostcode
          ? `Emergency reported at postcode ${trimmedPostcode}.`
          : 'Incoming emergency voice dispatch near Tanke Tipper Garage, Ilorin.'),
      channel,
      postcodeHint: trimmedPostcode || undefined,
    });
  }
}

export interface LivePostcodeResolution {
  channelLabel: string;
  languageTag: string;
  rawInput: string;
  translatedSummary: string;
  severity: 'CRITICAL' | 'URGENT' | 'MODERATE';
  incidentType: string;
  postcode: string;
  nipostSixDigit: string;
  lga: string;
  coordinates: string;
  latitude: number;
  longitude: number;
  polygonLandmark: string;
  accessNote: string;
  matchedUnit: string;
  etaMinutes: number;
  distanceKm: number;
  responderSms: string;
  callerFirstAid: string;
  resolutionSource: string;
  resolvedAt: string;
}

export async function resolveLivePostcode(input: {
  reportText?: string;
  latitude?: number;
  longitude?: number;
  channelLabel?: string;
}): Promise<LivePostcodeResolution> {
  const { reportText = '', latitude, longitude, channelLabel = 'Live Intake' } =
    input;

  const hasCoords =
    typeof latitude === 'number' &&
    Number.isFinite(latitude) &&
    typeof longitude === 'number' &&
    Number.isFinite(longitude);

  const trimmedText = reportText.trim();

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
          signal: AbortSignal.timeout(2500),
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
      // Continue cleanly even if Nominatim times out
    }
  }

  const ai = getGeminiClient();

  if (ai) {
    try {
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
            trimmedText ||
            'Emergency alert triggered from live device GPS location.'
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
  - Offa (Offa LGA 13): 243001
- If the location is outside Kwara, return the accurate 2-letter Nigerian state code, 2-digit LGA code, and real NIPOST 6-digit postal code.
- Return a clean geocodeSearchQuery suitable for OpenStreetMap Nominatim in Nigeria.`;

      const aiResponse = await ai.models.generateContent({
        model: PRIMARY_GEMINI_MODEL,
        contents: promptContext,
        config: {
          systemInstruction: sysPrompt,
          responseMimeType: 'application/json',
          responseSchema: resolveSchema,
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

      let finalLat = hasCoords ? latitude! : resolved.fallbackLatitude;
      let finalLon = hasCoords ? longitude! : resolved.fallbackLongitude;
      let resolutionSource = hasCoords
        ? 'Live GPS + Nominatim + Gemini'
        : 'Gemini Spatial Resolver';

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
            signal: AbortSignal.timeout(3500),
          });
          if (geoRes.ok) {
            const items = (await geoRes.json()) as Array<{
              lat?: string;
              lon?: string;
              address?: Record<string, string>;
            }>;
            if (items[0]?.lat && items[0]?.lon) {
              finalLat = Number(items[0].lat);
              finalLon = Number(items[0].lon);
              resolutionSource = 'Live Nominatim + Gemini';
              if (items[0].address?.postcode) {
                resolved.nipostSixDigitPostcode = items[0].address.postcode;
              }
            }
          }
        } catch {
          // Use Gemini fallback coordinates
        }
      }

      const digitalPostcode = computeDigitalPostcode(
        finalLat,
        finalLon,
        resolved.stateCode,
        resolved.lgaCode
      );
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

      return {
        channelLabel: hasCoords ? 'Live Device GPS' : channelLabel,
        languageTag: resolved.languageTag,
        rawInput: trimmedText
          ? `"${trimmedText}"`
          : `Live GPS (${finalLat.toFixed(4)}°, ${finalLon.toFixed(4)}°)`,
        translatedSummary: resolved.translatedSummary,
        severity: resolved.severity,
        incidentType: resolved.incidentType,
        postcode: digitalPostcode,
        nipostSixDigit: sixDigit,
        lga: resolved.lgaName,
        coordinates: formattedCoords,
        latitude: finalLat,
        longitude: finalLon,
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
      };
    } catch (err) {
      console.warn(
        '[HELPME AI] Live Gemini resolver fallback triggered:',
        err instanceof Error ? err.message : String(err)
      );
    }
  }

  // Deterministic Kwara + Nominatim fallback when Gemini is not configured
  const fallbackTriage = runDeterministicTriage({
    reportText:
      trimmedText ||
      (nominatimData?.displayName
        ? `Emergency at ${nominatimData.displayName}`
        : 'Emergency alert from live GPS coordinates in Ilorin'),
    channel: hasCoords ? 'postcode' : 'whatsapp',
  });

  let finalLat = hasCoords ? latitude! : fallbackTriage.step3_spatialLock.latitude;
  let finalLon = hasCoords ? longitude! : fallbackTriage.step3_spatialLock.longitude;
  let resolutionSource = hasCoords
    ? 'Live GPS + Nominatim'
    : 'Kwara Spatial Postcode Engine';
  let sixDigit = fallbackTriage.step3_spatialLock.nipostSixDigit ?? '240103';

  if (!hasCoords && trimmedText) {
    try {
      const searchUrl = `https://nominatim.openstreetmap.org/search?format=jsonv2&q=${encodeURIComponent(
        `${trimmedText}, Kwara, Nigeria`
      )}&countrycodes=ng&addressdetails=1&limit=1`;
      const geoRes = await fetch(searchUrl, {
        headers: {
          'User-Agent': 'HELPME-AI-Kwara-Dispatch/1.0',
          'Accept-Language': 'en',
        },
        signal: AbortSignal.timeout(2500),
      });
      if (geoRes.ok) {
        const items = (await geoRes.json()) as Array<{
          lat?: string;
          lon?: string;
          address?: Record<string, string>;
        }>;
        if (items[0]?.lat && items[0]?.lon) {
          finalLat = Number(items[0].lat);
          finalLon = Number(items[0].lon);
          resolutionSource = 'Live Nominatim + Kwara Grid';
          if (items[0].address?.postcode && /^\d{6}$/.test(items[0].address.postcode)) {
            sixDigit = items[0].address.postcode;
          }
        }
      }
    } catch {
      // Keep authoritative Ilorin record coordinates
    }
  }

  const lgaCodeMap: Record<string, string> = {
    'Ilorin East': '06',
    'Ilorin South': '07',
    'Ilorin West': '08',
  };
  const digitalPostcode = hasCoords
    ? computeDigitalPostcode(
        finalLat,
        finalLon,
        'KW',
        lgaCodeMap[fallbackTriage.step3_spatialLock.lga] ?? '07'
      )
    : fallbackTriage.step3_spatialLock.digitalPostcode ??
      computeDigitalPostcode(finalLat, finalLon, 'KW', '07');

  const mappedSeverity: 'CRITICAL' | 'URGENT' | 'MODERATE' =
    fallbackTriage.step2_triage.severity === 'NON-CRITICAL'
      ? 'MODERATE'
      : fallbackTriage.step2_triage.severity;

  return {
    channelLabel: hasCoords ? 'Live Device GPS' : channelLabel,
    languageTag: `${fallbackTriage.step1_intake.detectedLanguage} → Clinical Dispatch`,
    rawInput: trimmedText
      ? `"${trimmedText}"`
      : `Live GPS (${finalLat.toFixed(4)}°, ${finalLon.toFixed(4)}°)`,
    translatedSummary: fallbackTriage.step1_intake.englishTranslation,
    severity: mappedSeverity,
    incidentType: fallbackTriage.step2_triage.incidentType,
    postcode: digitalPostcode,
    nipostSixDigit:
      nominatimData?.postcode && /^\d{6}$/.test(nominatimData.postcode)
        ? nominatimData.postcode
        : sixDigit,
    lga: nominatimData?.county || `${fallbackTriage.step3_spatialLock.lga} LGA`,
    coordinates: `${finalLat.toFixed(4)}° N, ${finalLon.toFixed(4)}° E`,
    latitude: finalLat,
    longitude: finalLon,
    polygonLandmark:
      nominatimData?.road && nominatimData?.suburb
        ? `${nominatimData.road} · ${nominatimData.suburb}`
        : fallbackTriage.step3_spatialLock.landmarkSummary,
    accessNote: fallbackTriage.step3_spatialLock.last100mAccessNote,
    matchedUnit: fallbackTriage.step4_dispatch.primaryUnitName,
    etaMinutes: fallbackTriage.step4_dispatch.estimatedEtaMinutes,
    distanceKm: fallbackTriage.step4_dispatch.distanceKm,
    responderSms: fallbackTriage.step4_dispatch.responderAlertPayload,
    callerFirstAid: fallbackTriage.step4_dispatch.citizenFeedbackEnglish,
    resolutionSource,
    resolvedAt: new Date().toISOString(),
  };
}
