import 'dotenv/config';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { ILORIN_POSTCODES } from './src/data/ilorinData.ts';
import {
  confirmIncidentDispatch,
  listAssets,
  listIncidents,
  listPilotInquiries,
  recordIncident,
  recordPilotInquiry,
  resetAssets,
} from './src/server/store.ts';
import {
  getActiveModelName,
  hasConfiguredGeminiKey,
  resolveLivePostcode,
  runTriagePipeline,
} from './src/server/triageEngine.ts';
import type { IntakeChannel } from './src/types/triage.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;

async function createServer() {
  const app = express();
  app.use(express.json({ limit: '15mb' }));

  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('X-Frame-Options', 'SAMEORIGIN');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    next();
  });

  app.get('/api/health', (_req, res) => {
    res.json({
      ok: true,
      service: 'HELPME AI',
      hasApiKey: hasConfiguredGeminiKey(),
      model: getActiveModelName(),
      mode: hasConfiguredGeminiKey() ? 'gemini-live' : 'kwara-spatial-engine',
    });
  });

  app.get('/api/postcodes', (_req, res) => {
    res.json({ postcodes: ILORIN_POSTCODES });
  });

  app.get('/api/assets', (_req, res) => {
    res.json({ assets: listAssets() });
  });

  app.post('/api/assets', (_req, res) => {
    res.json({ assets: resetAssets() });
  });

  app.post('/api/assets/reset', (_req, res) => {
    res.json({ assets: resetAssets() });
  });

  app.get('/api/incidents', (_req, res) => {
    res.json({ incidents: listIncidents() });
  });

  app.post('/api/incidents', (req, res) => {
    const { incidentId, unitId } = (req.body ?? {}) as {
      incidentId?: string;
      unitId?: string;
    };
    if (!incidentId) {
      return res.status(400).json({ error: 'Missing incidentId' });
    }
    const updated = confirmIncidentDispatch(incidentId, unitId);
    return res.json({
      ok: true,
      incident: updated.incident,
      assets: updated.assets,
    });
  });

  app.post('/api/incidents/:incidentId/dispatch', (req, res) => {
    const { incidentId } = req.params;
    const { unitId } = (req.body ?? {}) as { unitId?: string };
    const updated = confirmIncidentDispatch(incidentId, unitId);
    return res.json({
      ok: true,
      incident: updated.incident,
      assets: updated.assets,
    });
  });

  app.post('/api/triage', async (req, res) => {
    try {
      const {
        reportText,
        channel = 'whatsapp',
        postcodeHint,
        audioBase64,
        audioMimeType,
      } = (req.body ?? {}) as {
        reportText?: string;
        channel?: IntakeChannel;
        postcodeHint?: string;
        audioBase64?: string;
        audioMimeType?: string;
      };

      const trimmedText = (reportText ?? '').trim();
      const trimmedPostcode = (postcodeHint ?? '').trim();

      if (!trimmedText && !trimmedPostcode && !audioBase64) {
        return res.status(400).json({
          error:
            'Provide an emergency report message, a NIPOST postcode, or a recorded voice note.',
        });
      }

      const result = await runTriagePipeline({
        reportText: trimmedText,
        channel,
        postcodeHint: trimmedPostcode || undefined,
        audioBase64,
        audioMimeType,
      });

      recordIncident(result);
      return res.json(result);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Unexpected triage server error';
      console.error('[HELPME AI Triage Error]:', message);
      return res.status(500).json({
        error: `Triage pipeline error: ${message}`,
      });
    }
  });

  app.post('/api/resolve-postcode', async (req, res) => {
    try {
      const {
        reportText = '',
        latitude,
        longitude,
        channelLabel = 'Live Intake',
      } = (req.body ?? {}) as {
        reportText?: string;
        latitude?: number;
        longitude?: number;
        channelLabel?: string;
      };

      const hasCoords =
        typeof latitude === 'number' &&
        Number.isFinite(latitude) &&
        typeof longitude === 'number' &&
        Number.isFinite(longitude);

      if (!reportText.trim() && !hasCoords) {
        return res.status(400).json({
          error: 'Provide an emergency report or live GPS coordinates.',
        });
      }

      const resolved = await resolveLivePostcode({
        reportText,
        latitude,
        longitude,
        channelLabel,
      });

      return res.json(resolved);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Unable to resolve live postcode';
      console.error('[HELPME AI Resolve Postcode Error]:', message);
      return res.status(500).json({ error: message });
    }
  });

  app.get('/api/pilot-inquiries', (_req, res) => {
    res.json({ inquiries: listPilotInquiries() });
  });

  app.post('/api/pilot-inquiries', (req, res) => {
    const { orgName, contactEmail, stakeholderRole, corridorPriority } =
      (req.body ?? {}) as {
        orgName?: string;
        contactEmail?: string;
        stakeholderRole?: string;
        corridorPriority?: string;
      };

    const trimmedOrg = (orgName ?? '').trim();
    const trimmedEmail = (contactEmail ?? '').trim();
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (trimmedOrg.length < 2) {
      return res.status(400).json({
        error: 'Enter your agency, hospital, or organization name.',
      });
    }
    if (!emailRegex.test(trimmedEmail)) {
      return res.status(400).json({
        error: 'Enter a valid official contact email address.',
      });
    }

    const inquiry = recordPilotInquiry({
      orgName: trimmedOrg,
      contactEmail: trimmedEmail,
      stakeholderRole: stakeholderRole || 'Hospital / Emergency Medical Unit',
      corridorPriority,
    });

    return res.status(201).json({ ok: true, inquiry });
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
    app.use((_req, res) => {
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
