// Product detail — server-side rendered with dynamic SEO metadata.

import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ApiError, formatPrice, getProduct } from '@/lib/api';
import { AddToCartButton } from '@/components/AddToCartButton';
import { LockIcon, ReturnIcon, TruckIcon } from '@/components/icons';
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

      <div className="row g-4 g-lg-5 align-items-start">
        <div className="col-12 col-md-6">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={product.image_url ?? 'https://via.placeholder.com/600x420?text=No+image'}
            alt={product.name}
            className="shadow-sm product-detail-img"
          />
        </div>
        <div className="col-12 col-md-6">
          {product.stock > 0 ? (
            <span className="badge rounded-pill text-bg-success-subtle text-success-emphasis mb-2">
              ● In stock
            </span>
          ) : (
            <span className="badge rounded-pill text-bg-danger-subtle text-danger-emphasis mb-2">
              ● Out of stock
            </span>
          )}
          <h1 className="h2 mb-2">{product.name}</h1>
          <p className="qc-detail-price mb-3">{formatPrice(product.price)}</p>
          <p className="text-muted mb-4" style={{ lineHeight: 1.7 }}>
            {product.description}
          </p>
          {product.stock > 0 && (
            <p className="small text-muted mb-4">
              <span className="fw-semibold text-success">{product.stock}</span> available — order
              soon.
            </p>
          )}
          <AddToCartButton product={product} />

          <ul className="list-unstyled small text-muted mt-4 mb-0 d-flex flex-column gap-2">
            <li className="d-flex align-items-center gap-2">
              <TruckIcon size={16} className="text-primary" /> Free shipping on every order
            </li>
            <li className="d-flex align-items-center gap-2">
              <ReturnIcon size={16} className="text-primary" /> 30-day hassle-free returns
            </li>
            <li className="d-flex align-items-center gap-2">
              <LockIcon size={16} className="text-primary" /> Secure checkout
            </li>
          </ul>
        </div>
      </div>
    </article>
  );
}
