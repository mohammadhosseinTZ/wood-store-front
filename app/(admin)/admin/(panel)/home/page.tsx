import type { Metadata } from 'next';
import DashboardHome from '@/features/admin/home/DashboardHome';

export const metadata: Metadata = {
  title: 'داشبورد ادمین',
};

export default function AdminHomePage() {
  return <DashboardHome />;
}
