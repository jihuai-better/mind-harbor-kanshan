import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  handleCounselorChatRequest,
  handleZhihuBeaconsRequest,
} from './counselorCore.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const distDir = path.resolve(__dirname, '../dist');

const app = express();
app.use(express.json({ limit: '1mb' }));

app.get('/api/health', (_req, res) => {
  res.json({
    status: 'ok',
    service: 'mind-harbor-kanshan',
    zhihuCliConfigured: process.env.ENABLE_ZHIHU_CLI === 'true',
    llmConfigured: Boolean(
      process.env.LLM_API_KEY ||
        process.env.MODELSCOPE_API_KEY ||
        process.env.OPENAI_API_KEY
    ),
  });
});

app.get('/api/zhihu-beacons', async (req, res) => {
  try {
    const topic = typeof req.query.topic === 'string' ? req.query.topic : '';
    const payload = await handleZhihuBeaconsRequest(topic);
    res.json(payload);
  } catch (err) {
    res.status(500).json({ error: err instanceof Error ? err.message : 'Failed to load beacons' });
  }
});

app.post('/api/counselor-chat', async (req, res) => {
  try {
    const payload = await handleCounselorChatRequest(req.body || {});
    res.json(payload);
  } catch (err) {
    res.status(500).json({ error: err instanceof Error ? err.message : 'Counselor error' });
  }
});

app.use(express.static(distDir, { dotfiles: 'allow' }));
app.get('/{*splat}', (_req, res) => {
  res.sendFile('index.html', { root: distDir, dotfiles: 'allow' });
});

const port = Number(process.env.PORT || 7860);
app.listen(port, '0.0.0.0', () => {
  console.log(`[MindHarbor Kanshan] Production server running on http://0.0.0.0:${port}`);
});
