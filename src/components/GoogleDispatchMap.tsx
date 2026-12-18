// Adapted from Google Maps Platform Code Assist (@vis.gl/react-google-maps Markers & Routes patterns)
import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  AdvancedMarker,
  APILoadingStatus,
  InfoWindow,
  Map as GoogleMap,
  Pin,
  useAdvancedMarkerRef,
  useApiLoadingStatus,
  useMap,
  useMapsLibrary,
} from '@vis.gl/react-google-maps';
import type { SimulatorScenario } from '../data/helpmeLandingData.ts';

interface RouteMetrics {
  distanceKm: number;
  etaMinutes: number;
}

interface GoogleDispatchMapProps {
  scenario: SimulatorScenario;
  onMapPinDrop: (lat: number, lng: number) => void;
  onRouteComputed?: (metrics: RouteMetrics) => void;
}

type ComputeRoutesPromise = ReturnType<
  typeof google.maps.routes.Route.computeRoutes
>;

function isQuotaError(err: unknown): boolean {
  const msg = err instanceof Error ? err.message : String(err);
  return (
    msg.includes('RESOURCE_EXHAUSTED') ||
    msg.includes('OVER_QUERY_LIMIT') ||
    msg.includes('QuotaExceeded') ||
    msg.includes('429')
  );
}

interface DispatchRouteControllerProps {
  originLat: number;
  originLng: number;
  destLat: number;
  destLng: number;
  onRouteComputed?: (metrics: RouteMetrics) => void;
  onRouteStatusChange?: (status: string | null) => void;
}

const DispatchRouteController: React.FC<DispatchRouteControllerProps> = ({
  originLat,
  originLng,
  destLat,
  destLng,
  onRouteComputed,
  onRouteStatusChange,
}) => {
  const map = useMap();
  const routesLib = useMapsLibrary('routes');

  const polylinesRef = useRef<google.maps.Polyline[]>([]);
  const lastFetchedKeyRef = useRef<string | null>(null);
  const inFlightRef = useRef<{
    key: string;
    promise: ComputeRoutesPromise;
  } | null>(null);
  const onRouteComputedRef = useRef(onRouteComputed);
  const onRouteStatusRef = useRef(onRouteStatusChange);

  useEffect(() => {
    onRouteComputedRef.current = onRouteComputed;
    onRouteStatusRef.current = onRouteStatusChange;
  });

  const originKey = `${originLat.toFixed(5)},${originLng.toFixed(5)}`;
  const destKey = `${destLat.toFixed(5)},${destLng.toFixed(5)}`;

  useEffect(() => {
    if (!map) return;

    // Fit both pins while route computes
    const requestKey = `${originKey}->${destKey}:DRIVING`;

    if (!routesLib) {
      map.panTo({ lat: destLat, lng: destLng });
      return;
    }

    if (lastFetchedKeyRef.current === requestKey) {
      polylinesRef.current.forEach((p) => {
        if (p.getMap() !== map) p.setMap(map);
      });
      return;
    }

    let cancelled = false;
    const reusesInFlight = inFlightRef.current?.key === requestKey;
    let activePromise: ComputeRoutesPromise;

    if (reusesInFlight && inFlightRef.current) {
      activePromise = inFlightRef.current.promise;
    } else {
      polylinesRef.current.forEach((p) => p.setMap(null));
      polylinesRef.current = [];
      lastFetchedKeyRef.current = null;

      const request: google.maps.routes.ComputeRoutesRequest = {
        origin: { lat: originLat, lng: originLng },
        destination: { lat: destLat, lng: destLng },
        travelMode: 'DRIVING',
        fields: ['path', 'distanceMeters', 'durationMillis', 'viewport'],
      };

      activePromise = routesLib.Route.computeRoutes(request);
      inFlightRef.current = { key: requestKey, promise: activePromise };
    }

    onRouteStatusRef.current?.('Routing...');

    activePromise
      .then(({ routes }) => {
        if (cancelled) return;
        if (inFlightRef.current?.key === requestKey) {
          inFlightRef.current = null;
        }
        lastFetchedKeyRef.current = requestKey;

        if (!routes || routes.length === 0) {
          onRouteStatusRef.current?.('Direct vector');
          map.panTo({ lat: destLat, lng: destLng });
          return;
        }

        const primaryRoute = routes[0];
        const newPolylines = primaryRoute.createPolylines();
        newPolylines.forEach((polyline: google.maps.Polyline) => {
          polyline.setOptions({
            strokeColor: '#1E3A8A',
            strokeWeight: 5,
            strokeOpacity: 0.9,
          });
          polyline.setMap(map);
        });
        polylinesRef.current = newPolylines;

        if (primaryRoute.viewport) {
          map.fitBounds(primaryRoute.viewport, 48);
        }

        const distKm = Number(
          ((primaryRoute.distanceMeters ?? 0) / 1000).toFixed(1)
        );
        const etaMin = Math.max(
          2,
          Math.round((primaryRoute.durationMillis ?? 0) / 60000)
        );
        if (distKm > 0) {
          onRouteComputedRef.current?.({
            distanceKm: distKm,
            etaMinutes: etaMin,
          });
        }
        onRouteStatusRef.current?.('Live road route');
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        if (inFlightRef.current?.key === requestKey) {
          inFlightRef.current = null;
        }
        // Latch failed key so identical endpoints never auto-retry
        lastFetchedKeyRef.current = requestKey;
        if (isQuotaError(err)) {
          window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
        }
        map.panTo({ lat: destLat, lng: destLng });
        onRouteStatusRef.current?.('Vector fallback');
      });

    return () => {
      cancelled = true;
    };
  }, [map, routesLib, originKey, destKey, originLat, originLng, destLat, destLng]);

  useEffect(() => {
    return () => {
      polylinesRef.current.forEach((p) => p.setMap(null));
      polylinesRef.current = [];
    };
  }, []);

  return null;
};

export const GoogleDispatchMap: React.FC<GoogleDispatchMapProps> = ({
  scenario,
  onMapPinDrop,
  onRouteComputed,
}) => {
  const apiStatus = useApiLoadingStatus();
  const [incidentMarkerRef, incidentMarker] = useAdvancedMarkerRef();
  const [unitMarkerRef, unitMarker] = useAdvancedMarkerRef();
  const [openWindow, setOpenWindow] = useState<'incident' | 'unit' | null>(
    'incident'
  );
  const [routeStatus, setRouteStatus] = useState<string | null>(null);

  const handleCloseInfo = useCallback(() => setOpenWindow(null), []);

  useEffect(() => {
    setOpenWindow('incident');
  }, [scenario.lat, scenario.lng, scenario.postcode]);

  if (
    apiStatus === APILoadingStatus.FAILED ||
    apiStatus === APILoadingStatus.AUTH_FAILURE
  ) {
    return (
      <div className="h-[340px] sm:h-[380px] w-full rounded-xl border border-slate-200 bg-slate-100 flex flex-col items-center justify-center p-6 text-center">
        <p className="text-sm font-semibold text-[#0F172A]">
          Map display unavailable
        </p>
        <p className="mt-1 text-xs text-slate-600 max-w-sm">
          Unable to load Google Maps tiles. Verify your network or API quota;
          postcode resolution above remains active.
        </p>
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-slate-200 overflow-hidden bg-white flex flex-col">
      <div className="px-4 py-2.5 bg-[#0F172A] text-white flex flex-wrap items-center justify-between gap-2 text-xs">
        <span className="font-semibold">
          Google Map · Live Postcode & Unit Route
        </span>
        <span className="font-mono text-[11px] text-emerald-400">
          {routeStatus || 'Click map to pin'}
        </span>
      </div>

      {/* Explicit sized container (CF2) */}
      <div className="h-[320px] sm:h-[360px] w-full relative">
        <GoogleMap
          mapId="DEMO_MAP_ID"
          defaultCenter={{ lat: scenario.lat, lng: scenario.lng }}
          defaultZoom={14}
          gestureHandling="greedy"
          streetViewControl={false}
          mapTypeControl={false}
          fullscreenControl={false}
          internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
          onClick={(ev) => {
            const latLng = ev.detail.latLng;
            if (latLng) {
              onMapPinDrop(latLng.lat, latLng.lng);
            }
          }}
          style={{ width: '100%', height: '100%' }}
        >
          {/* Incident Pin (Crimson) */}
          <AdvancedMarker
            ref={incidentMarkerRef}
            position={{ lat: scenario.lat, lng: scenario.lng }}
            title={`Incident: ${scenario.postcode}`}
            onClick={() => setOpenWindow('incident')}
          >
            <Pin
              background="#DC2626"
              borderColor="#991B1B"
              glyphColor="#FFFFFF"
            />
          </AdvancedMarker>

          {openWindow === 'incident' && incidentMarker && (
            <InfoWindow
              anchor={incidentMarker}
              maxWidth={240}
              onCloseClick={handleCloseInfo}
            >
              <div className="text-xs text-[#0F172A] leading-snug">
                <p className="font-mono font-bold text-[#059669]">
                  {scenario.postcode}
                </p>
                <p className="font-semibold mt-0.5">
                  {scenario.polygonLandmark}
                </p>
                <p className="font-mono text-[11px] text-slate-500 mt-0.5">
                  NIPOST {scenario.nipostSixDigit || '240103'}
                  {scenario.plusCode ? ` · ${scenario.plusCode}` : ''}
                </p>
              </div>
            </InfoWindow>
          )}

          {/* Matched Responder Unit Pin (Civic Navy) */}
          <AdvancedMarker
            ref={unitMarkerRef}
            position={{ lat: scenario.unitLat, lng: scenario.unitLng }}
            title={scenario.matchedUnit}
            onClick={() => setOpenWindow('unit')}
          >
            <Pin
              background="#1E3A8A"
              borderColor="#0F172A"
              glyphColor="#FFFFFF"
            />
          </AdvancedMarker>

          {openWindow === 'unit' && unitMarker && (
            <InfoWindow
              anchor={unitMarker}
              maxWidth={220}
              onCloseClick={handleCloseInfo}
            >
              <div className="text-xs text-[#0F172A] leading-snug">
                <p className="font-bold">{scenario.matchedUnit}</p>
                <p className="font-mono text-[11px] text-[#059669] mt-0.5">
                  {scenario.distanceKm} km · ETA {scenario.etaMinutes} min
                </p>
              </div>
            </InfoWindow>
          )}

          <DispatchRouteController
            originLat={scenario.unitLat}
            originLng={scenario.unitLng}
            destLat={scenario.lat}
            destLng={scenario.lng}
            onRouteComputed={onRouteComputed}
            onRouteStatusChange={setRouteStatus}
          />
        </GoogleMap>
      </div>

      {/* Concise Map Legend */}
      <div className="px-4 py-2 bg-[#F8FAFC] border-t border-slate-200 flex flex-wrap items-center justify-between gap-3 text-[11px] text-slate-600">
        <div className="flex items-center gap-4">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-[#DC2626]" />
            Incident Parcel
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-[#1E3A8A]" />
            {scenario.matchedUnit}
          </span>
        </div>
        <span className="font-mono text-slate-500">
          Tap anywhere on map to resolve postcode
        </span>
      </div>
    </div>
  );
};
