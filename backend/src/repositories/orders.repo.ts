// Orders repository — the only place that touches the orders and order_items
// tables. Order creation runs in a transaction so an order and its items are
// written atomically.

import { pool } from '../config/db';
import { AppError } from '../errors/AppError';
import { Order, OrderItem, PricedOrderItem } from '../types';

function mapOrder(row: Record<string, unknown>): Order {
  return {
    id: row.id as string,
    user_id: row.user_id as string,
    total: Number(row.total),
    status: row.status as string,
    created_at:
      row.created_at instanceof Date
        ? (row.created_at as Date).toISOString()
        : (row.created_at as string),
  };
}

function mapItem(row: Record<string, unknown>): OrderItem {
  return {
    id: row.id as string,
    order_id: row.order_id as string,
    product_id: row.product_id as string,
    quantity: Number(row.quantity),
    unit_price: Number(row.unit_price),
  };
}

export const ordersRepo = {
  // Inserts an order and its items atomically inside a transaction.
  async createOrder(userId: string, total: number, items: PricedOrderItem[]): Promise<Order> {
    const client = await pool.connect();
    try {
      await client.query('begin');

      const orderRes = await client.query(
        `insert into orders (user_id, total, status)
         values ($1, $2, 'confirmed')
         returning *`,
        [userId, total],
      );
      const order = mapOrder(orderRes.rows[0]);

      const insertedItems: OrderItem[] = [];
      for (const i of items) {
        const itemRes = await client.query(
          `insert into order_items (order_id, product_id, quantity, unit_price)
           values ($1, $2, $3, $4)
           returning *`,
          [order.id, i.product_id, i.quantity, i.unit_price],
        );
        insertedItems.push(mapItem(itemRes.rows[0]));
      }

      await client.query('commit');
      return { ...order, items: insertedItems };
    } catch (err) {
      await client.query('rollback');
      throw new AppError(
        err instanceof Error ? err.message : 'Failed to create order',
        500,
        'DB_ERROR',
      );
    } finally {
      client.release();
    }
  },

  // Returns a user's orders (newest first) with their items nested.
  async findByUser(userId: string): Promise<Order[]> {
    const ordersRes = await pool.query(
      'select * from orders where user_id = $1 order by created_at desc',
      [userId],
    );
    const orders = ordersRes.rows.map(mapOrder);
    if (orders.length === 0) return [];

    // Fetch all items for this user's orders via a join (portable — no array
    // param casting).
    const itemsRes = await pool.query(
      `select oi.*
       from order_items oi
       join orders o on o.id = oi.order_id
       where o.user_id = $1`,
      [userId],
    );
    const itemsByOrder = new Map<string, OrderItem[]>();
    for (const row of itemsRes.rows) {
      const item = mapItem(row);
      const list = itemsByOrder.get(item.order_id) ?? [];
      list.push(item);
      itemsByOrder.set(item.order_id, list);
    }

    return orders.map((o) => ({ ...o, items: itemsByOrder.get(o.id) ?? [] }));
  },
};
