// Auth middleware — verifies our JWT from the `Authorization: Bearer <token>`
// header and attaches the user to the request.

import { NextFunction, Request, Response } from 'express';
import { UnauthorizedError } from '../errors/AppError';
import { verifyToken } from '../services/auth.service';
import { AuthUser } from '../types';

// Augment Express's Request with the authenticated user.
declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Express {
    interface Request {
      user?: AuthUser;
    }
  }
}

export function requireAuth(req: Request, _res: Response, next: NextFunction): void {
  try {
    const header = req.headers.authorization ?? '';
    const [scheme, token] = header.split(' ');

    if (scheme !== 'Bearer' || !token) {
      throw new UnauthorizedError('Missing or malformed Authorization header');
    }

    req.user = verifyToken(token);
    next();
  } catch (err) {
    next(err);
  }
}
