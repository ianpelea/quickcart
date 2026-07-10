// Orders repository — the only place that touches the orders and order_items
// tables.

import { supabaseAdmin } from '../config/supabase';
import { AppError } from '../errors/AppError';
import { Order, OrderItem, PricedOrderItem } from '../types';

export const ordersRepo = {
  // Inserts an order and its items. order_items are written after the order so
  // the FK is satisfied; on failure the order row is removed to avoid orphans.
  async createOrder(userId: string, total: number, items: PricedOrderItem[]): Promise<Order> {
    const { data: order, error: orderError } = await supabaseAdmin
      .from('orders')
      .insert({ user_id: userId, total, status: 'confirmed' })
      .select('*')
      .single();

    if (orderError || !order) {
      throw new AppError(orderError?.message ?? 'Failed to create order', 500, 'DB_ERROR');
    }

    const rows = items.map((i) => ({
      order_id: order.id,
      product_id: i.product_id,
      quantity: i.quantity,
      unit_price: i.unit_price,
    }));

    const { data: insertedItems, error: itemsError } = await supabaseAdmin
      .from('order_items')
      .insert(rows)
      .select('*');

    if (itemsError) {
      // Best-effort cleanup so we don't leave an order with no items.
      await supabaseAdmin.from('orders').delete().eq('id', order.id);
      throw new AppError(itemsError.message, 500, 'DB_ERROR');
    }

    return { ...(order as Order), items: (insertedItems ?? []) as OrderItem[] };
  },

  // Returns a user's orders (newest first) with their items nested.
  async findByUser(userId: string): Promise<Order[]> {
    const { data, error } = await supabaseAdmin
      .from('orders')
      .select('*, items:order_items(*)')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });

    if (error) throw new AppError(error.message, 500, 'DB_ERROR');
    return (data ?? []) as Order[];
  },
};
