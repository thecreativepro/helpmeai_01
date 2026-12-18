import { ILORIN_POSTCODES } from '../src/data/ilorinData.ts';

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
  return res.status(200).json({ postcodes: ILORIN_POSTCODES });
}
