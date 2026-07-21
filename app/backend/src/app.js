import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import compression from 'compression';
import morgan from 'morgan';
import rateLimit from 'express-rate-limit';
import { config } from './config.js';
import { authRouter } from './routes/auth.js';
import { createTasksRouter } from './routes/tasks.js';
import { notFound, errorHandler } from './middleware/errors.js';

export function createApp(redis) {
  const app = express();
  app.set('trust proxy', 1);
  app.use(helmet());
  app.use(cors({ origin: config.corsOrigin.split(',').map(x=>x.trim()), credentials: false }));
  app.use(compression());
  app.use(express.json({ limit: '32kb' }));
  app.use(morgan(config.env === 'test' ? 'tiny' : 'combined'));
  app.use('/api', rateLimit({ windowMs: 15*60*1000, limit: 300, standardHeaders: 'draft-8', legacyHeaders: false }));
  app.get('/health', async (_req, res) => {
    try { await redis.ping(); res.json({ status: 'ok', service: 'backend' }); }
    catch { res.status(503).json({ status: 'degraded', service: 'backend' }); }
  });
  app.use('/api/auth', authRouter);
  app.use('/api/tasks', createTasksRouter(redis));
  app.use(notFound);
  app.use(errorHandler);
  return app;
}
