import { API_BASE_URL } from '@/lib/config';
import type { Hero, HeroesResponse } from '@/types/hero';

const HEROES_ENDPOINT = `${API_BASE_URL}/heroes`;

export async function getHeroes(): Promise<Hero[]> {
  const response = await fetch(HEROES_ENDPOINT, { cache: 'no-store' });
  const body = (await response.json()) as HeroesResponse;

  if (!response.ok || body.status === 'error') {
    throw new Error(body.message || 'خطا در دریافت اطلاعات بخش معرفی');
  }

  return body.data ?? [];
}
