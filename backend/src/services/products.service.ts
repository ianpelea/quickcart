// Products service — business logic for products. Thin for reads, but keeps the
// controller free of repository details and error shaping.

import { NotFoundError } from '../errors/AppError';
import { productsRepo } from '../repositories/products.repo';
import { Product } from '../types';

export const productsService = {
  listProducts(): Promise<Product[]> {
    return productsRepo.findAll();
  },

  async getProduct(id: string): Promise<Product> {
    const product = await productsRepo.findById(id);
    if (!product) {
      throw new NotFoundError(`Product ${id} not found`);
    }
    return product;
  },
};
