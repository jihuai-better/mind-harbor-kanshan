import type { IncomingMessage, ServerResponse } from 'node:http';
import { handleZhihuBeaconsRequest } from '../server/counselorCore';

export default async function handler(req: IncomingMessage, res: ServerResponse) {
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  try {
    const urlObj = new URL(req.url || '/', 'http://localhost');
    const topic = urlObj.searchParams.get('topic') || '';
    const payload = await handleZhihuBeaconsRequest(topic);
    res.statusCode = 200;
    res.end(JSON.stringify(payload));
  } catch (err) {
    res.statusCode = 500;
    res.end(JSON.stringify({ error: err instanceof Error ? err.message : 'Server Error' }));
  }
}
