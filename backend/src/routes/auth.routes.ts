// Auth routes — local email/password registration and login. Bodies are
// zod-validated.

import { Router } from 'express';
import { z } from 'zod';
import { authController } from '../controllers/auth.controller';
import { requireAuth } from '../middleware/auth';
import { validate } from '../middleware/validate';

const credentialsSchema = z.object({
  email: z.string().email('A valid email is required'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

export const authRouter = Router();

authRouter.post('/register', validate(credentialsSchema, 'body'), authController.register);
authRouter.post('/login', validate(credentialsSchema, 'body'), authController.login);
authRouter.get('/me', requireAuth, authController.me);
