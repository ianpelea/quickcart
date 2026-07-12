// Root router — mounts feature routers.

import { Router } from 'express';
import { analyticsRouter } from './analytics.routes';
import { authRouter } from './auth.routes';
import { ordersRouter } from './orders.routes';
import { productsRouter } from './products.routes';

export const apiRouter = Router();

apiRouter.get('/health', (_req, res) => {
  res.json({ status: 'ok', service: 'quickcart-backend', time: new Date().toISOString() });
});

apiRouter.use('/auth', authRouter);
apiRouter.use('/products', productsRouter);
apiRouter.use('/orders', ordersRouter);
apiRouter.use('/events', analyticsRouter);
