// Analytics routes — public page-view tracking + aggregate stats.

import { Router } from 'express';
import { z } from 'zod';
import { analyticsController } from '../controllers/analytics.controller';
import { validate } from '../middleware/validate';

const pageviewSchema = z.object({
  path: z.string().min(1, 'path is required'),
});

export const analyticsRouter = Router();

analyticsRouter.post('/pageview', validate(pageviewSchema, 'body'), analyticsController.track);
analyticsRouter.get('/stats', analyticsController.stats);
