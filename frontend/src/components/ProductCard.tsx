'use client';

// A single product tile in the listing grid. Renders on the server (as part of
// the SSR page) but is a client component so the add-to-cart button works.

import Link from 'next/link';
import { formatPrice } from '@/lib/api';
import { Product } from '@/lib/types';
import { useCart } from '@/context/CartContext';
import { useToast } from '@/context/ToastContext';

export function ProductCard({ product }: { product: Product }) {
  const { addItem } = useCart();
  const { showToast } = useToast();
  const outOfStock = product.stock <= 0;

  function handleAdd() {
    addItem(product, 1);
    showToast(`Added "${product.name}" to cart`, 'success');
  }

  return (
    <div className="card h-100 shadow-sm">
      <Link href={`/products/${product.id}`} aria-label={product.name}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={product.image_url ?? 'https://via.placeholder.com/400x300?text=No+image'}
          alt={product.name}
          className="card-img-top product-card-img"
          loading="lazy"
        />
      </Link>
      <div className="card-body d-flex flex-column">
        <h2 className="h6 card-title">
          <Link href={`/products/${product.id}`} className="text-decoration-none text-dark">
            {product.name}
          </Link>
        </h2>
        <p className="card-text text-muted small flex-grow-1">
          {product.description.length > 80
            ? `${product.description.slice(0, 80)}…`
            : product.description}
        </p>
        <div className="d-flex justify-content-between align-items-center mt-2">
          <span className="fw-bold">{formatPrice(product.price)}</span>
          <button
            className="btn btn-sm btn-primary"
            onClick={handleAdd}
            disabled={outOfStock}
            data-testid="add-to-cart"
          >
            {outOfStock ? 'Out of stock' : 'Add to cart'}
          </button>
        </div>
      </div>
    </div>
  );
}
