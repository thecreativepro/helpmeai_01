import {
  confirmIncidentDispatch,
  listIncidents,
} from '../src/server/store.ts';

interface ReqLike {
  method?: string;
  body?: {
    incidentId?: string;
    unitId?: string;
  };
}

interface ResLike {
  status: (code: number) => ResLike;
  json: (body: unknown) => void;
}

export default function handler(req: ReqLike, res: ResLike) {
  if (req.method === 'GET') {
    return res.status(200).json({ incidents: listIncidents() });
  }

  if (req.method === 'POST') {
    const { incidentId, unitId } = req.body ?? {};
    if (!incidentId) {
      return res.status(400).json({ error: 'Missing incidentId' });
    }
    const updated = confirmIncidentDispatch(incidentId, unitId);
    return res.status(200).json({
      ok: true,
      incident: updated.incident,
      assets: updated.assets,
    });
  }

  return res.status(405).json({ error: 'Method not allowed' });
}
