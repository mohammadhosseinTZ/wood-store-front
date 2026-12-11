import {
  ApiRequestError,
  getApiErrorMessage,
  isApiErrorResponse,
  isServerErrorStatus,
  resolveApiStatus,
} from '@/lib/api-error';
import { API_BASE_URL } from '@/lib/config';
import type {
  CategoriesMenuResponse,
  FeaturedCategoriesResponse,
  FeaturedCategory,
  MenuCategory,
} from '@/types/categories';

const FEATURED_CATEGORIES_ENDPOINT = `${API_BASE_URL}/categories/featured`;
const CATEGORIES_MENU_ENDPOINT = `${API_BASE_URL}/categories/menu`;

/** منوی هدر روزی یک‌بار از بک‌اند دریافت و کش می‌شود. */
const CATEGORIES_MENU_REVALIDATE_SECONDS = 60 * 60 * 24;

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

export async function getParentsCategories(): Promise<FeaturedCategory[]> {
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

export async function getCategoriesMenu(): Promise<MenuCategory[]> {
  const response = await fetch(CATEGORIES_MENU_ENDPOINT, {
    next: { revalidate: CATEGORIES_MENU_REVALIDATE_SECONDS },
  });
  const body = (await response.json()) as CategoriesMenuResponse;

  if (isApiErrorResponse(response, body)) {
    const status = resolveApiStatus(response.status, body);
    throw new ApiRequestError(
      getApiErrorMessage(body, 'خطا در دریافت منوی دسته‌بندی‌ها', response.status),
      isServerErrorStatus(status),
    );
  }

  return body.data ?? [];
}
