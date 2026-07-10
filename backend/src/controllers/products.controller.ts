// Products controller — parses the request, calls the service, shapes the JSON
// response. Errors are thrown and handled by the centralized error middleware.

import { NextFunction, Request, Response } from 'express';
import { productsService } from '../services/products.service';

export const productsController = {
  async list(_req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const products = await productsService.listProducts();
      res.json({ data: products });
    } catch (err) {
      next(err);
    }
  },

  async getById(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const product = await productsService.getProduct(req.params.id);
      res.json({ data: product });
    } catch (err) {
      next(err);
    }
  },
};
