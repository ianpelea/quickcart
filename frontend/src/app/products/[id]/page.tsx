// Product detail — server-side rendered with dynamic SEO metadata.

import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ApiError, formatPrice, getProduct } from '@/lib/api';
import { AddToCartButton } from '@/components/AddToCartButton';
import { Product } from '@/lib/types';

export const dynamic = 'force-dynamic';

async function loadProduct(id: string): Promise<Product | null> {
  try {
    return await getProduct(id);
  } catch (err) {
    if (err instanceof ApiError && err.status === 404) return null;
    throw err;
  }
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const product = await loadProduct(id).catch(() => null);
  if (!product) return { title: 'Product not found' };
  return {
    title: product.name,
    description: product.description,
    openGraph: {
      title: product.name,
      description: product.description,
      images: product.image_url ? [product.image_url] : undefined,
    },
  };
}

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const product = await loadProduct(id);
  if (!product) notFound();

  return (
    <article>
      <nav aria-label="breadcrumb" className="mb-3">
        <ol className="breadcrumb">
          <li className="breadcrumb-item">
            <Link href="/products">Products</Link>
          </li>
          <li className="breadcrumb-item active" aria-current="page">
            {product.name}
          </li>
        </ol>
      </nav>

      <div className="row g-4">
        <div className="col-12 col-md-6">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={product.image_url ?? 'https://via.placeholder.com/600x420?text=No+image'}
            alt={product.name}
            className="rounded shadow-sm product-detail-img"
          />
        </div>
        <div className="col-12 col-md-6">
          <h1 className="h3">{product.name}</h1>
          <p className="fs-4 fw-bold text-primary">{formatPrice(product.price)}</p>
          <p className="text-muted">{product.description}</p>
          <p className="small mb-4">
            {product.stock > 0 ? (
              <span className="text-success">In stock ({product.stock} available)</span>
            ) : (
              <span className="text-danger">Out of stock</span>
            )}
          </p>
          <AddToCartButton product={product} />
        </div>
      </div>
    </article>
  );
}
