// Orders controller — requires an authenticated user (set by requireAuth).

import { NextFunction, Request, Response } from 'express';
import { UnauthorizedError } from '../errors/AppError';
import { ordersService } from '../services/orders.service';
import { CreateOrderInput } from '../types';

export const ordersController = {
  async create(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      if (!req.user) throw new UnauthorizedError();
      const body = req.body as CreateOrderInput;
      const order = await ordersService.createOrder(req.user.id, body.items);
      res.status(201).json({ data: order });
    } catch (err) {
      next(err);
    }
  },

  async list(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      if (!req.user) throw new UnauthorizedError();
      const orders = await ordersService.listUserOrders(req.user.id);
      res.json({ data: orders });
    } catch (err) {
      next(err);
    }
  },
};
