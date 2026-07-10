// Inventory handler — listens for `order.created` and deducts stock for each
// purchased item. This is intentionally decoupled from order creation: the
// orders service knows nothing about how (or whether) stock is updated.

import { productsRepo } from '../../repositories/products.repo';
import { OrderCreatedPayload } from '../bus';

// Exported so it can be unit-tested directly (see PR 5) without the event bus.
export async function handleOrderCreated(payload: OrderCreatedPayload): Promise<void> {
  for (const item of payload.items) {
    try {
      const product = await productsRepo.findById(item.product_id);
      if (!product) {
        // eslint-disable-next-line no-console
        console.warn(`[inventory] product ${item.product_id} not found; skipping stock update`);
        continue;
      }

      const newStock = Math.max(0, product.stock - item.quantity);
      await productsRepo.updateStock(item.product_id, newStock);
    } catch (err) {
      // A handler failure must not crash the process; log and continue.
      // eslint-disable-next-line no-console
      console.error(`[inventory] failed to update stock for ${item.product_id}:`, err);
    }
  }
}
