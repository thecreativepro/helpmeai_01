import { ILORIN_RESPONDER_ASSETS } from '../data/ilorinData.ts';
import type {
  IncidentHistoryEntry,
  PilotInquiry,
  ResponderAsset,
  TriageResult,
} from '../types/triage.ts';

interface RuntimeStore {
  incidents: IncidentHistoryEntry[];
  assets: ResponderAsset[];
  pilotInquiries: PilotInquiry[];
}

function cloneInitialAssets(): ResponderAsset[] {
  return ILORIN_RESPONDER_ASSETS.map((asset) => ({
    ...asset,
    capabilities: [...asset.capabilities],
  }));
}

const globalKey = '__HELPME_AI_RUNTIME_STORE__';
const globalObj = globalThis as unknown as Record<string, RuntimeStore | undefined>;

function getStore(): RuntimeStore {
  if (!globalObj[globalKey]) {
    globalObj[globalKey] = {
      incidents: [],
      assets: cloneInitialAssets(),
      pilotInquiries: [],
    };
  }
  return globalObj[globalKey]!;
}

export function listIncidents(): IncidentHistoryEntry[] {
  return getStore().incidents;
}

export function recordIncident(result: TriageResult): IncidentHistoryEntry {
  const store = getStore();
  const entry: IncidentHistoryEntry = {
    ...result,
    dispatchedConfirmed: false,
  };
  store.incidents = [entry, ...store.incidents].slice(0, 50);
  return entry;
}

export function confirmIncidentDispatch(
  incidentId: string,
  unitId?: string
): { incident: IncidentHistoryEntry | null; assets: ResponderAsset[] } {
  const store = getStore();
  const existing = store.incidents.find(
    (entry) => entry.incidentId === incidentId
  );
  const matchedIncident: IncidentHistoryEntry | null = existing
    ? { ...existing, dispatchedConfirmed: true }
    : null;

  if (matchedIncident) {
    store.incidents = store.incidents.map((entry) =>
      entry.incidentId === incidentId ? matchedIncident : entry
    );
  }

  const targetUnitId = unitId || matchedIncident?.step4_dispatch.primaryUnitId;
  if (targetUnitId) {
    store.assets = store.assets.map((asset) =>
      asset.id === targetUnitId
        ? { ...asset, status: 'Dispatched', activeIncidentId: incidentId }
        : asset
    );
  }

  return { incident: matchedIncident, assets: store.assets };
}

export function listAssets(): ResponderAsset[] {
  return getStore().assets;
}

export function resetAssets(): ResponderAsset[] {
  const store = getStore();
  store.assets = cloneInitialAssets();
  return store.assets;
}

export function recordPilotInquiry(input: {
  orgName: string;
  contactEmail: string;
  stakeholderRole: string;
  corridorPriority?: string;
}): PilotInquiry {
  const store = getStore();
  const inquiry: PilotInquiry = {
    id: `PILOT-${Date.now().toString(36).toUpperCase().slice(-6)}`,
    orgName: input.orgName.trim(),
    contactEmail: input.contactEmail.trim(),
    stakeholderRole: input.stakeholderRole.trim(),
    corridorPriority: input.corridorPriority?.trim() || 'Tanke-UNILORIN-Post Office',
    submittedAt: new Date().toISOString(),
  };
  store.pilotInquiries = [inquiry, ...store.pilotInquiries].slice(0, 100);
  return inquiry;
}

export function listPilotInquiries(): PilotInquiry[] {
  return getStore().pilotInquiries;
}
