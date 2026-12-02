import {
  ApiRequestError,
  getApiErrorMessage,
  isApiErrorResponse,
  isServerErrorStatus,
  resolveApiStatus,
} from '@/lib/api-error';
import { API_BASE_URL } from '@/lib/config';
import type {
  FeaturedCategoriesResponse,
  FeaturedCategory,
} from '@/types/categories';

const FEATURED_CATEGORIES_ENDPOINT = `${API_BASE_URL}/categories/featured`;

export async function getFeaturedCategories(): Promise<FeaturedCategory[]> {
  const response = await fetch(FEATURED_CATEGORIES_ENDPOINT, {
    cache: 'no-store',
  });
  const body = (await response.json()) as FeaturedCategoriesResponse;

  if (isApiErrorResponse(response, body)) {
    const status = resolveApiStatus(response.status, body);
    throw new ApiRequestError(
      getApiErrorMessage(body, 'خطا در دریافت دسته بندی های منتخب', response.status),
      isServerErrorStatus(status),
    );
  }

  return body.data ?? [];
}
