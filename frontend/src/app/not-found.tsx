import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="text-center py-5">
      <span className="qc-state-icon" aria-hidden="true">
        🔍
      </span>
      <h1 className="display-6 fw-bold">Page not found</h1>
      <p className="text-muted">
        The page or product you&apos;re looking for doesn&apos;t exist.
      </p>
      <Link href="/products" className="btn btn-primary mt-2">
        Back to products
      </Link>
    </div>
  );
}
