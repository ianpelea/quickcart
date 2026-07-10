// Unit tests for the pure order-pricing logic. No DB or network — these exercise
// the money math and stock rules directly.

import { ConflictError, NotFoundError } from '../errors/AppError';
import {
  calculateOrderTotal,
  mergeDuplicateItems,
  priceOrderItems,
  round2,
} from '../services/orders.service';
import { Product } from '../types';

function makeProduct(overrides: Partial<Product> = {}): Product {
  return {
    id: '11111111-1111-1111-1111-111111111111',
    name: 'Test Product',
    description: '',
    price: 10,
    image_url: null,
    stock: 100,
    created_at: '2026-01-01T00:00:00.000Z',
    ...overrides,
  };
}

describe('calculateOrderTotal', () => {
  it('sums unit_price * quantity across items', () => {
    const total = calculateOrderTotal([
      { product_id: 'a', quantity: 2, unit_price: 10 },
      { product_id: 'b', quantity: 1, unit_price: 5.5 },
    ]);
    expect(total).toBe(25.5);
  });

  it('returns 0 for an empty order', () => {
    expect(calculateOrderTotal([])).toBe(0);
  });

  it('rounds to two decimal places without float drift', () => {
    const total = calculateOrderTotal([
      { product_id: 'a', quantity: 3, unit_price: 0.1 },
    ]);
    expect(total).toBe(0.3); // 0.1 * 3 = 0.30000000000000004 without rounding
  });
});

describe('round2', () => {
  it('rounds half up to cents', () => {
    expect(round2(1.005)).toBe(1.01);
    expect(round2(2.344)).toBe(2.34);
  });
});

describe('priceOrderItems', () => {
  const productA = makeProduct({ id: 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', price: 12.5, stock: 5 });

  it('attaches the authoritative unit price from the product (ignores client price)', () => {
    const priced = priceOrderItems([{ product_id: productA.id, quantity: 2 }], [productA]);
    expect(priced).toEqual([{ product_id: productA.id, quantity: 2, unit_price: 12.5 }]);
  });

  it('throws NotFoundError when a product is missing', () => {
    expect(() => priceOrderItems([{ product_id: 'missing', quantity: 1 }], [productA])).toThrow(
      NotFoundError,
    );
  });

  it('throws ConflictError when quantity exceeds available stock', () => {
    expect(() =>
      priceOrderItems([{ product_id: productA.id, quantity: 6 }], [productA]),
    ).toThrow(ConflictError);
  });

  it('allows quantity exactly equal to stock', () => {
    const priced = priceOrderItems([{ product_id: productA.id, quantity: 5 }], [productA]);
    expect(priced[0].quantity).toBe(5);
  });
});

describe('mergeDuplicateItems', () => {
  it('combines quantities for the same product', () => {
    const merged = mergeDuplicateItems([
      { product_id: 'a', quantity: 2 },
      { product_id: 'b', quantity: 1 },
      { product_id: 'a', quantity: 3 },
    ]);
    expect(merged).toEqual([
      { product_id: 'a', quantity: 5 },
      { product_id: 'b', quantity: 1 },
    ]);
  });
});
