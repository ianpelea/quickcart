// Root router — mounts feature routers.

import { Router } from 'express';
import { ordersRouter } from './orders.routes';
import { productsRouter } from './products.routes';

export const apiRouter = Router();

apiRouter.get('/health', (_req, res) => {
  res.json({ status: 'ok', service: 'quickcart-backend', time: new Date().toISOString() });
});

apiRouter.use('/products', productsRouter);
apiRouter.use('/orders', ordersRouter);
