// Thin wrapper around the backend API. Product reads are called from server
// components (SSR); order calls are made from the browser with the user's JWT.

import { Order, Product } from './types';

const BASE_URL = process.env.NEXT_PUBLIC_BACKEND_URL ?? 'http://localhost:4000';

export class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

async function parse<T>(res: Response): Promise<T> {
  const json = await res.json().catch(() => ({}));
  if (!res.ok) {
    const message = json?.error?.message ?? `Request failed with status ${res.status}`;
    throw new ApiError(message, res.status);
  }
  return json.data as T;
}

// ---- Products (public, called during SSR) ----

export async function getProducts(): Promise<Product[]> {
  const res = await fetch(`${BASE_URL}/products`, { cache: 'no-store' });
  return parse<Product[]>(res);
}

export async function getProduct(id: string): Promise<Product> {
  const res = await fetch(`${BASE_URL}/products/${id}`, { cache: 'no-store' });
  return parse<Product>(res);
}

// ---- Orders (authenticated, called from the browser) ----

export interface CreateOrderItem {
  product_id: string;
  quantity: number;
}

export async function createOrder(items: CreateOrderItem[], token: string): Promise<Order> {
  const res = await fetch(`${BASE_URL}/orders`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ items }),
  });
  return parse<Order>(res);
}

export async function getOrders(token: string): Promise<Order[]> {
  const res = await fetch(`${BASE_URL}/orders`, {
    headers: { Authorization: `Bearer ${token}` },
    cache: 'no-store',
  });
  return parse<Order[]>(res);
}

// Formats a number as USD for display.
export function formatPrice(value: number): string {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(value);
}
