import type { Metadata } from 'next';
import PriceTypesManager from '@/features/admin/price-types/PriceTypesManager';

export const metadata: Metadata = {
  title: 'مدیریت انواع قیمت',
};

export default function AdminPriceTypesPage() {
  return <PriceTypesManager />;
}
