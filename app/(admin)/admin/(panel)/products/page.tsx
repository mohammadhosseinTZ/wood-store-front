import type { Metadata } from 'next';
import ProductsManager from '@/features/admin/products/ProductsManager';

export const metadata: Metadata = {
  title: 'مدیریت محصولات',
};

export default function AdminProductsPage() {
  return <ProductsManager />;
}
