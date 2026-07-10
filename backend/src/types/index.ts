// Shared domain types for the QuickCart backend.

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

// Input shape for creating an order (before validation/pricing).
export interface CreateOrderItemInput {
  product_id: string;
  quantity: number;
}

export interface CreateOrderInput {
  items: CreateOrderItemInput[];
}

// A priced line item computed by the service before persistence.
export interface PricedOrderItem {
  product_id: string;
  quantity: number;
  unit_price: number;
}

// The authenticated user attached to a request by the auth middleware.
export interface AuthUser {
  id: string;
  email?: string;
}
