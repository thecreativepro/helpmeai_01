import { resolveLivePostcode } from '../src/server/triageEngine.ts';

interface ReqLike {
  method?: string;
  body?: {
    reportText?: string;
    latitude?: number;
    longitude?: number;
    channelLabel?: string;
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
      reportText = '',
      latitude,
      longitude,
      channelLabel = 'Live Intake',
    } = req.body ?? {};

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

    return res.status(200).json(resolved);
  } catch (err) {
    const message =
      err instanceof Error ? err.message : 'Unable to resolve live postcode';
    return res.status(500).json({ error: message });
  }
}
