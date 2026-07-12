// Loads and validates environment variables once at startup. Fails fast with a
// clear message if anything required is missing.

import dotenv from 'dotenv';
import { z } from 'zod';

dotenv.config();

const envSchema = z.object({
  PORT: z.coerce.number().default(4000),
  // Postgres connection string. Defaults to the local docker-compose database
  // so the app runs out of the box.
  DATABASE_URL: z
    .string()
    .min(1)
    .default('postgres://postgres:postgres@localhost:5432/quickcart'),
  // Secret used to sign our own JWTs. A dev default keeps the app runnable out
  // of the box; override it in production.
  JWT_SECRET: z.string().min(1).default('dev-insecure-secret-change-me'),
  JWT_EXPIRES_IN: z.string().default('7d'),
  CORS_ORIGIN: z.string().default('http://localhost:3000'),
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  const issues = parsed.error.issues.map((i) => `  - ${i.path.join('.')}: ${i.message}`).join('\n');
  // eslint-disable-next-line no-console
  console.error(`\nInvalid environment configuration:\n${issues}\n\nCopy backend/.env.example to backend/.env and adjust the values.\n`);
  process.exit(1);
}

export const env = {
  ...parsed.data,
  // Support a comma-separated list of allowed origins.
  corsOrigins: parsed.data.CORS_ORIGIN.split(',').map((o) => o.trim()).filter(Boolean),
};

if (env.JWT_SECRET === 'dev-insecure-secret-change-me') {
  // eslint-disable-next-line no-console
  console.warn('[env] Using the default dev JWT secret. Set JWT_SECRET for production.');
}
