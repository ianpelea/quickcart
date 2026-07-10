// Request validation middleware. Wraps a zod schema and validates the chosen
// part of the request, replacing it with the parsed (typed) value on success.

import { NextFunction, Request, Response } from 'express';
import { ZodSchema } from 'zod';

type RequestPart = 'body' | 'query' | 'params';

export function validate(schema: ZodSchema, part: RequestPart = 'body') {
  return (req: Request, _res: Response, next: NextFunction): void => {
    const result = schema.safeParse(req[part]);
    if (!result.success) {
      // Forward to the centralized error handler as a ZodError.
      next(result.error);
      return;
    }
    // Store the validated value; casting keeps Express's types happy.
    (req as unknown as Record<RequestPart, unknown>)[part] = result.data;
    next();
  };
}
