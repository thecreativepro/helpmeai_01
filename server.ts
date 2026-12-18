import 'dotenv/config';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import {
  resolveRealtimePostcode,
  runTriagePipeline,
  transcribeLiveAudioChunk,
} from './src/lib/dispatchService.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;

function getEnvConfig() {
  return {
    geminiApiKey: process.env.GEMINI_API_KEY,
    mapsApiKey: process.env.VITE_GOOGLE_MAPS_API_KEY,
    appUrl: process.env.APP_URL,
  };
}

async function createServer() {
  const app = express();
  app.use(express.json({ limit: '15mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({
      ok: true,
      runtime: 'node-express',
      hasApiKey: Boolean(process.env.GEMINI_API_KEY),
      hasMapsKey: Boolean(process.env.VITE_GOOGLE_MAPS_API_KEY),
      model: 'gemini-4-hydrogen',
    });
  });

  app.post('/api/triage', async (req, res) => {
    try {
      const result = await runTriagePipeline(req.body ?? {}, getEnvConfig());
      return res.status(result.status).json(result.payload);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Unexpected server error';
      console.error('[HELPME AI Triage Error]:', message);
      return res.status(500).json({
        error: `Triage pipeline error: ${message}`,
      });
    }
  });

  app.post('/api/resolve-postcode', async (req, res) => {
    try {
      const result = await resolveRealtimePostcode(
        req.body ?? {},
        getEnvConfig()
      );
      return res.status(result.status).json(result.payload);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Unable to resolve live postcode';
      console.error('[HELPME Resolve Postcode Error]:', message);
      return res.status(500).json({ error: message });
    }
  });

  app.post('/api/transcribe-live', async (req, res) => {
    try {
      const result = await transcribeLiveAudioChunk(
        req.body ?? {},
        getEnvConfig()
      );
      return res.status(result.status).json(result.payload);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Live transcription failed';
      return res.status(500).json({ error: message, transcript: '' });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`HELPME AI server running on http://0.0.0.0:${PORT}`);
  });
}

createServer().catch((err) => {
  console.error('Failed to start HELPME AI server:', err);
  process.exit(1);
});
