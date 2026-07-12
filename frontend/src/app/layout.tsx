// Root layout (server component). Imports Bootstrap globally, loads the Inter
// font, mounts client providers and the navbar, and sets site-wide SEO defaults.

import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import 'bootstrap/dist/css/bootstrap.min.css';
import './globals.css';
import { BootstrapClient } from '@/components/BootstrapClient';
import { Navbar } from '@/components/Navbar';
import { Providers } from '@/components/Providers';
import { CartIcon } from '@/components/icons';

const inter = Inter({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-inter',
});

export const metadata: Metadata = {
  title: {
    default: 'QuickCart — Shop quality gear',
    template: '%s | QuickCart',
  },
  description:
    'QuickCart is a mini e-commerce store. Browse products, add to cart, and check out in seconds.',
  openGraph: {
    title: 'QuickCart',
    description: 'Browse products, add to cart, and check out in seconds.',
    type: 'website',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={inter.variable}>
      <body style={{ fontFamily: 'var(--font-inter), system-ui, sans-serif' }}>
        <Providers>
          <Navbar />
          <main className="container py-4 py-lg-5">{children}</main>
          <footer className="qc-footer py-4 mt-auto">
            <div className="container d-flex flex-column flex-sm-row justify-content-between align-items-center gap-2">
              <span className="fw-semibold text-light d-inline-flex align-items-center gap-2">
                <CartIcon size={16} /> QuickCart
              </span>
              <span className="small">
                A demo store built with Next.js, Express &amp; PostgreSQL.
              </span>
            </div>
          </footer>
        </Providers>
        {/* Enables Bootstrap's JS (navbar toggle, dropdowns) on the client. */}
        <BootstrapClient />
      </body>
    </html>
  );
}
