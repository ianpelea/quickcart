// Component test for ProductCard: renders product info and fires add-to-cart.
// The cart and toast contexts are mocked so we can assert the interactions.

import { fireEvent, render, screen } from '@testing-library/react';
import { ProductCard } from '@/components/ProductCard';
import { Product } from '@/lib/types';

const addItem = jest.fn();
const showToast = jest.fn();

jest.mock('@/context/CartContext', () => ({
  useCart: () => ({ addItem }),
}));
jest.mock('@/context/ToastContext', () => ({
  useToast: () => ({ showToast }),
}));

function makeProduct(overrides: Partial<Product> = {}): Product {
  return {
    id: 'p1',
    name: 'Aurora Headphones',
    description: 'Noise-cancelling over-ear headphones with long battery life.',
    price: 129.99,
    image_url: 'https://images.unsplash.com/photo-1',
    stock: 5,
    created_at: '2026-01-01T00:00:00.000Z',
    ...overrides,
  };
}

describe('ProductCard', () => {
  it('renders the product name and formatted price', () => {
    render(<ProductCard product={makeProduct()} />);
    expect(screen.getByText('Aurora Headphones')).toBeInTheDocument();
    expect(screen.getByText('$129.99')).toBeInTheDocument();
  });

  it('adds the product to the cart and shows a toast when clicked', () => {
    const product = makeProduct();
    render(<ProductCard product={product} />);

    fireEvent.click(screen.getByTestId('add-to-cart'));

    expect(addItem).toHaveBeenCalledWith(product, 1);
    expect(showToast).toHaveBeenCalledWith(expect.stringContaining('Aurora Headphones'), 'success');
  });

  it('disables the button when out of stock', () => {
    render(<ProductCard product={makeProduct({ stock: 0 })} />);
    const button = screen.getByRole('button');
    expect(button).toBeDisabled();
    expect(button).toHaveTextContent(/out of stock/i);
  });
});
