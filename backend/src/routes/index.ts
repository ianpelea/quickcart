// Root router — mounts feature routers. Orders routes are added in PR 4.

import { Router } from 'express';
import { productsRouter } from './products.routes';

export const apiRouter = Router();

apiRouter.get('/health', (_req, res) => {
  res.json({ status: 'ok', service: 'quickcart-backend', time: new Date().toISOString() });
});

apiRouter.use('/products', productsRouter);
