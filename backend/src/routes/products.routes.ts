// Product routes. Public (no auth). Validates the :id param as a UUID.

import { Router } from 'express';
import { z } from 'zod';
import { productsController } from '../controllers/products.controller';
import { validate } from '../middleware/validate';

const idParamSchema = z.object({
  id: z.string().uuid('Product id must be a valid UUID'),
});

export const productsRouter = Router();

productsRouter.get('/', productsController.list);
productsRouter.get('/:id', validate(idParamSchema, 'params'), productsController.getById);
