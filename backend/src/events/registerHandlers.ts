// Wires event handlers to the bus. Called once at boot from index.ts.

import { bus, ORDER_CREATED, OrderCreatedPayload } from './bus';
import { handleOrderCreated } from './handlers/inventoryUpdated.handler';

export function registerEventHandlers(): void {
  bus.on(ORDER_CREATED, (payload: OrderCreatedPayload) => {
    // Fire-and-forget: the handler manages its own errors.
    void handleOrderCreated(payload);
  });
}
