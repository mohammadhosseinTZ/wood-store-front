import type { Metadata } from 'next';
import HeroesManager from '@/features/admin/heroes/HeroesManager';

export const metadata: Metadata = {
  title: 'مدیریت اطلاعات هیرو',
};

export default function AdminHeroesPage() {
  return <HeroesManager />;
}
