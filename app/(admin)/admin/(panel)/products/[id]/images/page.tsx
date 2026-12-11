import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import ProductImagesManager from '@/features/admin/products/ProductImagesManager';

export const metadata: Metadata = {
  title: 'تصاویر محصول',
};

export default async function AdminProductImagesPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const productId = Number(id);

  if (!Number.isInteger(productId) || productId <= 0) {
    notFound();
  }

  return <ProductImagesManager productId={productId} />;
}
