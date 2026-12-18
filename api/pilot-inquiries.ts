import {
  listPilotInquiries,
  recordPilotInquiry,
} from '../src/server/store.ts';

interface ReqLike {
  method?: string;
  body?: {
    orgName?: string;
    contactEmail?: string;
    stakeholderRole?: string;
    corridorPriority?: string;
  };
}

interface ResLike {
  status: (code: number) => ResLike;
  json: (body: unknown) => void;
}

export default function handler(req: ReqLike, res: ResLike) {
  if (req.method === 'GET') {
    return res.status(200).json({ inquiries: listPilotInquiries() });
  }

  if (req.method === 'POST') {
    const { orgName, contactEmail, stakeholderRole, corridorPriority } =
      req.body ?? {};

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
  }

  return res.status(405).json({ error: 'Method not allowed' });
}
