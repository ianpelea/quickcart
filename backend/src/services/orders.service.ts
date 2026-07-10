// Orders service — business logic for creating and listing orders.
//
// The pure helpers (priceOrderItems, calculateOrderTotal) contain the money math
// and are unit-tested directly (PR 5). createOrder orchestrates: price -> check
// stock -> persist -> emit `order.created` (which triggers stock deduction in a
// decoupled handler).

import { bus, ORDER_CREATED, OrderCreatedPayload } from '../events/bus';
import { ConflictError, NotFoundError, ValidationError } from '../errors/AppError';
import { ordersRepo } from '../repositories/orders.repo';
import { productsRepo } from '../repositories/products.repo';
import { CreateOrderItemInput, Order, PricedOrderItem, Product } from '../types';

// Rounds to 2 decimal places, avoiding binary float drift (e.g. 0.1 + 0.2).
export function round2(n: number): number {
  return Math.round((n + Number.EPSILON) * 100) / 100;
}

// Attaches the authoritative unit price (from the product) to each input item.
// Never trusts a client-supplied price.
export function priceOrderItems(
  inputs: CreateOrderItemInput[],
  products: Product[],
): PricedOrderItem[] {
  const byId = new Map(products.map((p) => [p.id, p]));

  return inputs.map((input) => {
    const product = byId.get(input.product_id);
    if (!product) {
      throw new NotFoundError(`Product ${input.product_id} not found`);
    }
    if (input.quantity > product.stock) {
      throw new ConflictError(
        `Insufficient stock for "${product.name}": requested ${input.quantity}, available ${product.stock}`,
        { productId: product.id, requested: input.quantity, available: product.stock },
      );
    }
    return {
      product_id: product.id,
      quantity: input.quantity,
      unit_price: product.price,
    };
  });
}

export function calculateOrderTotal(items: PricedOrderItem[]): number {
  const total = items.reduce((sum, item) => sum + item.unit_price * item.quantity, 0);
  return round2(total);
}

export const ordersService = {
  async createOrder(userId: string, inputItems: CreateOrderItemInput[]): Promise<Order> {
    if (inputItems.length === 0) {
      throw new ValidationError('An order must contain at least one item');
    }

    // Merge duplicate product lines so stock checks and totals are correct.
    const merged = mergeDuplicateItems(inputItems);

    const products = await Promise.all(
      merged.map((i) => productsRepo.findById(i.product_id)),
    );
    const found = products.filter((p): p is Product => p !== null);

    const pricedItems = priceOrderItems(merged, found);
    const total = calculateOrderTotal(pricedItems);

    const order = await ordersRepo.createOrder(userId, total, pricedItems);

    // Decoupled side effect: stock deduction happens in the inventory handler.
    const payload: OrderCreatedPayload = { orderId: order.id, userId, items: pricedItems };
    bus.emit(ORDER_CREATED, payload);

    return order;
  },

  listUserOrders(userId: string): Promise<Order[]> {
    return ordersRepo.findByUser(userId);
  },
};

// Combines items with the same product_id into a single line.
export function mergeDuplicateItems(inputs: CreateOrderItemInput[]): CreateOrderItemInput[] {
  const byProduct = new Map<string, number>();
  for (const item of inputs) {
    byProduct.set(item.product_id, (byProduct.get(item.product_id) ?? 0) + item.quantity);
  }
  return Array.from(byProduct.entries()).map(([product_id, quantity]) => ({ product_id, quantity }));
}
