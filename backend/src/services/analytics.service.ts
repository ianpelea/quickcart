// Analytics service — page-view tracking and simple aggregate stats.

import { ValidationError } from '../errors/AppError';
import { analyticsRepo, PathCount } from '../repositories/analytics.repo';

export interface AnalyticsStats {
  total: number;
  top: PathCount[];
}

export const analyticsService = {
  async trackView(path: string): Promise<void> {
    if (!path || typeof path !== 'string') throw new ValidationError('path is required');
    // Keep paths bounded and normalized (strip query strings, cap length).
    const clean = path.split('?')[0].slice(0, 255);
    await analyticsRepo.recordView(clean);
  },

  async getStats(): Promise<AnalyticsStats> {
    const [total, top] = await Promise.all([analyticsRepo.total(), analyticsRepo.topPaths(10)]);
    return { total, top };
  },
};
