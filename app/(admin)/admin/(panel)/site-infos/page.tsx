import type { Metadata } from 'next';
import SiteInfosManager from '@/features/admin/site-infos/SiteInfosManager';

export const metadata: Metadata = {
  title: 'مدیریت اطلاعات سایت',
};

export default function AdminSiteInfosPage() {
  return <SiteInfosManager />;
}
