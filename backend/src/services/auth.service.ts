// Auth service — local email/password authentication. Passwords are hashed with
// bcrypt; sessions are stateless JWTs signed with JWT_SECRET.

import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { env } from '../config/env';
import { ConflictError, UnauthorizedError, ValidationError } from '../errors/AppError';
import { usersRepo } from '../repositories/users.repo';
import { AuthUser } from '../types';

export interface AuthResult {
  token: string;
  user: AuthUser;
}

// Signs a JWT whose subject is the user id (matches how the middleware reads it).
export function signToken(user: AuthUser): string {
  return jwt.sign({ email: user.email }, env.JWT_SECRET, {
    subject: user.id,
    expiresIn: env.JWT_EXPIRES_IN,
  } as jwt.SignOptions);
}

// Verifies a JWT and returns the user, or throws UnauthorizedError.
export function verifyToken(token: string): AuthUser {
  try {
    const payload = jwt.verify(token, env.JWT_SECRET) as jwt.JwtPayload;
    if (!payload.sub) throw new Error('missing subject');
    return { id: String(payload.sub), email: payload.email as string | undefined };
  } catch {
    throw new UnauthorizedError('Invalid or expired token');
  }
}

export const authService = {
  async register(email: string, password: string): Promise<AuthResult> {
    if (!email || !password) throw new ValidationError('Email and password are required');
    if (password.length < 6) throw new ValidationError('Password must be at least 6 characters');

    const existing = await usersRepo.findByEmail(email);
    if (existing) throw new ConflictError('An account with this email already exists');

    const passwordHash = await bcrypt.hash(password, 10);
    const row = await usersRepo.create(email, passwordHash);
    const user: AuthUser = { id: row.id, email: row.email };
    return { token: signToken(user), user };
  },

  async login(email: string, password: string): Promise<AuthResult> {
    const row = await usersRepo.findByEmail(email);
    // Compare even when the user is missing to avoid leaking which emails exist.
    const hash = row?.password_hash ?? '$2a$10$invalidinvalidinvalidinvalidinvalidinvalidinva';
    const ok = await bcrypt.compare(password, hash);
    if (!row || !ok) throw new UnauthorizedError('Invalid email or password');

    const user: AuthUser = { id: row.id, email: row.email };
    return { token: signToken(user), user };
  },
};
