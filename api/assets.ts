import { listAssets, resetAssets } from '../src/server/store.ts';

interface ReqLike {
  method?: string;
}

interface ResLike {
  status: (code: number) => ResLike;
  json: (body: unknown) => void;
}

export default function handler(req: ReqLike, res: ResLike) {
  if (req.method === 'GET') {
    return res.status(200).json({ assets: listAssets() });
  }
  if (req.method === 'POST') {
    return res.status(200).json({ assets: resetAssets() });
  }
  return res.status(405).json({ error: 'Method not allowed' });
}
