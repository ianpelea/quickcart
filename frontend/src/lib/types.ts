// Shared frontend types, mirroring the backend's API response shapes.

export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  image_url: string | null;
  stock: number;
  created_at: string;
}

export interface OrderItem {
  id: string;
  order_id: string;
  product_id: string;
  quantity: number;
  unit_price: number;
}

export interface Order {
  id: string;
  user_id: string;
  total: number;
  status: string;
  created_at: string;
  items?: OrderItem[];
}

// A line item in the client-side cart.
export interface CartItem {
  product: Product;
  quantity: number;
}

// The authenticated user returned by the backend auth endpoints.
export interface AuthUser {
  id: string;
  email?: string;
}
