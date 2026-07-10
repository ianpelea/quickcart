'use client';

// Top navigation with cart badge and auth-aware actions.

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { useCart } from '@/context/CartContext';
import { useToast } from '@/context/ToastContext';

export function Navbar() {
  const { user, signOut, loading } = useAuth();
  const { itemCount } = useCart();
  const { showToast } = useToast();
  const router = useRouter();

  async function handleSignOut() {
    await signOut();
    showToast('Signed out', 'info');
    router.push('/products');
  }

  return (
    <nav className="navbar navbar-expand-lg navbar-dark bg-dark">
      <div className="container">
        <Link className="navbar-brand fw-bold" href="/products">
          🛒 QuickCart
        </Link>
        <button
          className="navbar-toggler"
          type="button"
          data-bs-toggle="collapse"
          data-bs-target="#navContent"
          aria-controls="navContent"
          aria-expanded="false"
          aria-label="Toggle navigation"
        >
          <span className="navbar-toggler-icon" />
        </button>
        <div className="collapse navbar-collapse" id="navContent">
          <ul className="navbar-nav me-auto">
            <li className="nav-item">
              <Link className="nav-link" href="/products">
                Products
              </Link>
            </li>
            {user && (
              <li className="nav-item">
                <Link className="nav-link" href="/orders">
                  My Orders
                </Link>
              </li>
            )}
          </ul>
          <ul className="navbar-nav align-items-lg-center">
            <li className="nav-item">
              <Link className="nav-link position-relative" href="/cart">
                Cart
                {itemCount > 0 && (
                  <span className="badge rounded-pill text-bg-primary ms-1">{itemCount}</span>
                )}
              </Link>
            </li>
            {!loading && !user && (
              <li className="nav-item">
                <Link className="btn btn-outline-light btn-sm ms-lg-2" href="/login">
                  Login
                </Link>
              </li>
            )}
            {!loading && user && (
              <li className="nav-item dropdown">
                <span className="nav-link small text-truncate d-inline-block" style={{ maxWidth: 180 }}>
                  {user.email}
                </span>
                <button className="btn btn-outline-light btn-sm ms-lg-2" onClick={handleSignOut}>
                  Sign out
                </button>
              </li>
            )}
          </ul>
        </div>
      </div>
    </nav>
  );
}
