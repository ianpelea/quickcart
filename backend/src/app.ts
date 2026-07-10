// Express app factory. Kept separate from index.ts so tests can import the app
// without starting a listener.

import cors from 'cors';
import express, { Application } from 'express';
import { env } from './config/env';
import { errorHandler, notFoundHandler } from './middleware/errorHandler';
import { apiRouter } from './routes';

export function createApp(): Application {
  const app = express();

  app.use(cors({ origin: env.corsOrigins, credentials: true }));
  app.use(express.json());

  app.use('/', apiRouter);

  // 404 for unmatched routes, then the centralized error handler (must be last).
  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
