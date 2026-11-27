import type { Metadata } from 'next';
import CategoriesManager from '@/features/admin/categories/CategoriesManager';

export const metadata: Metadata = {
  title: 'مدیریت دسته بندی ها',
};

export default function AdminCategoriesPage() {
  return <CategoriesManager />;
}
