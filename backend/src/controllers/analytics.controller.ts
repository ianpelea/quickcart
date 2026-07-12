// Analytics controller — records page views and returns aggregate stats.

import { NextFunction, Request, Response } from 'express';
import { analyticsService } from '../services/analytics.service';

export const analyticsController = {
  async track(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { path } = req.body as { path: string };
      await analyticsService.trackView(path);
      res.status(202).json({ data: { ok: true } });
    } catch (err) {
      next(err);
    }
  },

  async stats(_req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      res.json({ data: await analyticsService.getStats() });
    } catch (err) {
      next(err);
    }
  },
};
