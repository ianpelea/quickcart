// Reusable loading / empty / error UI blocks used across pages.

export function Spinner({ label = 'Loading…' }: { label?: string }) {
  return (
    <div className="text-center py-5" role="status">
      <div className="spinner-border text-primary" style={{ width: '2.5rem', height: '2.5rem' }} />
      <p className="mt-3 text-muted mb-0">{label}</p>
    </div>
  );
}

export function EmptyState({
  title,
  message,
  action,
  icon = '📦',
}: {
  title: string;
  message?: string;
  action?: React.ReactNode;
  icon?: string;
}) {
  return (
    <div className="text-center py-5">
      <span className="qc-state-icon" aria-hidden="true">
        {icon}
      </span>
      <h2 className="h5">{title}</h2>
      {message && <p className="text-muted">{message}</p>}
      {action && <div className="mt-3">{action}</div>}
    </div>
  );
}

export function ErrorState({
  message = 'Something went wrong.',
  onRetry,
}: {
  message?: string;
  onRetry?: () => void;
}) {
  return (
    <div className="text-center py-5">
      <span className="qc-state-icon" style={{ background: '#fee2e2', color: '#dc2626' }} aria-hidden="true">
        ⚠️
      </span>
      <h2 className="h5">Something went wrong</h2>
      <p className="text-muted">{message}</p>
      {onRetry && (
        <button className="btn btn-outline-primary mt-1" onClick={onRetry}>
          Try again
        </button>
      )}
    </div>
  );
}
