import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import type { Plugin } from 'vite';
import {
  handleCounselorChatRequest,
  handleZhihuBeaconsRequest,
} from './server/counselorCore.ts';

function mindHarborDevApiPlugin(): Plugin {
  return {
    name: 'mind-harbor-dev-api',
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        if (!req.url?.startsWith('/api/')) return next();
        res.setHeader('Content-Type', 'application/json; charset=utf-8');

        try {
          if (req.url.startsWith('/api/health')) {
            res.statusCode = 200;
            res.end(
              JSON.stringify({
                status: 'ok',
                service: 'mind-harbor-kanshan',
                zhihuCliConfigured: process.env.ENABLE_ZHIHU_CLI === 'true',
                llmConfigured: Boolean(
                  process.env.LLM_API_KEY ||
                    process.env.MODELSCOPE_API_KEY ||
                    process.env.OPENAI_API_KEY
                ),
              })
            );
            return;
          }

          if (req.url.startsWith('/api/zhihu-beacons') && req.method === 'GET') {
            const urlObj = new URL(req.url, 'http://localhost');
            const topic = urlObj.searchParams.get('topic') || '';
            const payload = await handleZhihuBeaconsRequest(topic);
            res.statusCode = 200;
            res.end(JSON.stringify(payload));
            return;
          }

          if (req.url.startsWith('/api/counselor-chat') && req.method === 'POST') {
            const chunks: Buffer[] = [];
            for await (const chunk of req) {
              chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
            }
            const raw = Buffer.concat(chunks).toString('utf-8');
            const parsed = raw ? JSON.parse(raw) : {};
            const payload = await handleCounselorChatRequest(parsed);
            res.statusCode = 200;
            res.end(JSON.stringify(payload));
            return;
          }
        } catch (err) {
          res.statusCode = 500;
          res.end(
            JSON.stringify({
              error: err instanceof Error ? err.message : 'Internal API error',
            })
          );
          return;
        }

        next();
      });
    },
  };
}

export default defineConfig({
  plugins: [react(), tailwindcss(), mindHarborDevApiPlugin()],
  server: {
    port: 5173,
    host: true,
  },
  test: {
    environment: 'node',
  },
});
