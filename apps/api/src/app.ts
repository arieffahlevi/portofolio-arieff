import express from 'express';
import cookieParser from 'cookie-parser';
import helmet from 'helmet';
import cors from 'cors';
import rateLimit from 'express-rate-limit';
import pinoHttp from 'pino-http';
import { errorHandler } from './middlewares/errorHandler';

import authRoutes from './routes/auth';
import portfolioRoutes from './routes/portfolio';
import mediaRoutes from './routes/media';
import profileRoutes from './routes/profile';
import categoryRoutes from './routes/categories';
import contactRoutes from './routes/contact';

function corsOrigin(): string | string[] {
  const raw = (process.env.CORS_ORIGIN || '').trim();
  if (!raw || raw === '*') return '*';
  const list = raw.split(',').map((item) => item.trim()).filter(Boolean);
  if (list.length === 0) return '*';
  return list.length === 1 ? list[0] : list;
}

export function createApp() {
  const app = express();
  app.use(helmet());
  app.use(cors({ origin: corsOrigin(), credentials: true }));
  app.use(express.json({ limit: '1mb' }));
  app.use(cookieParser());
  app.use(pinoHttp());

  const authLimiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 20 });
  app.use('/api/v1/auth', authLimiter);

  app.get('/api/v1/health', (_req, res) => res.json({ status: 'ok' }));

  app.use('/api/v1/auth', authRoutes);
  app.use('/api/v1/portfolio', portfolioRoutes);
  app.use('/api/v1/media', mediaRoutes);
  app.use('/api/v1/profile', profileRoutes);
  app.use('/api/v1/categories', categoryRoutes);
  app.use('/api/v1/contact', contactRoutes);

  app.use(errorHandler);
  return app;
}