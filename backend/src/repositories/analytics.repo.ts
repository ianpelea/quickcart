// Analytics repository — records and aggregates page views.

import { query } from '../config/db';

export interface PathCount {
  path: string;
  views: number;
}

export const analyticsRepo = {
  async recordView(path: string): Promise<void> {
    await query('insert into page_views (path) values ($1)', [path]);
  },

  async total(): Promise<number> {
    const { rows } = await query<{ count: string }>('select count(*)::int as count from page_views');
    return Number(rows[0]?.count ?? 0);
  },

  async topPaths(limit = 10): Promise<PathCount[]> {
    const { rows } = await query<{ path: string; views: string }>(
      `select path, count(*)::int as views
       from page_views
       group by path
       order by views desc, path asc
       limit $1`,
      [limit],
    );
    return rows.map((r) => ({ path: r.path, views: Number(r.views) }));
  },
};
