// Order routes. All require authentication. POST body is zod-validated.

import { Router } from 'express';
import { z } from 'zod';
import { ordersController } from '../controllers/orders.controller';
import { requireAuth } from '../middleware/auth';
import { validate } from '../middleware/validate';

const createOrderSchema = z.object({
  items: z
    .array(
      z.object({
        product_id: z.string().uuid('product_id must be a valid UUID'),
        quantity: z.number().int().positive('quantity must be a positive integer'),
      }),
    )
    .min(1, 'An order must contain at least one item'),
});

export const ordersRouter = Router();

ordersRouter.use(requireAuth);
ordersRouter.post('/', validate(createOrderSchema, 'body'), ordersController.create);
ordersRouter.get('/', ordersController.list);
