import path from 'node:path';
import express from 'express';
import { env } from './backend/config/env.ts';
import { logger } from './backend/utils/logger.ts';

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '2mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({
      status: 'ok',
      mode: 'demo',
      timestamp: new Date().toISOString(),
    });
  });

  if (!env.IS_PROD) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.resolve(distDir, 'index.html'));
    });
  }

  app.listen(env.PORT, '0.0.0.0', () => {
    logger.info(`Grandeur HMS Demo server running on http://0.0.0.0:${env.PORT}`);
  });
}

startServer().catch((err) => {
  logger.error('Failed to start Grandeur HMS server', err);
  process.exit(1);
});
