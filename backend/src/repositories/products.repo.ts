// Products repository — the only place that talks to the products table.

import { query } from '../config/db';
import { Product } from '../types';

// Postgres returns numeric columns as strings; normalize money/stock to numbers.
function mapProduct(row: Record<string, unknown>): Product {
  return {
    id: row.id as string,
    name: row.name as string,
    description: row.description as string,
    price: Number(row.price),
    image_url: (row.image_url as string) ?? null,
    stock: Number(row.stock),
    created_at:
      row.created_at instanceof Date
        ? (row.created_at as Date).toISOString()
        : (row.created_at as string),
  };
}

export const productsRepo = {
  async findAll(): Promise<Product[]> {
    const { rows } = await query<Record<string, unknown>>(
      'select * from products order by created_at asc',
    );
    return rows.map(mapProduct);
  },

  async findById(id: string): Promise<Product | null> {
    const { rows } = await query<Record<string, unknown>>(
      'select * from products where id = $1',
      [id],
    );
    return rows[0] ? mapProduct(rows[0]) : null;
  },

  // Updates a product's stock to an exact value. The service computes the new
  // value so the deduction rule (and its guards) live in one place.
  async updateStock(productId: string, newStock: number): Promise<void> {
    await query('update products set stock = $1 where id = $2', [newStock, productId]);
  },
};
