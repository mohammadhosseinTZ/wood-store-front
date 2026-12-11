import {
  ApiRequestError,
  getApiErrorMessage,
  isApiErrorResponse,
  isServerErrorStatus,
  resolveApiStatus,
} from '@/lib/api-error';
import { API_BASE_URL } from '@/lib/config';
import type { ProductsByCategoryEnvelope } from '@/types/products';

const PRODUCTS_ENDPOINT = `${API_BASE_URL}/products`;

export async function getProductsByCategoryId(
  categoryId: number,
  page = 1,
): Promise<ProductsByCategoryEnvelope> {
  const response = await fetch(
    `${PRODUCTS_ENDPOINT}/${categoryId}?page=${page}`,
    { cache: 'no-store' },
  );
  const body = (await response.json()) as ProductsByCategoryEnvelope;

  if (isApiErrorResponse(response, body)) {
    const status = resolveApiStatus(response.status, body);
    throw new ApiRequestError(
      getApiErrorMessage(body, 'خطا در دریافت محصولات این دسته بندی', response.status),
      isServerErrorStatus(status),
    );
  }

  return body;
}
