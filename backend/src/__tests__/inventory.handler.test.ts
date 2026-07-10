// Unit tests for the order.created inventory handler. The products repository is
// mocked so we assert the correct stock values are written without a database.

import { handleOrderCreated } from '../events/handlers/inventoryUpdated.handler';
import { productsRepo } from '../repositories/products.repo';
import { OrderCreatedPayload } from '../events/bus';
import { Product } from '../types';

jest.mock('../repositories/products.repo');

const mockedRepo = productsRepo as jest.Mocked<typeof productsRepo>;

function makeProduct(id: string, stock: number): Product {
  return {
    id,
    name: `Product ${id}`,
    description: '',
    price: 10,
    image_url: null,
    stock,
    created_at: '2026-01-01T00:00:00.000Z',
  };
}

describe('handleOrderCreated (inventory)', () => {
  it('deducts the ordered quantity from each product', async () => {
    mockedRepo.findById.mockImplementation(async (id) => {
      if (id === 'p1') return makeProduct('p1', 10);
      if (id === 'p2') return makeProduct('p2', 3);
      return null;
    });
    mockedRepo.updateStock.mockResolvedValue();

    const payload: OrderCreatedPayload = {
      orderId: 'o1',
      userId: 'u1',
      items: [
        { product_id: 'p1', quantity: 2, unit_price: 10 },
        { product_id: 'p2', quantity: 3, unit_price: 10 },
      ],
    };

    await handleOrderCreated(payload);

    expect(mockedRepo.updateStock).toHaveBeenCalledWith('p1', 8);
    expect(mockedRepo.updateStock).toHaveBeenCalledWith('p2', 0);
    expect(mockedRepo.updateStock).toHaveBeenCalledTimes(2);
  });

  it('never writes negative stock (clamps at 0)', async () => {
    mockedRepo.findById.mockResolvedValue(makeProduct('p1', 1));
    mockedRepo.updateStock.mockResolvedValue();

    await handleOrderCreated({
      orderId: 'o1',
      userId: 'u1',
      items: [{ product_id: 'p1', quantity: 5, unit_price: 10 }],
    });

    expect(mockedRepo.updateStock).toHaveBeenCalledWith('p1', 0);
  });

  it('skips missing products without throwing', async () => {
    mockedRepo.findById.mockResolvedValue(null);
    mockedRepo.updateStock.mockResolvedValue();

    await expect(
      handleOrderCreated({
        orderId: 'o1',
        userId: 'u1',
        items: [{ product_id: 'ghost', quantity: 1, unit_price: 10 }],
      }),
    ).resolves.toBeUndefined();

    expect(mockedRepo.updateStock).not.toHaveBeenCalled();
  });
});
