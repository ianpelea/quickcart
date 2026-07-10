'use client';

// Quantity selector + add-to-cart action for the product detail page.

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { Product } from '@/lib/types';
import { useCart } from '@/context/CartContext';
import { useToast } from '@/context/ToastContext';

export function AddToCartButton({ product }: { product: Product }) {
  const { addItem } = useCart();
  const { showToast } = useToast();
  const router = useRouter();
  const [quantity, setQuantity] = useState(1);
  const outOfStock = product.stock <= 0;

  function handleAdd() {
    addItem(product, quantity);
    showToast(`Added ${quantity} × "${product.name}" to cart`, 'success');
  }

  if (outOfStock) {
    return <button className="btn btn-secondary" disabled>Out of stock</button>;
  }

  return (
    <div className="d-flex flex-wrap gap-2 align-items-center">
      <div className="input-group" style={{ width: 140 }}>
        <button
          className="btn btn-outline-secondary"
          onClick={() => setQuantity((q) => Math.max(1, q - 1))}
          aria-label="Decrease quantity"
        >
          −
        </button>
        <input
          type="number"
          className="form-control text-center"
          value={quantity}
          min={1}
          max={product.stock}
          onChange={(e) =>
            setQuantity(Math.max(1, Math.min(product.stock, Number(e.target.value) || 1)))
          }
          aria-label="Quantity"
        />
        <button
          className="btn btn-outline-secondary"
          onClick={() => setQuantity((q) => Math.min(product.stock, q + 1))}
          aria-label="Increase quantity"
        >
          +
        </button>
      </div>
      <button className="btn btn-primary" onClick={handleAdd} data-testid="add-to-cart">
        Add to cart
      </button>
      <button className="btn btn-outline-primary" onClick={() => { handleAdd(); router.push('/cart'); }}>
        Buy now
      </button>
    </div>
  );
}
