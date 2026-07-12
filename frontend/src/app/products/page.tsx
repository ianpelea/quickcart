// Product listing — server-side rendered for SEO. Fetches products from the
// backend on each request and renders a responsive Bootstrap grid.

import type { Metadata } from 'next';
import { getProducts } from '@/lib/api';
import { ProductCard } from '@/components/ProductCard';
import { EmptyState, ErrorState } from '@/components/states';
import { StarIcon } from '@/components/icons';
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
      <header className="qc-hero mb-4 mb-lg-5">
        <span className="qc-pill">
          <StarIcon size={13} /> Fresh drop
        </span>
        <h1 className="display-6 mb-2">Everyday gear, ready to ship.</h1>
        <p className="mb-0">
          Hand-picked essentials — headphones, keyboards, bottles and more. Add to cart and
          check out in seconds.
        </p>
      </header>

      {!failed && products.length > 0 && (
        <div className="d-flex justify-content-between align-items-baseline mb-3">
          <h2 className="h4 mb-0">All products</h2>
          <span className="text-muted small">{products.length} items</span>
        </div>
      )}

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
