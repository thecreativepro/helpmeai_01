import React, { useMemo, useState } from 'react';
import { Crosshair, Flame, Building2, Ambulance, Wrench } from 'lucide-react';
import { ILORIN_POSTCODES, ILORIN_RESPONDER_ASSETS } from '../data/ilorinData.ts';
import type {
  PostcodeRecord,
  ResponderAsset,
  SeverityLevel,
  TriageResult,
} from '../types/triage.ts';

interface IlorinZoneMapProps {
  triageResult: TriageResult | null;
  responderAssets: ResponderAsset[];
  onSimulateZone?: (postcode: PostcodeRecord) => void;
}

const MIN_LNG = 4.520;
const MAX_LNG = 4.676;
const MIN_LAT = 8.466;
const MAX_LAT = 8.552;
const SVG_W = 800;
const SVG_H = 420;
const PAD_X = 52;
const PAD_Y = 38;

function project(lat: number, lng: number): { x: number; y: number } {
  const x =
    PAD_X +
    ((lng - MIN_LNG) / (MAX_LNG - MIN_LNG)) * (SVG_W - PAD_X * 2);
  const y =
    SVG_H -
    PAD_Y -
    ((lat - MIN_LAT) / (MAX_LAT - MIN_LAT)) * (SVG_H - PAD_Y * 2);
  return { x: Number(x.toFixed(1)), y: Number(y.toFixed(1)) };
}

function getSeverityColor(severity: SeverityLevel): string {
  if (severity === 'CRITICAL') return '#DC2626';
  if (severity === 'URGENT') return '#D97706';
  return '#059669';
}

// Label offset overrides so nearby Ilorin landmarks never collide visually
const ZONE_LABEL_OFFSETS: Record<string, { dx: number; dy: number; anchor?: 'start' | 'middle' | 'end' }> = {
  '240102-KW-ILR-114': { dx: 8, dy: 15, anchor: 'start' }, // Tipper Garage
  '240102-KW-ILR-121': { dx: -8, dy: -11, anchor: 'end' }, // Tanke
  '240102-KW-ILR-189': { dx: -8, dy: -11, anchor: 'end' }, // UNILORIN
  '240102-KW-ILR-048': { dx: 10, dy: -8, anchor: 'start' }, // Sabo Line
  '240101-KW-ILR-012': { dx: -10, dy: -9, anchor: 'end' }, // Post Office
  '240101-KW-ILR-027': { dx: 10, dy: 14, anchor: 'start' }, // Challenge
  '240101-KW-ILR-063': { dx: -10, dy: 14, anchor: 'end' }, // Taiwo
  '240102-KW-ILR-095': { dx: 10, dy: 13, anchor: 'start' }, // GRA
  '240212-KW-ILR-204': { dx: -10, dy: -8, anchor: 'end' }, // Sobi
  '240101-KW-ILR-003': { dx: -10, dy: -8, anchor: 'end' }, // Oja Oba
  '240243-KW-ILR-076': { dx: 9, dy: 14, anchor: 'start' }, // Adewole Estate
  '240103-KW-ILR-142': { dx: 9, dy: 14, anchor: 'start' }, // Gaa Akanbi
};

export const IlorinZoneMap: React.FC<IlorinZoneMapProps> = ({
  triageResult,
  responderAssets,
  onSimulateZone,
}) => {
  const [selectedNode, setSelectedNode] = useState<
    | { type: 'zone'; record: PostcodeRecord }
    | { type: 'asset'; asset: ResponderAsset }
    | null
  >(null);

  const lockedPostcode = useMemo(() => {
    if (!triageResult) return null;
    return (
      ILORIN_POSTCODES.find(
        (p) => p.postcode === triageResult.step3_spatialLock.matchedPostcode
      ) ?? null
    );
  }, [triageResult]);

  const primaryAsset = useMemo(() => {
    if (!triageResult) return null;
    return (
      responderAssets.find(
        (a) => a.id === triageResult.step4_dispatch.primaryUnitId
      ) ?? null
    );
  }, [triageResult, responderAssets]);

  const roadPaths = useMemo(() => {
    const pTaiwo = project(8.4898, 4.5396);
    const pPost = project(8.4932, 4.5498);
    const pChallenge = project(8.4865, 4.5572);
    const pGRA = project(8.4820, 4.5768);
    const pTanke = project(8.4832, 4.6005);
    const pTipper = project(8.4796, 4.6112);
    const pUnilorin = project(8.4812, 4.6624);
    const pSabo = project(8.4974, 4.5685);
    const pSobi = project(8.5418, 4.5521);
    const pOjaOba = project(8.5015, 4.5412);
    const pGenHosp = project(8.4852, 4.5315);
    const pUith = project(8.5062, 4.6420);
    const pAdewole = project(8.4738, 4.5245);
    const pGaaAkanbi = project(8.4694, 4.5882);

    return {
      universityRd: `M ${pChallenge.x} ${pChallenge.y} L ${pGRA.x} ${pGRA.y} L ${pTanke.x} ${pTanke.y} L ${pTipper.x} ${pTipper.y} L ${pUnilorin.x} ${pUnilorin.y}`,
      centralAxis: `M ${pAdewole.x} ${pAdewole.y} L ${pGenHosp.x} ${pGenHosp.y} L ${pTaiwo.x} ${pTaiwo.y} L ${pPost.x} ${pPost.y} L ${pChallenge.x} ${pChallenge.y} L ${pGaaAkanbi.x} ${pGaaAkanbi.y}`,
      sobiAxis: `M ${pPost.x} ${pPost.y} L ${pSabo.x} ${pSabo.y} M ${pOjaOba.x} ${pOjaOba.y} L ${pPost.x} ${pPost.y} M ${pPost.x} ${pPost.y} L ${pSobi.x} ${pSobi.y}`,
      uithSpur: `M ${pTipper.x} ${pTipper.y} L ${pUith.x} ${pUith.y}`,
    };
  }, []);

  const asaRiverPath = useMemo(() => {
    const r1 = project(8.548, 4.546);
    const r2 = project(8.515, 4.549);
    const r3 = project(8.493, 4.5515);
    const r4 = project(8.470, 4.554);
    return `M ${r1.x} ${r1.y} Q ${r2.x - 10} ${r2.y}, ${r2.x} ${r2.y} T ${r3.x} ${r3.y} T ${r4.x} ${r4.y}`;
  }, []);

  const lockedPoint = lockedPostcode
    ? project(lockedPostcode.latitude, lockedPostcode.longitude)
    : null;
  const assetPoint = primaryAsset
    ? project(primaryAsset.latitude, primaryAsset.longitude)
    : null;

  const activeInspector = useMemo(() => {
    if (selectedNode) return selectedNode;
    if (lockedPostcode) return { type: 'zone' as const, record: lockedPostcode };
    return null;
  }, [selectedNode, lockedPostcode]);

  const severityColor = triageResult
    ? getSeverityColor(triageResult.step2_triage.severity)
    : '#1E3A8A';

  return (
    <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
      <div className="px-5 py-3.5 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-sm font-bold text-slate-900">
            Ilorin Spatial Zone & Dispatch Map
          </h2>
          <p className="text-xs text-slate-500">
            Click any NIPOST zone or emergency responder node to inspect access
            coordinates
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-4 text-[11px] text-slate-600">
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-[#1E3A8A]" aria-hidden="true" />
            NIPOST Zone
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-xs bg-emerald-600" aria-hidden="true" />
            Hospital / ALS
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-xs bg-amber-600" aria-hidden="true" />
            Fire / Rescue
          </span>
        </div>
      </div>

      <div className="relative bg-[#F8FAFC]">
        <svg
          viewBox={`0 0 ${SVG_W} ${SVG_H}`}
          className="w-full h-auto block select-none"
          role="img"
          aria-label="Interactive spatial dispatch map of Ilorin zones and emergency assets"
        >
          {/* Coordinate Grid */}
          <g stroke="#E2E8F0" strokeWidth="1">
            {[8.48, 8.50, 8.52, 8.54].map((lat) => {
              const p = project(lat, MIN_LNG);
              return (
                <g key={lat}>
                  <line x1={PAD_X - 18} y1={p.y} x2={SVG_W - 20} y2={p.y} />
                  <text
                    x={10}
                    y={p.y + 3}
                    fill="#94A3B8"
                    fontSize="9"
                    fontFamily="JetBrains Mono, monospace"
                  >
                    {lat.toFixed(2)}°N
                  </text>
                </g>
              );
            })}
            {[4.54, 4.58, 4.62, 4.66].map((lng) => {
              const p = project(MIN_LAT, lng);
              return (
                <g key={lng}>
                  <line x1={p.x} y1={22} x2={p.x} y2={SVG_H - 22} />
                  <text
                    x={p.x - 16}
                    y={SVG_H - 8}
                    fill="#94A3B8"
                    fontSize="9"
                    fontFamily="JetBrains Mono, monospace"
                  >
                    {lng.toFixed(2)}°E
                  </text>
                </g>
              );
            })}
          </g>

          {/* LGA Regional Labels */}
          <g fill="#CBD5E1" fontSize="11" fontWeight="700" letterSpacing="0.08em">
            <text x="95" y="130">ILORIN WEST</text>
            <text x="320" y="95">ILORIN EAST</text>
            <text x="485" y="388">ILORIN SOUTH</text>
          </g>

          {/* Asa River Corridor */}
          <path
            d={asaRiverPath}
            fill="none"
            stroke="#BAE6FD"
            strokeWidth="6"
            strokeLinecap="round"
            opacity="0.7"
          />
          <text
            x="202"
            y="168"
            fill="#0284C7"
            fontSize="9"
            fontWeight="600"
            opacity="0.85"
          >
            Asa River
          </text>

          {/* Arterial Roads */}
          <g fill="none" stroke="#CBD5E1" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <path d={roadPaths.universityRd} />
            <path d={roadPaths.centralAxis} />
            <path d={roadPaths.sobiAxis} />
            <path d={roadPaths.uithSpur} strokeDasharray="4 4" />
          </g>

          {/* Dispatch Route Vector (when active) */}
          {lockedPoint && assetPoint && triageResult && (
            <g>
              <line
                x1={assetPoint.x}
                y1={assetPoint.y}
                x2={lockedPoint.x}
                y2={lockedPoint.y}
                stroke={severityColor}
                strokeWidth="2.5"
                strokeDasharray="6 4"
                className="dispatch-route-flow"
              />
              {/* Midpoint ETA chip inside SVG */}
              <g
                transform={`translate(${(assetPoint.x + lockedPoint.x) / 2}, ${
                  (assetPoint.y + lockedPoint.y) / 2 - 10
                })`}
              >
                <rect
                  x="-46"
                  y="-12"
                  width="92"
                  height="20"
                  rx="4"
                  fill="#0F172A"
                />
                <text
                  x="0"
                  y="1.5"
                  textAnchor="middle"
                  fill="#FFFFFF"
                  fontSize="9.5"
                  fontFamily="JetBrains Mono, monospace"
                  fontWeight="600"
                >
                  {triageResult.step4_dispatch.distanceKm} km ·{' '}
                  {triageResult.step4_dispatch.estimatedEtaMinutes} min
                </text>
              </g>
            </g>
          )}

          {/* NIPOST Postcode Zone Nodes */}
          {ILORIN_POSTCODES.map((rec) => {
            const pt = project(rec.latitude, rec.longitude);
            const isLocked =
              lockedPostcode?.postcode === rec.postcode;
            const isSelected =
              selectedNode?.type === 'zone' &&
              selectedNode.record.postcode === rec.postcode;
            const offset = ZONE_LABEL_OFFSETS[rec.postcode] ?? {
              dx: 8,
              dy: -8,
              anchor: 'start',
            };

            return (
              <g
                key={rec.postcode}
                transform={`translate(${pt.x}, ${pt.y})`}
                onClick={() => setSelectedNode({ type: 'zone', record: rec })}
                className="cursor-pointer"
                role="button"
                tabIndex={0}
                aria-label={`${rec.zoneName} NIPOST postcode ${rec.postcode}`}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setSelectedNode({ type: 'zone', record: rec });
                  }
                }}
              >
                {isLocked && (
                  <>
                    <circle
                      r="18"
                      fill={severityColor}
                      opacity="0.16"
                    />
                    <circle
                      r="11"
                      fill="none"
                      stroke={severityColor}
                      strokeWidth="1.75"
                    />
                  </>
                )}
                <circle
                  r={isLocked ? 6 : isSelected ? 6 : 4.5}
                  fill={isLocked ? severityColor : '#1E3A8A'}
                  stroke="#FFFFFF"
                  strokeWidth="1.75"
                />
                <text
                  x={offset.dx}
                  y={offset.dy}
                  textAnchor={offset.anchor ?? 'start'}
                  fill={isLocked ? '#0F172A' : '#334155'}
                  fontSize={isLocked ? '11' : '10'}
                  fontWeight={isLocked ? '700' : '600'}
                >
                  {rec.zoneName}
                </text>
              </g>
            );
          })}

          {/* Emergency Responder Asset Markers */}
          {responderAssets.map((asset) => {
            const pt = project(asset.latitude, asset.longitude);
            const isPrimary =
              triageResult?.step4_dispatch.primaryUnitId === asset.id;
            const fill =
              asset.category === 'Fire Service'
                ? '#D97706'
                : asset.category === 'Civic Works'
                  ? '#475569'
                  : '#059669';

            return (
              <g
                key={asset.id}
                transform={`translate(${pt.x}, ${pt.y})`}
                onClick={() => setSelectedNode({ type: 'asset', asset })}
                className="cursor-pointer"
                role="button"
                tabIndex={0}
                aria-label={`${asset.name} responder asset`}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setSelectedNode({ type: 'asset', asset });
                  }
                }}
              >
                {isPrimary && (
                  <rect
                    x="-11"
                    y="-11"
                    width="22"
                    height="22"
                    rx="5"
                    fill="none"
                    stroke="#0F172A"
                    strokeWidth="2"
                  />
                )}
                <rect
                  x="-7"
                  y="-7"
                  width="14"
                  height="14"
                  rx="3"
                  fill={fill}
                  stroke="#FFFFFF"
                  strokeWidth="1.5"
                />
                <text
                  x="0"
                  y="3"
                  textAnchor="middle"
                  fill="#FFFFFF"
                  fontSize="8.5"
                  fontWeight="700"
                >
                  {asset.category === 'Fire Service'
                    ? 'F'
                    : asset.category === 'Hospital'
                      ? 'H'
                      : asset.category === 'Ambulance Bay'
                        ? 'A'
                        : 'C'}
                </text>
                <text
                  x="11"
                  y="3"
                  fill="#475569"
                  fontSize="9"
                  fontWeight={isPrimary ? '700' : '500'}
                >
                  {asset.shortName}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      {/* Selected / Locked Node Inspector Footer */}
      <div className="px-5 py-3.5 bg-white border-t border-slate-200">
        {activeInspector ? (
          activeInspector.type === 'zone' ? (
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <Crosshair
                    className="w-3.5 h-3.5 text-[#1E3A8A] shrink-0"
                    aria-hidden="true"
                  />
                  <span className="font-semibold text-slate-900">
                    {activeInspector.record.zoneName}
                  </span>
                  <span className="text-slate-300" aria-hidden="true">
                    ·
                  </span>
                  <span className="font-mono text-[#059669] font-semibold">
                    {activeInspector.record.digitalPostcode}
                  </span>
                  <span className="text-slate-300" aria-hidden="true">
                    ·
                  </span>
                  <span className="font-mono text-[#1E3A8A] font-medium">
                    {activeInspector.record.postcode}
                  </span>
                  <span className="text-slate-300" aria-hidden="true">
                    ·
                  </span>
                  <span className="text-slate-600">
                    {activeInspector.record.lga}
                  </span>
                  <span className="text-slate-300" aria-hidden="true">
                    ·
                  </span>
                  <span className="font-mono text-slate-500 tabular-nums">
                    {activeInspector.record.latitude.toFixed(4)}°N,{' '}
                    {activeInspector.record.longitude.toFixed(4)}°E
                  </span>
                </div>
                <p className="mt-1 text-xs text-slate-600 leading-relaxed">
                  {activeInspector.record.accessNote}
                </p>
              </div>
              {onSimulateZone && (
                <button
                  type="button"
                  onClick={() => onSimulateZone(activeInspector.record)}
                  className="px-3 py-1.5 text-xs font-semibold text-[#1E3A8A] bg-slate-50 border border-slate-200 rounded-md hover:bg-slate-100 transition-colors whitespace-nowrap shrink-0"
                >
                  Load Postcode in Intake
                </button>
              )}
            </div>
          ) : (
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2 text-xs">
                {activeInspector.asset.category === 'Fire Service' ? (
                  <Flame className="w-3.5 h-3.5 text-amber-600 shrink-0" aria-hidden="true" />
                ) : activeInspector.asset.category === 'Hospital' ? (
                  <Building2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" aria-hidden="true" />
                ) : activeInspector.asset.category === 'Ambulance Bay' ? (
                  <Ambulance className="w-3.5 h-3.5 text-emerald-600 shrink-0" aria-hidden="true" />
                ) : (
                  <Wrench className="w-3.5 h-3.5 text-slate-600 shrink-0" aria-hidden="true" />
                )}
                <span className="font-semibold text-slate-900">
                  {activeInspector.asset.name}
                </span>
                <span className="text-slate-300" aria-hidden="true">
                  ·
                </span>
                <span className="font-mono text-slate-600">
                  {activeInspector.asset.postcode}
                </span>
                <span className="text-slate-300" aria-hidden="true">
                  ·
                </span>
                <span className="text-slate-600">
                  Capabilities: {activeInspector.asset.capabilities.join(', ')}
                </span>
              </div>
              <span className="text-xs font-mono text-slate-600">
                Status: {activeInspector.asset.status}
              </span>
            </div>
          )
        ) : (
          <p className="text-xs text-slate-500">
            Select any Ilorin zone marker or emergency unit on the map to inspect
            its NIPOST postcode, coordinates, and last-100-meter road guidance.
          </p>
        )}
      </div>
    </div>
  );
};
