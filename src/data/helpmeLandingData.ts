export interface SimulatorScenario {
  id: 'tanke-maternal' | 'sabo-fire' | 'post-office-rta';
  tabTitle: string;
  channelLabel: string;
  detectedLanguage?: string;
  languageTag: string;
  rawInput: string;
  translatedSummary: string;
  severity: 'CRITICAL' | 'URGENT' | 'MODERATE';
  incidentType: string;
  postcode: string;
  nipostSixDigit?: string;
  plusCode?: string;
  formattedAddress?: string;
  placeId?: string;
  resolutionSource?: string;
  lga: string;
  coordinates: string;
  lat: number;
  lng: number;
  polygonLandmark: string;
  accessNote: string;
  matchedUnit: string;
  unitLat: number;
  unitLng: number;
  etaMinutes: number;
  distanceKm: number;
  responderSms: string;
  callerFirstAid: string;
  callerFirstAidLocalized?: string;
}

export const SIMULATOR_SCENARIOS: SimulatorScenario[] = [
  {
    id: 'tanke-maternal',
    tabTitle: 'Tanke Maternal Trauma',
    channelLabel: 'Pidgin Voice · 00:09',
    detectedLanguage: 'Nigerian Pidgin',
    languageTag: 'Pidgin → English',
    rawInput:
      '“Abeg help us! Okada jam pregnant woman near Tanke Tipper Garage, she dey bleed plenty!”',
    translatedSummary:
      'Pregnant patient struck by motorcycle near Tanke Tipper Garage with active bleeding.',
    severity: 'CRITICAL',
    incidentType: 'Maternal Trauma & Hemorrhage',
    postcode: 'KW 07 A09 DB 09',
    nipostSixDigit: '240103',
    plusCode: 'FJHR+RF Ilorin',
    resolutionSource: 'Google Maps + NIPOST 240103',
    lga: 'Ilorin South LGA',
    coordinates: '8.4796° N, 4.6112° E',
    lat: 8.4796,
    lng: 4.6112,
    polygonLandmark: 'Tanke Tipper Garage · University Rd',
    accessNote:
      'Bypass market lane; stage ambulance on eastbound University Rd shoulder.',
    matchedUnit: 'Tanke Ambulance Bay → UITH',
    unitLat: 8.4805,
    unitLng: 4.605,
    etaMinutes: 4,
    distanceKm: 0.7,
    responderSms:
      'HELPME-CAD [CRITICAL] MATERNAL TRAUMA | KW 07 A09 DB 09 | NIPOST 240103 (8.4796N, 4.6112E) | Tanke Tipper Garage, Ilorin South. ACCESS: Stage on eastbound University Rd. Unit: Tanke Amb -> UITH. ETA 4m.',
    callerFirstAid:
      'Unit is 4 mins away. Do not lift her. Lay her on her left side and press a clean cloth gently on bleeding.',
    callerFirstAidLocalized:
      'Ambulance go reach in 4 mins. Abeg no lift am up. Make she lie down for her left side, use clean cloth hold di place wey blood dey comot gently.',
  },
  {
    id: 'sabo-fire',
    tabTitle: 'Sabo Line Fire Outbreak',
    channelLabel: 'Yoruba / English WhatsApp',
    detectedLanguage: 'Yoruba + English',
    languageTag: 'Yoruba → English',
    rawInput:
      '“E gba wa o! Ina ti gba residential compound behind Sabo Line market, heavy smoke everywhere!”',
    translatedSummary:
      'Active residential compound fire behind Sabo Line market with heavy smoke.',
    severity: 'CRITICAL',
    incidentType: 'Structural Fire',
    postcode: 'KW 06 B14 EC 04',
    nipostSixDigit: '240223',
    plusCode: 'FHX9+XC Ilorin',
    resolutionSource: 'Google Maps + NIPOST 240223',
    lga: 'Ilorin East LGA',
    coordinates: '8.4974° N, 4.5685° E',
    lat: 8.4974,
    lng: 4.5685,
    polygonLandmark: 'Rear of Sabo Line Market',
    accessNote:
      'Narrow 2.4m alley; stage tanker on Maraba–Sabo road with 60m hose line.',
    matchedUnit: 'Kwara State Fire Service HQ',
    unitLat: 8.491,
    unitLng: 4.5535,
    etaMinutes: 6,
    distanceKm: 1.8,
    responderSms:
      'HELPME-CAD [CRITICAL] STRUCTURE FIRE | KW 06 B14 EC 04 | NIPOST 240223 (8.4974N, 4.5685E) | Behind Sabo Line Market, Ilorin East. ACCESS: Stage on Maraba-Sabo road; 60m hose needed. ETA 6m.',
    callerFirstAid:
      'Fire Service is 6 mins away. Evacuate everyone outdoors, stay low under smoke, and do not re-enter.',
    callerFirstAidLocalized:
      'Àwọn òṣìṣẹ́ paná-paná ń bọ̀ láàrin ìṣẹ́jú mẹ́fà. Ẹ mú gbogbo ènìyàn jáde síta, ẹ tẹ̀ sẹ́bàá èéfí, ẹ má sì padà wọlé.',
  },
  {
    id: 'post-office-rta',
    tabTitle: 'Post Office Flyover RTA',
    channelLabel: 'SMS / USSD',
    detectedLanguage: 'English',
    languageTag: 'English SMS → Dispatch',
    rawInput:
      '“Multiple car crash on Post Office flyover heading toward Challenge, two people trapped inside.”',
    translatedSummary:
      'Multi-car crash on Post Office flyover southbound ramp with two trapped occupants.',
    severity: 'URGENT',
    incidentType: 'Multi-Vehicle RTA & Extrication',
    postcode: 'KW 08 C03 WA 12',
    nipostSixDigit: '240001',
    plusCode: 'FGVX+7W Ilorin',
    resolutionSource: 'Google Maps + NIPOST 240001',
    lga: 'Ilorin West LGA',
    coordinates: '8.4932° N, 4.5498° E',
    lat: 8.4932,
    lng: 4.5498,
    polygonLandmark: 'Post Office Flyover · Challenge Ramp',
    accessNote:
      'Elevated span; use Ahmadu Bello Way contra-flow lane to bypass traffic.',
    matchedUnit: 'General Hospital Ilorin ALS + Rescue',
    unitLat: 8.4852,
    unitLng: 4.5315,
    etaMinutes: 7,
    distanceKm: 2.2,
    responderSms:
      'HELPME-CAD [URGENT] RTA ENTRAPMENT | KW 08 C03 WA 12 | NIPOST 240001 (8.4932N, 4.5498E) | Post Office Flyover, Ilorin West. 2 trapped. ACCESS: Ahmadu Bello contra-flow. ETA 7m.',
    callerFirstAid:
      'Rescue team is 7 mins away. Keep hazards on, turn off ignitions if safe, and do not pull trapped passengers.',
  },
];

export const PROBLEM_PILLARS = [
  {
    index: '01',
    metric: '10–20 min',
    metricCaption: 'lost locating gates',
    title: 'Address Ambiguity',
    description:
      'Vague landmarks force ambulance crews into repeated callback loops.',
  },
  {
    index: '02',
    metric: '3+ languages',
    metricCaption: 'on 2G / voice notes',
    title: 'Language Barriers',
    description:
      'Callers speak Yoruba, Pidgin, or local dialects on low-bandwidth lines.',
  },
  {
    index: '03',
    metric: '0 visibility',
    metricCaption: 'into bed readiness',
    title: 'Blind Referrals',
    description:
      'Units arrive without pre-alerting trauma bays, oxygen, or surgical teams.',
  },
];

export const PIPELINE_STEPS = [
  {
    step: '01',
    title: 'Voice Intake',
    description:
      'Transcribes Yoruba, Pidgin, or English via voice, WhatsApp, or SMS.',
  },
  {
    step: '02',
    title: 'Map + Postcode Lock',
    description:
      'Pins the exact Google Map parcel and 11-character NIPOST Digital Postcode.',
  },
  {
    step: '03',
    title: 'Autonomous Triage',
    description:
      'Scores severity, filters duplicates, and matches nearest hospital or fire bay.',
  },
  {
    step: '04',
    title: 'Two-Way Dispatch',
    description:
      'Sends CAD/SMS access routes to units and calm first-aid steps to callers.',
  },
];

export const PILOT_PHASES = [
  {
    phase: 'Phase 01',
    timeline: 'Days 1–30',
    title: 'Corridor Pilot',
    scope: 'Tanke – UNILORIN – Post Office',
    details:
      'Launch multilingual voice-to-postcode triage across Ilorin’s busiest corridor.',
  },
  {
    phase: 'Phase 02',
    timeline: 'Days 31–90',
    title: 'Hospital & Fire Sync',
    scope: 'UITH · General Hospital · Sobi · Fire HQ',
    details:
      'Link live trauma bay readiness and fire pumpers directly to dispatch briefs.',
  },
  {
    phase: 'Phase 03',
    timeline: 'Month 4+',
    title: 'Statewide Scale',
    scope: 'All 16 Kwara LGAs (SMS & USSD)',
    details:
      'Expand postcode-locked dispatch across Kwara North, Central, and South.',
  },
];
