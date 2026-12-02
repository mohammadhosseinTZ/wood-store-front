import {
  ApiRequestError,
  getApiErrorMessage,
  isApiErrorResponse,
  isServerErrorStatus,
  resolveApiStatus,
} from '@/lib/api-error';
import { API_BASE_URL } from '@/lib/config';
import type { Hero, HeroesResponse } from '@/types/hero';

const HEROES_ENDPOINT = `${API_BASE_URL}/heroes`;

export async function getHeroes(): Promise<Hero[]> {
  const response = await fetch(HEROES_ENDPOINT, { cache: 'no-store' });
  const body = (await response.json()) as HeroesResponse;

  if (isApiErrorResponse(response, body)) {
    const status = resolveApiStatus(response.status, body);
    throw new ApiRequestError(
      getApiErrorMessage(body, 'خطا در دریافت اطلاعات بخش معرفی', response.status),
      isServerErrorStatus(status),
    );
  }

  return body.data ?? [];
}
