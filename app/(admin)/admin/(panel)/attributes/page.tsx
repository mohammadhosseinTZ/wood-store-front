import type { Metadata } from 'next';
import AttributesManager from '@/features/admin/attributes/AttributesManager';

export const metadata: Metadata = {
  title: 'مدیریت ویژگی ها',
};

export default function AdminAttributesPage() {
  return <AttributesManager />;
}
