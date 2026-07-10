// Reusable loading / empty / error UI blocks used across pages.

export function Spinner({ label = 'Loading…' }: { label?: string }) {
  return (
    <div className="text-center py-5" role="status">
      <div className="spinner-border text-primary" />
      <p className="mt-3 text-muted">{label}</p>
    </div>
  );
}

export function EmptyState({
  title,
  message,
  action,
}: {
  title: string;
  message?: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="text-center py-5">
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
    <div className="alert alert-danger text-center my-4" role="alert">
      <p className="mb-2">{message}</p>
      {onRetry && (
        <button className="btn btn-sm btn-outline-danger" onClick={onRetry}>
          Try again
        </button>
      )}
    </div>
  );
}
