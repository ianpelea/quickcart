'use client';

// Cart & checkout (workflow 1). View items, change quantity, remove, see the
// total, and place an order via POST /orders (requires login).

import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { createOrder, formatPrice } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';
import { useCart } from '@/context/CartContext';
import { useToast } from '@/context/ToastContext';
import { EmptyState } from '@/components/states';
import { CloseIcon, LockIcon } from '@/components/icons';

export default function CartPage() {
  const { items, total, updateQuantity, removeItem, clear } = useCart();
  const { session } = useAuth();
  const { showToast } = useToast();
  const router = useRouter();
  const [placing, setPlacing] = useState(false);

  async function handleCheckout() {
    if (!session) {
      showToast('Please log in to check out', 'info');
      router.push('/login?redirect=/cart');
      return;
    }

    setPlacing(true);
    try {
      const payload = items.map((i) => ({ product_id: i.product.id, quantity: i.quantity }));
      await createOrder(payload, session.access_token);
      clear();
      showToast('Order placed successfully!', 'success');
      router.push('/orders');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Checkout failed', 'danger');
    } finally {
      setPlacing(false);
    }
  }

  if (items.length === 0) {
    return (
      <EmptyState
        title="Your cart is empty"
        message="Browse the catalogue and add something you like."
        action={
          <Link href="/products" className="btn btn-primary">
            Shop products
          </Link>
        }
      />
    );
  }

  return (
    <section>
      <h1 className="h3 mb-4">
        Your cart <span className="text-muted fs-6 fw-normal">({items.length} items)</span>
      </h1>
      <div className="row g-4">
        <div className="col-12 col-lg-8">
          <ul className="list-group shadow-sm">
            {items.map((item) => (
              <li key={item.product.id} className="list-group-item py-3">
                <div className="d-flex align-items-center gap-3 flex-wrap">
                  <Image
                    src={item.product.image_url ?? 'https://via.placeholder.com/80'}
                    alt={item.product.name}
                    width={64}
                    height={64}
                    className="rounded flex-shrink-0"
                    style={{ objectFit: 'cover' }}
                  />
                  <div className="flex-grow-1" style={{ minWidth: 140 }}>
                    <Link href={`/products/${item.product.id}`} className="fw-semibold text-dark">
                      {item.product.name}
                    </Link>
                    <div className="text-muted small">{formatPrice(item.product.price)} each</div>
                  </div>
                  <div className="d-flex align-items-center gap-2 gap-sm-3 ms-auto">
                    <div className="input-group input-group-sm" style={{ width: 110 }}>
                      <button
                        className="btn btn-outline-secondary"
                        onClick={() => updateQuantity(item.product.id, item.quantity - 1)}
                        aria-label={`Decrease quantity of ${item.product.name}`}
                      >
                        −
                      </button>
                      <input
                        type="number"
                        className="form-control text-center"
                        value={item.quantity}
                        min={1}
                        max={item.product.stock}
                        onChange={(e) => updateQuantity(item.product.id, Number(e.target.value) || 1)}
                        aria-label={`Quantity of ${item.product.name}`}
                      />
                      <button
                        className="btn btn-outline-secondary"
                        onClick={() => updateQuantity(item.product.id, item.quantity + 1)}
                        aria-label={`Increase quantity of ${item.product.name}`}
                      >
                        +
                      </button>
                    </div>
                    <div className="text-end fw-semibold" style={{ minWidth: 70 }}>
                      {formatPrice(item.product.price * item.quantity)}
                    </div>
                    <button
                      className="btn btn-sm btn-outline-danger d-inline-flex align-items-center"
                      onClick={() => {
                        removeItem(item.product.id);
                        showToast(`Removed "${item.product.name}"`, 'info');
                      }}
                      aria-label={`Remove ${item.product.name}`}
                    >
                      <CloseIcon size={13} />
                    </button>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </div>

        <div className="col-12 col-lg-4">
          <div className="card qc-summary">
            <div className="card-body p-4">
              <h2 className="h5 mb-3">Order summary</h2>
              <div className="d-flex justify-content-between text-muted mb-2">
                <span>Subtotal</span>
                <span>{formatPrice(total)}</span>
              </div>
              <div className="d-flex justify-content-between text-muted mb-3">
                <span>Shipping</span>
                <span className="text-success">Free</span>
              </div>
              <hr className="my-3" />
              <div className="d-flex justify-content-between align-items-center mb-3">
                <span className="fw-semibold">Total</span>
                <strong className="fs-5" data-testid="cart-total">
                  {formatPrice(total)}
                </strong>
              </div>
              <button
                className="btn btn-primary w-100 py-2"
                onClick={handleCheckout}
                disabled={placing}
              >
                {placing ? 'Placing order…' : 'Checkout'}
              </button>
              {!session && (
                <p className="form-text text-center mt-2 mb-0">You&apos;ll be asked to log in.</p>
              )}
              <p className="text-center text-muted small mt-3 mb-0 d-flex align-items-center justify-content-center gap-1">
                <LockIcon size={13} /> Secure checkout
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
