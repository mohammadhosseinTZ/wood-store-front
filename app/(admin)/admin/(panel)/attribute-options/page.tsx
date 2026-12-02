import type { Metadata } from 'next';
import AttributeOptionsManager from '@/features/admin/attributes/AttributeOptionsManager';

export const metadata: Metadata = {
  title: 'مدیریت گزینه های ویژگی',
};

export default function AdminAttributeOptionsPage() {
  return <AttributeOptionsManager />;
}
