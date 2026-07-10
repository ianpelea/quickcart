// Unit test for the pure cart-total helper.

import { calculateCartTotal } from '@/context/CartContext';
import { CartItem, Product } from '@/lib/types';

function makeItem(price: number, quantity: number): CartItem {
  const product: Product = {
    id: `p-${price}`,
    name: 'Item',
    description: '',
    price,
    image_url: null,
    stock: 100,
    created_at: '2026-01-01T00:00:00.000Z',
  };
  return { product, quantity };
}

describe('calculateCartTotal', () => {
  it('sums price * quantity across items', () => {
    const total = calculateCartTotal([makeItem(10, 2), makeItem(5.5, 1)]);
    expect(total).toBe(25.5);
  });

  it('returns 0 for an empty cart', () => {
    expect(calculateCartTotal([])).toBe(0);
  });

  it('rounds to two decimals without float drift', () => {
    expect(calculateCartTotal([makeItem(0.1, 3)])).toBe(0.3);
  });
});
