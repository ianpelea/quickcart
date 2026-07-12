// Auth controller — register, login, and current-user endpoints.

import { NextFunction, Request, Response } from 'express';
import { UnauthorizedError } from '../errors/AppError';
import { authService } from '../services/auth.service';

interface Credentials {
  email: string;
  password: string;
}

export const authController = {
  async register(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { email, password } = req.body as Credentials;
      const result = await authService.register(email, password);
      res.status(201).json({ data: result });
    } catch (err) {
      next(err);
    }
  },

  async login(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { email, password } = req.body as Credentials;
      const result = await authService.login(email, password);
      res.json({ data: result });
    } catch (err) {
      next(err);
    }
  },

  // Returns the user derived from the bearer token (via requireAuth).
  me(req: Request, res: Response, next: NextFunction): void {
    try {
      if (!req.user) throw new UnauthorizedError();
      res.json({ data: { user: req.user } });
    } catch (err) {
      next(err);
    }
  },
};
