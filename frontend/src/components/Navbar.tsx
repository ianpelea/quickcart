'use client';

// Top navigation with cart badge and auth-aware actions.

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { useCart } from '@/context/CartContext';
import { useToast } from '@/context/ToastContext';
import { BagIcon, CartIcon } from '@/components/icons';

export function Navbar() {
  const { user, signOut, loading } = useAuth();
  const { itemCount } = useCart();
  const { showToast } = useToast();
  const router = useRouter();
  const pathname = usePathname();

  async function handleSignOut() {
    await signOut();
    showToast('Signed out', 'info');
    router.push('/products');
  }

  const isActive = (href: string) => pathname === href || pathname.startsWith(`${href}/`);

  return (
    <nav className="navbar navbar-expand-lg qc-navbar sticky-top py-2">
      <div className="container">
        <Link className="navbar-brand qc-brand" href="/products">
          <span className="qc-brand-mark">
            <CartIcon size={18} />
          </span>
          QuickCart
        </Link>
        <button
          className="navbar-toggler border-0"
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
          <ul className="navbar-nav me-auto mt-2 mt-lg-0">
            <li className="nav-item">
              <Link
                className={`nav-link ${isActive('/products') ? 'active' : ''}`}
                href="/products"
              >
                Products
              </Link>
            </li>
            {user && (
              <li className="nav-item">
                <Link
                  className={`nav-link ${isActive('/orders') ? 'active' : ''}`}
                  href="/orders"
                >
                  My Orders
                </Link>
              </li>
            )}
            <li className="nav-item">
              <Link className={`nav-link ${isActive('/stats') ? 'active' : ''}`} href="/stats">
                Analytics
              </Link>
            </li>
          </ul>
          <ul className="navbar-nav align-items-lg-center gap-lg-2">
            <li className="nav-item">
              <Link className="nav-link qc-cart-link" href="/cart" aria-label="Cart">
                <span className="qc-cart-icon d-inline-flex">
                  <BagIcon size={17} />
                </span>
                <span>Cart</span>
                {itemCount > 0 && <span className="qc-cart-badge">{itemCount}</span>}
              </Link>
            </li>
            {!loading && !user && (
              <li className="nav-item d-flex gap-2 mt-2 mt-lg-0">
                <Link className="btn btn-outline-primary btn-sm" href="/login">
                  Login
                </Link>
                <Link className="btn btn-primary btn-sm" href="/signup">
                  Sign up
                </Link>
              </li>
            )}
            {!loading && user && (
              <li className="nav-item d-flex align-items-center gap-2 mt-2 mt-lg-0">
                <span
                  className="qc-avatar"
                  title={user.email ?? undefined}
                  aria-hidden="true"
                >
                  {(user.email ?? '?').charAt(0)}
                </span>
                <span
                  className="small text-muted text-truncate d-none d-xl-inline"
                  style={{ maxWidth: 150 }}
                >
                  {user.email}
                </span>
                <button className="btn btn-outline-primary btn-sm" onClick={handleSignOut}>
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
