// Products repository — the only place that talks to the products table.

import { supabaseAdmin } from '../config/supabase';
import { AppError } from '../errors/AppError';
import { Product } from '../types';

const TABLE = 'products';

export const productsRepo = {
  async findAll(): Promise<Product[]> {
    const { data, error } = await supabaseAdmin
      .from(TABLE)
      .select('*')
      .order('created_at', { ascending: true });

    if (error) throw new AppError(error.message, 500, 'DB_ERROR');
    return (data ?? []) as Product[];
  },

  async findById(id: string): Promise<Product | null> {
    const { data, error } = await supabaseAdmin
      .from(TABLE)
      .select('*')
      .eq('id', id)
      .maybeSingle();

    if (error) throw new AppError(error.message, 500, 'DB_ERROR');
    return (data as Product) ?? null;
  },

  // Updates a product's stock to an exact value. The service computes the new
  // value so the deduction rule (and its guards) live in one place.
  async updateStock(productId: string, newStock: number): Promise<void> {
    const { error } = await supabaseAdmin
      .from(TABLE)
      .update({ stock: newStock })
      .eq('id', productId);

    if (error) throw new AppError(error.message, 500, 'DB_ERROR');
  },
};
