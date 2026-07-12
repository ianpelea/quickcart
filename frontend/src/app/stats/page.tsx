// Page analytics dashboard (nice-to-have). Server-rendered from the backend's
// aggregate stats endpoint.

import type { Metadata } from 'next';
import { getStats } from '@/lib/api';
import { EmptyState, ErrorState } from '@/components/states';
import { StarIcon } from '@/components/icons';
import type { AnalyticsStats } from '@/lib/api';

export const metadata: Metadata = {
  title: 'Site analytics',
  description: 'Page-view analytics for the QuickCart demo store.',
};

export const dynamic = 'force-dynamic';

export default async function StatsPage() {
  let stats: AnalyticsStats | null = null;
  let failed = false;
  try {
    stats = await getStats();
  } catch {
    failed = true;
  }

  if (failed) {
    return <ErrorState message="We couldn't load analytics. Make sure the backend is running." />;
  }
  if (!stats || stats.total === 0) {
    return (
      <EmptyState
        title="No page views yet"
        message="Browse a few pages, then come back to see them tracked here."
        icon={<StarIcon size={28} />}
      />
    );
  }

  const max = Math.max(...stats.top.map((p) => p.views), 1);

  return (
    <section>
      <header className="qc-hero mb-4 mb-lg-5">
        <span className="qc-pill">
          <StarIcon size={13} /> Analytics
        </span>
        <h1 className="display-6 mb-2">Site analytics</h1>
        <p className="mb-0">
          {stats.total.toLocaleString()} page views tracked across the store.
        </p>
      </header>

      <div className="card shadow-sm">
        <div className="card-body p-4">
          <h2 className="h5 mb-4">Most viewed pages</h2>
          <div className="vstack gap-3">
            {stats.top.map((p) => (
              <div key={p.path}>
                <div className="d-flex justify-content-between small mb-1">
                  <span className="fw-semibold text-truncate" style={{ maxWidth: '70%' }}>
                    {p.path}
                  </span>
                  <span className="text-muted">{p.views.toLocaleString()}</span>
                </div>
                <div className="progress" style={{ height: 8 }}>
                  <div
                    className="progress-bar"
                    style={{ width: `${Math.round((p.views / max) * 100)}%` }}
                    role="progressbar"
                    aria-valuenow={p.views}
                    aria-valuemin={0}
                    aria-valuemax={max}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
