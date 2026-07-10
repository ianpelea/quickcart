// A single shared EventEmitter used as a lightweight in-process event bus.
// Publishers emit domain events; handlers (registered at boot) react to them.
// This decouples side effects (e.g. stock deduction) from the code that emits.

import { EventEmitter } from 'node:events';
import { PricedOrderItem } from '../types';

export const bus = new EventEmitter();

// Event name constants — import these instead of using string literals.
export const ORDER_CREATED = 'order.created';

// Payload emitted with ORDER_CREATED.
export interface OrderCreatedPayload {
  orderId: string;
  userId: string;
  items: PricedOrderItem[];
}
