export type IntakeChannel = 'voice' | 'whatsapp' | 'postcode';

export type SeverityLevel = 'CRITICAL' | 'URGENT' | 'NON-CRITICAL';

export type IncidentCategory =
  | 'Maternal'
  | 'Trauma/RTA'
  | 'Fire'
  | 'Civic Hazard'
  | 'Medical';

export type IlorinLGA = 'Ilorin South' | 'Ilorin West' | 'Ilorin East';

export interface PostcodeRecord {
  postcode: string;
  digitalPostcode: string;
  nipostSixDigit: string;
  zoneName: string;
  lga: IlorinLGA;
  landmark: string;
  latitude: number;
  longitude: number;
  accessNote: string;
  ward: string;
  roadCorridor: string;
}

export interface ResponderAsset {
  id: string;
  name: string;
  shortName: string;
  category: 'Hospital' | 'Fire Service' | 'Ambulance Bay' | 'Civic Works';
  postcode: string;
  lga: IlorinLGA;
  latitude: number;
  longitude: number;
  capabilities: string[];
  contactChannel: string;
  status: 'Active' | 'Standby' | 'Dispatched';
  activeIncidentId?: string;
}

export interface DemoScenario {
  id: string;
  label: string;
  channel: IntakeChannel;
  languageHint: string;
  text: string;
  postcodeHint?: string;
}

export interface TriageStep1Intake {
  originalText: string;
  detectedLanguage: string;
  englishTranslation: string;
  confidenceNote: string;
}

export interface TriageStep2Classification {
  severity: SeverityLevel;
  incidentType: IncidentCategory;
  isDuplicateOrNonEmergency: boolean;
  triageRationale: string;
  estimatedCasualties: number;
  requiredCapabilities: string[];
}

export interface TriageStep3SpatialLock {
  matchedPostcode: string;
  digitalPostcode?: string;
  nipostSixDigit?: string;
  zoneName: string;
  lga: IlorinLGA;
  latitude: number;
  longitude: number;
  landmarkSummary: string;
  last100mAccessNote: string;
  matchMethod: string;
}

export interface TriageStep4Dispatch {
  primaryUnitId: string;
  primaryUnitName: string;
  backupUnitName: string;
  dispatchAction:
    | 'IMMEDIATE_CODE_RED_DISPATCH'
    | 'PRIORITY_UNIT_DISPATCH'
    | 'MUNICIPAL_QUEUE_ROUTING';
  estimatedEtaMinutes: number;
  distanceKm: number;
  responderAlertPayload: string;
  citizenFeedbackEnglish: string;
  citizenFeedbackLocalized: string;
}

export interface TriageResult {
  incidentId: string;
  timestamp: string;
  channel: IntakeChannel;
  engineMode?: 'gemini-live' | 'kwara-spatial-engine';
  step1_intake: TriageStep1Intake;
  step2_triage: TriageStep2Classification;
  step3_spatialLock: TriageStep3SpatialLock;
  step4_dispatch: TriageStep4Dispatch;
}

export interface IncidentHistoryEntry extends TriageResult {
  dispatchedConfirmed: boolean;
}

export interface PilotInquiry {
  id: string;
  orgName: string;
  contactEmail: string;
  stakeholderRole: string;
  corridorPriority?: string;
  submittedAt: string;
}
