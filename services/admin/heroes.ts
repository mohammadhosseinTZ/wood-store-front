import { API_BASE_URL } from '@/lib/config';
import type {
  Hero,
  HeroMutationResponse,
  HeroPayload,
  HeroesResponse,
} from '@/types/hero';

const HEROES_ENDPOINT = `${API_BASE_URL}/heroes`;

export class AdminHeroApiError extends Error {
  fields?: Record<string, string[]>;

  constructor(message: string, fields?: Record<string, string[]>) {
    super(message);
    this.name = 'AdminHeroApiError';
    this.fields = fields;
  }
}

async function parseResponse<T>(response: Response): Promise<T> {
  const body = await response.json().catch(() => ({}));

  if (!response.ok || body.status === 'error') {
    const fields = body.data && typeof body.data === 'object' && !Array.isArray(body.data)
      ? (body.data as Record<string, string[]>)
      : undefined;

    throw new AdminHeroApiError(body.message || 'خطا در ارتباط با سرور', fields);
  }

  return body as T;
}

export async function getHeroes(): Promise<Hero[]> {
  const response = await fetch(HEROES_ENDPOINT, { cache: 'no-store' });
  const body = await parseResponse<HeroesResponse>(response);
  return body.data ?? [];
}

export async function createHero(payload: HeroPayload): Promise<HeroMutationResponse> {
  const response = await fetch(HEROES_ENDPOINT, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  return parseResponse<HeroMutationResponse>(response);
}

export async function updateHero(
  id: number,
  payload: HeroPayload,
): Promise<HeroMutationResponse> {
  const response = await fetch(`${HEROES_ENDPOINT}/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  return parseResponse<HeroMutationResponse>(response);
}

export async function deleteHero(id: number): Promise<HeroMutationResponse> {
  const response = await fetch(`${HEROES_ENDPOINT}/${id}`, {
    method: 'DELETE',
  });
  return parseResponse<HeroMutationResponse>(response);
}
