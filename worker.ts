import {
  resolveRealtimePostcode,
  runTriagePipeline,
  transcribeLiveAudioChunk,
} from './src/lib/dispatchService.ts';

interface WorkerEnv {
  ASSETS: {
    fetch(request: Request): Promise<Response>;
  };
  GEMINI_API_KEY?: string;
  VITE_GOOGLE_MAPS_API_KEY?: string;
  APP_URL?: string;
}

function jsonResponse(payload: unknown, status = 200): Response {
  return new Response(JSON.stringify(payload), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
    },
  });
}

export default {
  async fetch(request: Request, env: WorkerEnv): Promise<Response> {
    const url = new URL(request.url);

    if (url.pathname === '/api/health' && request.method === 'GET') {
      return jsonResponse({
        ok: true,
        runtime: 'cloudflare-workers',
        hasApiKey: Boolean(env.GEMINI_API_KEY),
        hasMapsKey: Boolean(env.VITE_GOOGLE_MAPS_API_KEY),
        model: 'gemini-4-hydrogen',
      });
    }

    const dispatchEnv = {
      geminiApiKey: env.GEMINI_API_KEY,
      mapsApiKey: env.VITE_GOOGLE_MAPS_API_KEY,
      appUrl: env.APP_URL || url.origin,
    };

    if (url.pathname === '/api/triage' && request.method === 'POST') {
      try {
        const body = (await request.json().catch(() => ({}))) as Record<
          string,
          unknown
        >;
        const result = await runTriagePipeline(body, dispatchEnv);
        return jsonResponse(result.payload, result.status);
      } catch (err) {
        const message =
          err instanceof Error ? err.message : 'Unexpected server error';
        return jsonResponse({ error: `Triage pipeline error: ${message}` }, 500);
      }
    }

    if (url.pathname === '/api/resolve-postcode' && request.method === 'POST') {
      try {
        const body = (await request.json().catch(() => ({}))) as Record<
          string,
          unknown
        >;
        const result = await resolveRealtimePostcode(body, dispatchEnv);
        return jsonResponse(result.payload, result.status);
      } catch (err) {
        const message =
          err instanceof Error
            ? err.message
            : 'Unable to resolve live postcode';
        return jsonResponse({ error: message }, 500);
      }
    }

    if (url.pathname === '/api/transcribe-live' && request.method === 'POST') {
      try {
        const body = (await request.json().catch(() => ({}))) as Record<
          string,
          unknown
        >;
        const result = await transcribeLiveAudioChunk(body, dispatchEnv);
        return jsonResponse(result.payload, result.status);
      } catch (err) {
        const message =
          err instanceof Error ? err.message : 'Live transcription failed';
        return jsonResponse({ error: message, transcript: '' }, 500);
      }
    }

    return env.ASSETS.fetch(request);
  },
};
