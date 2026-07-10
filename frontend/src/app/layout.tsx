// Root layout (server component). Imports Bootstrap globally, mounts client
// providers and the navbar, and sets site-wide SEO defaults.

import type { Metadata } from 'next';
import 'bootstrap/dist/css/bootstrap.min.css';
import './globals.css';
import { BootstrapClient } from '@/components/BootstrapClient';
import { Navbar } from '@/components/Navbar';
import { Providers } from '@/components/Providers';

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
    <html lang="en">
      <body>
        <Providers>
          <Navbar />
          <main className="container py-4">{children}</main>
          <footer className="bg-dark text-light py-3 mt-auto">
            <div className="container small text-center text-muted">
              QuickCart — a demo store built with Next.js, Express &amp; Supabase.
            </div>
          </footer>
        </Providers>
        {/* Enables Bootstrap's JS (navbar toggle, dropdowns) on the client. */}
        <BootstrapClient />
      </body>
    </html>
  );
}
