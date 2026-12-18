import type { DemoScenario, PostcodeRecord, ResponderAsset } from '../types/triage.ts';

export const ILORIN_POSTCODES: PostcodeRecord[] = [
  {
    postcode: '240102-KW-ILR-114',
    zoneName: 'Tipper Garage',
    lga: 'Ilorin South',
    landmark: 'Tanke Tipper Garage Junction & Oke-Odo Axis',
    latitude: 8.4796,
    longitude: 4.6112,
    accessNote:
      'Heavy okada & roadside market congestion at Tipper Garage roundabout; approach via University Road outer eastbound lane; emergency turnaround at Tanke Oke-Odo.',
    ward: 'Tanke / Oke-Odo',
    roadCorridor: 'University Road',
  },
  {
    postcode: '240102-KW-ILR-121',
    zoneName: 'Tanke',
    lga: 'Ilorin South',
    landmark: 'Tanke Bubu / Tanke Iledu Residential Strip',
    latitude: 8.4832,
    longitude: 4.6005,
    accessNote:
      'Paved two-lane arterial off Fate-Tanke link road; narrow feeder streets off Tanke Iledu require rapid-response van or stretcher carry for final 60 meters.',
    ward: 'Tanke Central',
    roadCorridor: 'Tanke Road',
  },
  {
    postcode: '240102-KW-ILR-189',
    zoneName: 'University of Ilorin',
    lga: 'Ilorin South',
    landmark: 'UNILORIN Main Gate & Permanent Site Campus',
    latitude: 8.4812,
    longitude: 4.6624,
    accessNote:
      'Wide dual-carriageway access via University Road; coordinate campus security gate clearance at Main Gate for uninterrupted emergency corridor.',
    ward: 'UNILORIN Campus',
    roadCorridor: 'University Road',
  },
  {
    postcode: '240102-KW-ILR-048',
    zoneName: 'Sabo Line',
    lga: 'Ilorin East',
    landmark: 'Residential Compound behind Sabo Line Market',
    latitude: 8.4974,
    longitude: 4.5685,
    accessNote:
      'Tight inner residential lanes behind Sabo Line stalls; primary fire tanker must stage on Maraba–Sabo Line arterial and deploy 60m high-pressure hose line.',
    ward: 'Sabo Oke / Maraba',
    roadCorridor: 'Maraba–Sabo Line Road',
  },
  {
    postcode: '240101-KW-ILR-012',
    zoneName: 'Post Office',
    lga: 'Ilorin West',
    landmark: 'Post Office Flyover & Central Business District',
    latitude: 8.4932,
    longitude: 4.5498,
    accessNote:
      'Elevated concrete flyover bridge; contra-flow approach from Ahmadu Bello Way advisable when northbound Challenge ramp is gridlocked.',
    ward: 'Central / Post Office',
    roadCorridor: 'Ahmadu Bello Way',
  },
  {
    postcode: '240101-KW-ILR-027',
    zoneName: 'Challenge',
    lga: 'Ilorin South',
    landmark: 'Challenge Roundabout & Muritala Muhammed Way',
    latitude: 8.4865,
    longitude: 4.5572,
    accessNote:
      'Major commercial intersection with heavy transit buses; keep left at Challenge roundabout for direct outbound lane toward General Hospital or Tanke.',
    ward: 'Challenge / Unity',
    roadCorridor: 'Muritala Muhammed Way',
  },
  {
    postcode: '240101-KW-ILR-063',
    zoneName: 'Taiwo',
    lga: 'Ilorin West',
    landmark: 'Taiwo Isale Commercial Strip & Drainage Channel',
    latitude: 8.4898,
    longitude: 4.5396,
    accessNote:
      'Dense commercial strip with open roadside drainage culverts; passable by rapid-response utility vans and municipal works units.',
    ward: 'Taiwo Isale',
    roadCorridor: 'Taiwo Road',
  },
  {
    postcode: '240102-KW-ILR-095',
    zoneName: 'GRA',
    lga: 'Ilorin South',
    landmark: 'Government Reserved Area & Ahmadu Bello Avenue',
    latitude: 8.4820,
    longitude: 4.5768,
    accessNote:
      'Wide paved avenues with minimal traffic friction; direct unobstructed access for heavy rescue trucks and ALS ambulances.',
    ward: 'GRA / Fate',
    roadCorridor: 'Ahmadu Bello Way',
  },
  {
    postcode: '240212-KW-ILR-204',
    zoneName: 'Sobi',
    lga: 'Ilorin East',
    landmark: 'Sobi Hill Junction & Specialist Hospital Corridor',
    latitude: 8.5418,
    longitude: 4.5521,
    accessNote:
      'Northern arterial ascent toward Sobi Barracks and Sobi Specialist Hospital; moderate gradient near hill base with clear shoulder lane.',
    ward: 'Sobi / Alagbado',
    roadCorridor: 'Sobi Road',
  },
  {
    postcode: '240101-KW-ILR-003',
    zoneName: 'Oja Oba',
    lga: 'Ilorin West',
    landmark: "Oja Oba Central Market & Emir's Palace Core",
    latitude: 8.5015,
    longitude: 4.5412,
    accessNote:
      'High-density historic core with heavy pedestrian volume; dispatch motorcycle paramedic ahead of ambulance during daytime market hours.',
    ward: 'Oja Oba / Balogun',
    roadCorridor: 'Emir Road',
  },
];

export const ILORIN_RESPONDER_ASSETS: ResponderAsset[] = [
  {
    id: 'unit-tanke-amb',
    name: 'Tanke Ambulance Bay',
    shortName: 'Tanke Amb. Bay',
    category: 'Ambulance Bay',
    postcode: '240102-KW-ILR-110',
    lga: 'Ilorin South',
    latitude: 8.4805,
    longitude: 4.6050,
    capabilities: ['Maternal', 'Trauma/RTA', 'Medical', 'Rapid ALS'],
    contactChannel: 'VHF-CH2 / +234-803-ILR-0110',
    status: 'Standby',
  },
  {
    id: 'unit-uith',
    name: 'UITH Emergency Unit',
    shortName: 'UITH Emergency',
    category: 'Hospital',
    postcode: '240102-KW-ILR-250',
    lga: 'Ilorin South',
    latitude: 8.5062,
    longitude: 4.6420,
    capabilities: ['Trauma/RTA', 'Maternal', 'Burns', 'Tertiary Surgery'],
    contactChannel: 'CAD-UITH / +234-803-ILR-0250',
    status: 'Active',
  },
  {
    id: 'unit-general-hosp',
    name: 'General Hospital Ilorin',
    shortName: 'General Hospital',
    category: 'Hospital',
    postcode: '240101-KW-ILR-034',
    lga: 'Ilorin West',
    latitude: 8.4852,
    longitude: 4.5315,
    capabilities: ['Trauma/RTA', 'Maternal', 'Medical', 'Orthopedic'],
    contactChannel: 'CAD-GEN / +234-803-ILR-0034',
    status: 'Active',
  },
  {
    id: 'unit-fire-hq',
    name: 'Kwara State Fire Service Headquarters',
    shortName: 'Fire Service HQ',
    category: 'Fire Service',
    postcode: '240101-KW-ILR-019',
    lga: 'Ilorin West',
    latitude: 8.4910,
    longitude: 4.5535,
    capabilities: ['Fire', 'Extrication', 'Trauma/RTA', 'Hazmat'],
    contactChannel: 'FIRE-112 / +234-803-ILR-0019',
    status: 'Active',
  },
  {
    id: 'unit-sobi-hosp',
    name: 'Sobi Specialist Hospital',
    shortName: 'Sobi Specialist',
    category: 'Hospital',
    postcode: '240212-KW-ILR-201',
    lga: 'Ilorin East',
    latitude: 8.5365,
    longitude: 4.5580,
    capabilities: ['Trauma/RTA', 'Maternal', 'Medical'],
    contactChannel: 'CAD-SOBI / +234-803-ILR-0201',
    status: 'Active',
  },
  {
    id: 'unit-civic-works',
    name: 'Kwara Civic Hazard & Drainage Rapid Team',
    shortName: 'Civic Works Unit',
    category: 'Civic Works',
    postcode: '240101-KW-ILR-041',
    lga: 'Ilorin West',
    latitude: 8.4882,
    longitude: 4.5448,
    capabilities: ['Civic Hazard', 'Drainage', 'Road Clearance'],
    contactChannel: 'CIVIC-311 / +234-803-ILR-0041',
    status: 'Standby',
  },
];

export const DEMO_SCENARIOS: DemoScenario[] = [
  {
    id: 'scenario-a',
    label: 'Scenario A · Yoruba / Pidgin Maternal',
    channel: 'voice',
    languageHint: 'Nigerian Pidgin / Yoruba context',
    text: 'Abeg help us! Okada just jam one pregnant woman near Tanke Tipper Garage junction, she dey bleed plenty!',
  },
  {
    id: 'scenario-b',
    label: 'Scenario B · Fire + NIPOST Postcode',
    channel: 'whatsapp',
    languageHint: 'English + Postcode',
    text: 'Fire outbreak at a residential compound, postcode 240102-KW-ILR-048, behind Sabo Line market, heavy smoke!',
    postcodeHint: '240102-KW-ILR-048',
  },
  {
    id: 'scenario-c',
    label: 'Scenario C · Road Traffic Accident',
    channel: 'whatsapp',
    languageHint: 'English',
    text: 'Multiple car collision along Post Office flyover heading towards Challenge, three people trapped.',
  },
  {
    id: 'scenario-d',
    label: 'Scenario D · Low-Urgency Civic Filter',
    channel: 'whatsapp',
    languageHint: 'English',
    text: 'Small gutter blockage near Taiwo Isale, water is rising slowly.',
  },
];

export function haversineKm(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) *
      Math.cos(toRad(lat2)) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Number((R * c).toFixed(2));
}
