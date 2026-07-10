'use client';

// Order history (workflow 2). Lists the logged-in user's past orders. Redirects
// to login if there's no session.

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useState } from 'react';
import { formatPrice, getOrders } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';
import { EmptyState, ErrorState, Spinner } from '@/components/states';
import { Order } from '@/lib/types';

export default function OrdersPage() {
  const { session, loading: authLoading } = useAuth();
  const router = useRouter();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  const load = useCallback(async (token: string) => {
    setLoading(true);
    setError(false);
    try {
      setOrders(await getOrders(token));
    } catch {
      setError(true);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (authLoading) return;
    if (!session) {
      router.replace('/login?redirect=/orders');
      return;
    }
    void load(session.access_token);
  }, [authLoading, session, router, load]);

  if (authLoading || (loading && !error)) {
    return <Spinner label="Loading your orders…" />;
  }

  if (error) {
    return (
      <ErrorState
        message="We couldn't load your orders."
        onRetry={session ? () => load(session.access_token) : undefined}
      />
    );
  }

  if (orders.length === 0) {
    return (
      <EmptyState
        title="No orders yet"
        message="When you check out, your orders will show up here."
        action={
          <Link href="/products" className="btn btn-primary">
            Start shopping
          </Link>
        }
      />
    );
  }

  return (
    <section>
      <h1 className="h3 mb-4">Your orders</h1>
      <div className="vstack gap-3">
        {orders.map((order) => (
          <div key={order.id} className="card shadow-sm">
            <div className="card-header d-flex justify-content-between align-items-center flex-wrap">
              <div>
                <span className="fw-semibold">Order #{order.id.slice(0, 8)}</span>
                <span className="text-muted small ms-2">
                  {new Date(order.created_at).toLocaleString()}
                </span>
              </div>
              <div className="d-flex align-items-center gap-2">
                <span className="badge text-bg-success text-capitalize">{order.status}</span>
                <strong>{formatPrice(order.total)}</strong>
              </div>
            </div>
            <ul className="list-group list-group-flush">
              {(order.items ?? []).map((item) => (
                <li
                  key={item.id}
                  className="list-group-item d-flex justify-content-between small"
                >
                  <span>
                    {item.quantity} × {formatPrice(item.unit_price)}
                  </span>
                  <span>{formatPrice(item.unit_price * item.quantity)}</span>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}
