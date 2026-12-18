import { recordIncident } from '../src/server/store.ts';
import { runTriagePipeline } from '../src/server/triageEngine.ts';
import type { IntakeChannel } from '../src/types/triage.ts';

interface ReqLike {
  method?: string;
  body?: {
    reportText?: string;
    channel?: IntakeChannel;
    postcodeHint?: string;
    audioBase64?: string;
    audioMimeType?: string;
  };
}

interface ResLike {
  status: (code: number) => ResLike;
  json: (body: unknown) => void;
}

export default async function handler(req: ReqLike, res: ResLike) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const {
      reportText,
      channel = 'whatsapp',
      postcodeHint,
      audioBase64,
      audioMimeType,
    } = req.body ?? {};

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
    return res.status(200).json(result);
  } catch (err) {
    const message =
      err instanceof Error ? err.message : 'Unexpected triage server error';
    return res.status(500).json({ error: `Triage pipeline error: ${message}` });
  }
}
