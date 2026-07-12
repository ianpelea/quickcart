'use client';

// Wraps the app in all client-side context providers. Imported by the root
// layout (a server component) so the providers themselves stay client-only.

import { AuthProvider } from '@/context/AuthContext';
import { CartProvider } from '@/context/CartContext';
import { ToastProvider } from '@/context/ToastContext';
import { PageViewTracker } from '@/components/PageViewTracker';

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <AuthProvider>
      <CartProvider>
        <ToastProvider>
          <PageViewTracker />
          {children}
        </ToastProvider>
      </CartProvider>
    </AuthProvider>
  );
}
