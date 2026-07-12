// Thin wrapper around the backend API. Product reads are called from server
// components (SSR); auth and order calls are made from the browser with the
// user's JWT.

import { AuthUser, Order, Product } from './types';

// In Docker, server-side (SSR) fetches reach the backend by its service name,
// while browser calls use localhost. BACKEND_INTERNAL_URL covers the former.
const BROWSER_URL = process.env.NEXT_PUBLIC_BACKEND_URL ?? 'http://localhost:4000';
const SERVER_URL = process.env.BACKEND_INTERNAL_URL ?? BROWSER_URL;
const BASE_URL = typeof window === 'undefined' ? SERVER_URL : BROWSER_URL;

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

// ---- Auth (called from the browser) ----

export interface AuthResult {
  token: string;
  user: AuthUser;
}

export async function register(email: string, password: string): Promise<AuthResult> {
  const res = await fetch(`${BROWSER_URL}/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });
  return parse<AuthResult>(res);
}

export async function login(email: string, password: string): Promise<AuthResult> {
  const res = await fetch(`${BROWSER_URL}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });
  return parse<AuthResult>(res);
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
  const res = await fetch(`${BROWSER_URL}/orders`, {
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
  const res = await fetch(`${BROWSER_URL}/orders`, {
    headers: { Authorization: `Bearer ${token}` },
    cache: 'no-store',
  });
  return parse<Order[]>(res);
}

// ---- Analytics (nice-to-have) ----

export interface AnalyticsStats {
  total: number;
  top: { path: string; views: number }[];
}

export function trackPageView(path: string): void {
  // Fire-and-forget beacon; never blocks or throws in the UI.
  try {
    fetch(`${BROWSER_URL}/events/pageview`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ path }),
      keepalive: true,
    }).catch(() => {});
  } catch {
    /* ignore */
  }
}

export async function getStats(): Promise<AnalyticsStats> {
  const res = await fetch(`${BASE_URL}/events/stats`, { cache: 'no-store' });
  return parse<AnalyticsStats>(res);
}

// Formats a number as USD for display.
export function formatPrice(value: number): string {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(value);
}
