export interface SimulatorScenario {
  id: 'tanke-maternal' | 'sabo-fire' | 'post-office-rta';
  tabTitle: string;
  channelLabel: string;
  languageTag: string;
  rawInput: string;
  translatedSummary: string;
  severity: 'CRITICAL' | 'URGENT' | 'MODERATE';
  incidentType: string;
  postcode: string;
  nipostSixDigit?: string;
  resolutionSource?: string;
  lga: string;
  coordinates: string;
  polygonLandmark: string;
  accessNote: string;
  matchedUnit: string;
  etaMinutes: number;
  distanceKm: number;
  responderSms: string;
  callerFirstAid: string;
}

export const SIMULATOR_SCENARIOS: SimulatorScenario[] = [
  {
    id: 'tanke-maternal',
    tabTitle: 'Tanke Maternal Trauma',
    channelLabel: 'Pidgin Voice Note · 00:09',
    languageTag: 'Nigerian Pidgin -> Clinical English',
    rawInput:
      '"Abeg help us! Okada jam pregnant woman near Tanke Tipper Garage, she dey bleed plenty!"',
    translatedSummary:
      'Commercial motorcycle collision involving a pregnant patient near Tanke Tipper Garage junction with active obstetric hemorrhage.',
    severity: 'CRITICAL',
    incidentType: 'Maternal Trauma & Hemorrhage',
    postcode: 'KW 07 A09 DB 09',
    nipostSixDigit: '240103',
    resolutionSource: 'NIPOST District 240103',
    lga: 'Ilorin South LGA',
    coordinates: '8.4796° N, 4.6112° E',
    polygonLandmark: 'Tanke Tipper Garage Junction · University Rd Corridor',
    accessNote:
      'Avoid inner market stall lane; stage ambulance on outer eastbound University Road shoulder.',
    matchedUnit: 'UITH Trauma & Obstetric Team',
    etaMinutes: 9,
    distanceKm: 3.8,
    responderSms:
      'HELPME-CAD [CRITICAL] MATERNAL TRAUMA | DIGITAL: KW 07 A09 DB 09 | NIPOST: 240103 (8.4796N, 4.6112E) | Tanke Tipper Garage, Ilorin South. 1x pregnant female, post-RTA hemorrhage. ACCESS: Stage on outer University Rd eastbound lane. UITH Trauma Bay alerted. ETA 9m.',
    callerFirstAid:
      'Ambulance from UITH is 9 minutes away. Do not carry her up. Help her lie on her left side, keep her warm, and press a clean cloth gently against any external bleeding.',
  },
  {
    id: 'sabo-fire',
    tabTitle: 'Sabo Line Fire Outbreak',
    channelLabel: 'Yoruba / English WhatsApp',
    languageTag: 'Yoruba + English -> Clinical English',
    rawInput:
      '"E gba wa o! Ina ti gba residential compound behind Sabo Line market, heavy smoke everywhere!"',
    translatedSummary:
      'Active structural fire inside a densely built residential compound immediately behind Sabo Line market with heavy smoke inhalation risk.',
    severity: 'CRITICAL',
    incidentType: 'Structural Fire & Smoke Hazard',
    postcode: 'KW 06 B14 EC 04',
    nipostSixDigit: '240223',
    resolutionSource: 'NIPOST District 240223',
    lga: 'Ilorin East LGA',
    coordinates: '8.4974° N, 4.5685° E',
    polygonLandmark: 'Residential Compound · Rear of Sabo Line Market',
    accessNote:
      'Narrow residential alley (2.4m width); primary fire pumper must stage on Maraba to Sabo arterial and deploy 60m hose extension.',
    matchedUnit: 'Kwara State Fire Service HQ (Pumper 02)',
    etaMinutes: 6,
    distanceKm: 2.1,
    responderSms:
      'HELPME-CAD [CRITICAL] STRUCTURE FIRE | DIGITAL: KW 06 B14 EC 04 | NIPOST: 240223 (8.4974N, 4.5685E) | Behind Sabo Line Market, Ilorin East. Heavy smoke. ACCESS: Stage tanker on Maraba-Sabo arterial; 60m hose line required for inner compound. ETA 6m.',
    callerFirstAid:
      'Kwara Fire Service is 6 minutes away. Evacuate everyone outside immediately, stay low below smoke level, cover nose and mouth with a wet cloth, and do not re-enter.',
  },
  {
    id: 'post-office-rta',
    tabTitle: 'Post Office Flyover RTA',
    channelLabel: 'SMS / USSD Fallback',
    languageTag: 'English SMS -> Verified Dispatch',
    rawInput:
      '"Multiple car crash on Post Office flyover heading toward Challenge, two people trapped inside."',
    translatedSummary:
      'Multi-vehicle road traffic collision on the southbound ramp of Post Office flyover toward Challenge with two occupants requiring extrication.',
    severity: 'URGENT',
    incidentType: 'Multi-Vehicle RTA & Extrication',
    postcode: 'KW 08 C03 WA 12',
    nipostSixDigit: '240001',
    resolutionSource: 'NIPOST District 240001',
    lga: 'Ilorin West LGA',
    coordinates: '8.4932° N, 4.5498° E',
    polygonLandmark: 'Post Office Flyover · Challenge Southbound Ramp',
    accessNote:
      'Elevated concrete span; dispatch rescue unit via Ahmadu Bello Way contra-flow approach to bypass southbound tailback.',
    matchedUnit: 'General Hospital Ilorin ALS + Rescue Unit',
    etaMinutes: 7,
    distanceKm: 2.4,
    responderSms:
      'HELPME-CAD [URGENT] RTA ENTRAPMENT | DIGITAL: KW 08 C03 WA 12 | NIPOST: 240001 (8.4932N, 4.5498E) | Post Office Flyover -> Challenge, Ilorin West. 2x trapped casualties. ACCESS: Approach via Ahmadu Bello Way contra-flow lane. General Hospital ER prepped. ETA 7m.',
    callerFirstAid:
      'Rescue unit and ambulance are 7 minutes away. Keep hazard lights on, switch off vehicle ignitions if safe, and do not pull trapped passengers from seats to avoid spinal injury.',
  },
];

export const PROBLEM_PILLARS = [
  {
    index: '01',
    metric: '10 to 20 min',
    metricCaption: 'lost hunting landmarks',
    title: 'Address Ambiguity',
    description:
      'Informal directions like "after the yellow kiosk" force ambulance drivers into repeated callback loops while hunting for the right compound.',
  },
  {
    index: '02',
    metric: '3+ languages',
    metricCaption: 'over low-bandwidth lines',
    title: 'Language & Data Barriers',
    description:
      'Distressed callers speak Yoruba, Nigerian Pidgin, or local dialects over 2G voice calls, WhatsApp voice notes, or USSD menus.',
  },
  {
    index: '03',
    metric: 'Zero visibility',
    metricCaption: 'into receiving bay status',
    title: 'Blind Hospital Referrals',
    description:
      'Crews transport trauma and maternal patients without knowing which receiving facility has open trauma beds, oxygen, or surgical cover.',
  },
];

export const PIPELINE_STEPS = [
  {
    step: '01',
    title: 'Multilingual Voice Intake',
    description:
      'Accepts panicked English, Yoruba, or Pidgin voice notes, WhatsApp texts, or SMS/USSD fallback with no smartphone app required.',
  },
  {
    step: '02',
    title: 'Landmark-to-Postcode Lock',
    description:
      'Maps informal local landmarks directly to NIPOST 11-character Digital Building Postcodes and verified GPS polygons.',
  },
  {
    step: '03',
    title: 'Autonomous Triage & Filtering',
    description:
      'Scores clinical urgency (Critical, Urgent, Non-Critical), filters municipal hazards, and merges duplicate bystander reports.',
  },
  {
    step: '04',
    title: 'Two-Way Actionable Dispatch',
    description:
      'Sends structured CAD/SMS briefs with last-100m road access notes to crews while returning calm, localized first-aid steps to the caller.',
  },
];

export const PILOT_PHASES = [
  {
    phase: 'Phase 01',
    timeline: 'Days 1 to 30',
    title: 'Corridor Pilot',
    scope: 'Tanke, UNILORIN & Post Office Axis',
    details:
      'Deploy voice-to-postcode intake along Ilorin highest-density student, commuter, and market corridors with live response telemetry.',
  },
  {
    phase: 'Phase 02',
    timeline: 'Days 31 to 90',
    title: 'Hospital & Fire Sync',
    scope: 'UITH · General Hospital · Sobi Specialist · Kwara Fire Service',
    details:
      'Connect emergency bays, surgical readiness boards, and fire pumper staging units directly to automated HELPME AI dispatch briefs.',
  },
  {
    phase: 'Phase 03',
    timeline: 'Month 4+',
    title: 'Statewide Scale',
    scope: 'All 16 Kwara LGAs with SMS & USSD Offline Coverage',
    details:
      'Extend NIPOST digital postcode resolution and multilingual triage to rural and peri-urban LGAs across Kwara North, Central, and South.',
  },
];

export const PILOT_FAQS = [
  {
    question: 'Does a caller need to know their 11-character Digital Postcode?',
    answer:
      'No. Callers describe where they are in plain Yoruba, Pidgin, or English using everyday landmarks like Tanke Tipper Garage or Sabo Line Market. HELPME AI resolves the landmark or live GPS into the verified NIPOST 11-character parcel code automatically.',
  },
  {
    question: 'How does HELPME AI work on 2G connections or basic feature phones?',
    answer:
      'Voice notes, plain SMS, and USSD fallbacks all route into the same triage queue. Responders receive compact plain-text CAD/SMS alerts under 320 characters so dispatches arrive even when mobile data drops.',
  },
  {
    question: 'How does the system prevent prank calls or non-emergency civic clutter?',
    answer:
      'Stage 2 clinical classification separates life-threatening maternal, trauma, and fire emergencies from low-urgency municipal hazards like blocked drainage, routing civic issues to works queues so ambulances stay free.',
  },
  {
    question: 'How quickly can Kwara hospitals and fire stations plug into the pilot?',
    answer:
      'Receiving units need no heavy legacy integration on Day 1. Emergency desks can start receiving pre-alert SMS/WhatsApp briefs and view incoming dispatches from any browser-based Command Console.',
  },
];
