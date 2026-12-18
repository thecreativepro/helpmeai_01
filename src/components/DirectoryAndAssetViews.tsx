import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowUpRight,
  Search,
  ShieldAlert,
  ShieldCheck,
} from 'lucide-react';
import { ILORIN_POSTCODES } from '../data/ilorinData.ts';
import type {
  IlorinLGA,
  IncidentHistoryEntry,
  PostcodeRecord,
  ResponderAsset,
  SeverityLevel,
} from '../types/triage.ts';

interface PostcodeDirectoryViewProps {
  onSimulatePostcode: (record: PostcodeRecord) => void;
}

export const PostcodeDirectoryView: React.FC<PostcodeDirectoryViewProps> = ({
  onSimulatePostcode,
}) => {
  const [search, setSearch] = useState('');
  const [lgaFilter, setLgaFilter] = useState<'All' | IlorinLGA>('All');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return ILORIN_POSTCODES.filter((rec) => {
      if (lgaFilter !== 'All' && rec.lga !== lgaFilter) return false;
      if (!q) return true;
      return (
        rec.postcode.toLowerCase().includes(q) ||
        rec.digitalPostcode.toLowerCase().includes(q) ||
        rec.nipostSixDigit.toLowerCase().includes(q) ||
        rec.zoneName.toLowerCase().includes(q) ||
        rec.landmark.toLowerCase().includes(q) ||
        rec.roadCorridor.toLowerCase().includes(q)
      );
    });
  }, [search, lgaFilter]);

  return (
    <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
      <div className="p-6 border-b border-slate-200 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-lg font-bold text-slate-900">
            Ilorin NIPOST Digital Postcode Directory
          </h1>
          <p className="text-sm text-slate-600 mt-0.5">
            Spatial resolution reference across Ilorin South, Ilorin West, and
            Ilorin East LGAs.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="relative">
            <Search
              className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2"
              aria-hidden="true"
            />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search postcode or landmark..."
              aria-label="Search Ilorin postcodes"
              className="pl-9 pr-3 py-2 text-xs bg-white border border-slate-300 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#1E3A8A] w-60"
            />
          </div>

          <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
            {(['All', 'Ilorin South', 'Ilorin West', 'Ilorin East'] as const).map(
              (lga) => (
                <button
                  key={lga}
                  type="button"
                  onClick={() => setLgaFilter(lga)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                    lgaFilter === lga
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {lga}
                </button>
              )
            )}
          </div>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
              <th className="py-3 px-5">Digital & NIPOST Code</th>
              <th className="py-3 px-4">Zone & Landmark</th>
              <th className="py-3 px-4">LGA</th>
              <th className="py-3 px-4">Coordinates</th>
              <th className="py-3 px-4">Last-100m Access Note</th>
              <th className="py-3 px-5 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200 text-xs">
            {filtered.map((rec) => (
              <tr key={rec.postcode} className="hover:bg-slate-50">
                <td className="py-3.5 px-5 font-mono whitespace-nowrap">
                  <p className="font-semibold text-[#059669]">
                    {rec.digitalPostcode}
                  </p>
                  <p className="text-[11px] text-[#1E3A8A] mt-0.5">
                    {rec.postcode} · {rec.nipostSixDigit}
                  </p>
                </td>
                <td className="py-3.5 px-4">
                  <p className="font-semibold text-slate-900">{rec.zoneName}</p>
                  <p className="text-slate-500 mt-0.5">{rec.landmark}</p>
                </td>
                <td className="py-3.5 px-4 text-slate-700 whitespace-nowrap">
                  {rec.lga}
                </td>
                <td className="py-3.5 px-4 font-mono text-slate-600 tabular-nums whitespace-nowrap">
                  {rec.latitude.toFixed(4)}°N, {rec.longitude.toFixed(4)}°E
                </td>
                <td className="py-3.5 px-4 text-slate-600 max-w-md leading-relaxed">
                  {rec.accessNote}
                </td>
                <td className="py-3.5 px-5 text-right whitespace-nowrap">
                  <button
                    type="button"
                    onClick={() => onSimulatePostcode(rec)}
                    className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-[#1E3A8A] bg-slate-50 border border-slate-200 rounded-md hover:bg-slate-100 transition-colors"
                  >
                    Simulate
                    <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </td>
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr>
                <td
                  colSpan={6}
                  className="py-10 px-6 text-center text-sm text-slate-500"
                >
                  No Ilorin postcode records match your filter.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
};

interface ResponderAssetsViewProps {
  responderAssets: ResponderAsset[];
  onResetStatuses: () => void;
}

export const ResponderAssetsView: React.FC<ResponderAssetsViewProps> = ({
  responderAssets,
  onResetStatuses,
}) => {
  return (
    <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
      <div className="p-6 border-b border-slate-200 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-lg font-bold text-slate-900">
            Ilorin Emergency Responder Assets
          </h1>
          <p className="text-sm text-slate-600 mt-0.5">
            Hospital emergency bays, fire stations, ambulance staging points, and
            civic rapid response teams.
          </p>
        </div>
        <button
          type="button"
          onClick={onResetStatuses}
          className="px-3.5 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0"
        >
          Reset Unit Statuses
        </button>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
              <th className="py-3 px-5">Responder Unit</th>
              <th className="py-3 px-4">Category</th>
              <th className="py-3 px-4">NIPOST Postcode</th>
              <th className="py-3 px-4">Capabilities</th>
              <th className="py-3 px-4">Dispatch Channel</th>
              <th className="py-3 px-5 text-right">Operational Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200 text-xs">
            {responderAssets.map((asset) => (
              <tr key={asset.id} className="hover:bg-slate-50">
                <td className="py-3.5 px-5">
                  <p className="font-semibold text-slate-900">{asset.name}</p>
                  <p className="text-slate-500 mt-0.5">
                    {asset.lga} ·{' '}
                    <span className="font-mono tabular-nums">
                      {asset.latitude.toFixed(4)}°N, {asset.longitude.toFixed(4)}°E
                    </span>
                  </p>
                </td>
                <td className="py-3.5 px-4 text-slate-700 whitespace-nowrap">
                  {asset.category}
                </td>
                <td className="py-3.5 px-4 font-mono text-[#1E3A8A] whitespace-nowrap">
                  {asset.postcode}
                </td>
                <td className="py-3.5 px-4 text-slate-600">
                  {asset.capabilities.join(' · ')}
                </td>
                <td className="py-3.5 px-4 font-mono text-slate-600 whitespace-nowrap">
                  {asset.contactChannel}
                </td>
                <td className="py-3.5 px-5 text-right whitespace-nowrap font-mono font-semibold">
                  <span
                    className={
                      asset.status === 'Dispatched'
                        ? 'text-[#DC2626]'
                        : asset.status === 'Active'
                          ? 'text-[#059669]'
                          : 'text-slate-700'
                    }
                  >
                    {asset.status}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
};

interface IncidentHistoryViewProps {
  history: IncidentHistoryEntry[];
  onInspectIncident: (entry: IncidentHistoryEntry) => void;
  onRunFirstDemo: () => void;
}

function SeverityLabel({ severity }: { severity: SeverityLevel }) {
  if (severity === 'CRITICAL') {
    return (
      <span className="inline-flex items-center gap-1 text-xs font-bold text-[#DC2626]">
        <ShieldAlert className="w-3.5 h-3.5" aria-hidden="true" />
        CRITICAL
      </span>
    );
  }
  if (severity === 'URGENT') {
    return (
      <span className="inline-flex items-center gap-1 text-xs font-bold text-[#D97706]">
        <AlertTriangle className="w-3.5 h-3.5" aria-hidden="true" />
        URGENT
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 text-xs font-bold text-[#059669]">
      <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
      NON-CRITICAL
    </span>
  );
}

export const IncidentHistoryView: React.FC<IncidentHistoryViewProps> = ({
  history,
  onInspectIncident,
  onRunFirstDemo,
}) => {
  const [severityFilter, setSeverityFilter] = useState<'ALL' | SeverityLevel>(
    'ALL'
  );

  const filtered = useMemo(() => {
    if (severityFilter === 'ALL') return history;
    return history.filter((h) => h.step2_triage.severity === severityFilter);
  }, [history, severityFilter]);

  return (
    <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
      <div className="p-6 border-b border-slate-200 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-lg font-bold text-slate-900">
            Session Incident Triage History
          </h1>
          <p className="text-sm text-slate-600 mt-0.5">
            Audit trail of all emergency reports processed during this command
            session.
          </p>
        </div>

        <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
          {(['ALL', 'CRITICAL', 'URGENT', 'NON-CRITICAL'] as const).map((sev) => (
            <button
              key={sev}
              type="button"
              onClick={() => setSeverityFilter(sev)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                severityFilter === sev
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {sev === 'ALL' ? 'All Severities' : sev}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="p-12 text-center">
          <h2 className="text-sm font-bold text-slate-900">
            No Triaged Incidents Recorded Yet
          </h2>
          <p className="mt-1 text-xs text-slate-600 max-w-md mx-auto">
            Run any emergency intake report or preset scenario in the Dispatch
            Console to populate the live incident audit log.
          </p>
          <button
            type="button"
            onClick={onRunFirstDemo}
            className="mt-4 px-4 py-2 text-xs font-semibold text-white bg-[#1E3A8A] rounded-lg hover:bg-[#172E6E] transition-colors"
          >
            Run Scenario A in Console
          </button>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                <th className="py-3 px-5">Incident ID</th>
                <th className="py-3 px-4">Severity & Type</th>
                <th className="py-3 px-4">Summary</th>
                <th className="py-3 px-4">Locked Postcode</th>
                <th className="py-3 px-4">Matched Unit</th>
                <th className="py-3 px-5 text-right">Dispatch</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 text-xs">
              {filtered.map((entry) => (
                <tr key={entry.incidentId} className="hover:bg-slate-50">
                  <td className="py-3.5 px-5 font-mono text-slate-700 whitespace-nowrap">
                    {entry.incidentId}
                  </td>
                  <td className="py-3.5 px-4 whitespace-nowrap">
                    <div className="flex flex-col gap-0.5">
                      <SeverityLabel severity={entry.step2_triage.severity} />
                      <span className="text-slate-600">
                        {entry.step2_triage.incidentType}
                      </span>
                    </div>
                  </td>
                  <td className="py-3.5 px-4 text-slate-700 max-w-sm">
                    <p className="line-clamp-2">
                      {entry.step1_intake.englishTranslation}
                    </p>
                  </td>
                  <td className="py-3.5 px-4 font-mono whitespace-nowrap">
                    <p className="font-semibold text-[#059669]">
                      {entry.step3_spatialLock.digitalPostcode ||
                        entry.step3_spatialLock.matchedPostcode}
                    </p>
                    <p className="text-[11px] text-slate-500 mt-0.5">
                      {entry.step3_spatialLock.matchedPostcode}
                    </p>
                  </td>
                  <td className="py-3.5 px-4 text-slate-800 whitespace-nowrap">
                    {entry.step4_dispatch.primaryUnitName}
                  </td>
                  <td className="py-3.5 px-5 text-right whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => onInspectIncident(entry)}
                      className="px-3 py-1.5 text-xs font-semibold text-[#1E3A8A] bg-slate-50 border border-slate-200 rounded-md hover:bg-slate-100 transition-colors"
                    >
                      {entry.dispatchedConfirmed ? 'Dispatched · View' : 'Open'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
};
