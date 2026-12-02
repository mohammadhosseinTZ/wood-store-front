import {
  ApiRequestError,
  getApiErrorMessage,
  isApiErrorResponse,
  isServerErrorStatus,
  resolveApiStatus,
} from '@/lib/api-error';
import { API_BASE_URL } from '@/lib/config';
import type {
  Hero,
  HeroMutationResponse,
  HeroPayload,
  HeroesResponse,
} from '@/types/hero';

const HEROES_ENDPOINT = `${API_BASE_URL}/heroes`;

export class AdminHeroApiError extends ApiRequestError {
  fields?: Record<string, string[]>;

  constructor(message: string, fields?: Record<string, string[]>, isServerError = false) {
    super(message, isServerError);
    this.name = 'AdminHeroApiError';
    this.fields = fields;
  }
}

async function parseResponse<T>(response: Response): Promise<T> {
  const body = await response.json().catch(() => ({}));

  if (isApiErrorResponse(response, body)) {
    const fields = body.data && typeof body.data === 'object' && !Array.isArray(body.data)
      ? (body.data as Record<string, string[]>)
      : undefined;
    const status = resolveApiStatus(response.status, body);

    throw new AdminHeroApiError(
      getApiErrorMessage(body, 'خطا در ارتباط با سرور', response.status),
      fields,
      isServerErrorStatus(status),
    );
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
