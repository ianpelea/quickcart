// Auth middleware — verifies the Supabase access token from the
// `Authorization: Bearer <token>` header and attaches the user to the request.

import { NextFunction, Request, Response } from 'express';
import { supabaseAuth } from '../config/supabase';
import { UnauthorizedError } from '../errors/AppError';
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

export async function requireAuth(req: Request, _res: Response, next: NextFunction): Promise<void> {
  try {
    const header = req.headers.authorization ?? '';
    const [scheme, token] = header.split(' ');

    if (scheme !== 'Bearer' || !token) {
      throw new UnauthorizedError('Missing or malformed Authorization header');
    }

    const { data, error } = await supabaseAuth.auth.getUser(token);
    if (error || !data.user) {
      throw new UnauthorizedError('Invalid or expired token');
    }

    req.user = { id: data.user.id, email: data.user.email };
    next();
  } catch (err) {
    next(err);
  }
}
