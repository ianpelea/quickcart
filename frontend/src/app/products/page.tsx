// Product listing — server-side rendered for SEO. Fetches products from the
// backend on each request and renders a responsive Bootstrap grid.

import type { Metadata } from 'next';
import { getProducts } from '@/lib/api';
import { ProductCard } from '@/components/ProductCard';
import { EmptyState, ErrorState } from '@/components/states';
import { Product } from '@/lib/types';

export const metadata: Metadata = {
  title: 'All products',
  description: 'Browse the full QuickCart catalogue — headphones, keyboards, bottles and more.',
  alternates: { canonical: '/products' },
};

// Render on every request so stock/prices stay fresh.
export const dynamic = 'force-dynamic';

export default async function ProductsPage() {
  let products: Product[] = [];
  let failed = false;

  try {
    products = await getProducts();
  } catch {
    failed = true;
  }

  return (
    <section>
      <header className="mb-4">
        <h1 className="h3">Products</h1>
        <p className="text-muted mb-0">Everyday gear, ready to ship.</p>
      </header>

      {failed ? (
        <ErrorState message="We couldn't load products. Please make sure the backend is running and try again." />
      ) : products.length === 0 ? (
        <EmptyState title="No products yet" message="Check back soon — the shelves are being stocked." />
      ) : (
        <div className="row g-4">
          {products.map((product) => (
            <div key={product.id} className="col-6 col-md-4 col-lg-3">
              <ProductCard product={product} />
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
