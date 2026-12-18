import {
  getActiveModelName,
  hasConfiguredGeminiKey,
} from '../src/server/triageEngine.ts';

interface ReqLike {
  method?: string;
}

interface ResLike {
  status: (code: number) => ResLike;
  json: (body: unknown) => void;
}

export default function handler(req: ReqLike, res: ResLike) {
  if (req.method && req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }
  return res.status(200).json({
    ok: true,
    service: 'HELPME AI',
    hasApiKey: hasConfiguredGeminiKey(),
    model: getActiveModelName(),
    mode: hasConfiguredGeminiKey() ? 'gemini-live' : 'kwara-spatial-engine',
  });
}
