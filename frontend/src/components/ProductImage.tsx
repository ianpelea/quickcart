'use client';

// Plain <img> that falls back to a placeholder if the source fails to load,
// so a dead image URL never breaks the card layout.

import { useState } from 'react';

const PLACEHOLDER = 'https://via.placeholder.com/600x450?text=No+image';

export function ProductImage({
  src,
  alt,
  className,
  loading,
}: {
  src: string | null;
  alt: string;
  className?: string;
  loading?: 'lazy' | 'eager';
}) {
  const [failed, setFailed] = useState(false);
  const resolved = failed || !src ? PLACEHOLDER : src;

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={resolved}
      alt={alt}
      className={className}
      loading={loading}
      onError={() => setFailed(true)}
    />
  );
}
