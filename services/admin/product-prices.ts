import {
  ApiRequestError,
  getApiErrorMessage,
  isApiErrorResponse,
  isServerErrorStatus,
  resolveApiStatus,
} from '@/lib/api-error';
import { API_BASE_URL } from '@/lib/config';
import type {
  AdminProductPriceMutationEnvelope,
  AdminProductPricePayload,
  AdminProductPricesEnvelope,
  AdminProductPriceValidationErrors,
} from '@/types/admin/product-prices';

const PRODUCT_PRICES_ENDPOINT = `${API_BASE_URL}/product_price`;

export class AdminProductPriceApiError extends ApiRequestError {
  fields?: AdminProductPriceValidationErrors;

  constructor(
    message: string,
    fields?: AdminProductPriceValidationErrors,
    isServerError = false,
  ) {
    super(message, isServerError);
    this.name = 'AdminProductPriceApiError';
    this.fields = fields;
  }
}

function getValidationErrors(
  data: unknown,
): AdminProductPriceValidationErrors | undefined {
  if (!data || typeof data !== 'object' || Array.isArray(data)) return undefined;
  return data as AdminProductPriceValidationErrors;
}

async function parseResponse<T>(response: Response): Promise<T> {
  const body = await response.json().catch(() => ({}));

  if (isApiErrorResponse(response, body)) {
    const status = resolveApiStatus(response.status, body);
    throw new AdminProductPriceApiError(
      getApiErrorMessage(body, 'خطا در ارتباط با سرور', response.status),
      getValidationErrors(body.data),
      isServerErrorStatus(status),
    );
  }

  return body as T;
}

export async function getProductPrices(
  productId: number,
): Promise<AdminProductPricesEnvelope> {
  const response = await fetch(
    `${PRODUCT_PRICES_ENDPOINT}?product_id=${productId}`,
    { cache: 'no-store' },
  );
  return parseResponse<AdminProductPricesEnvelope>(response);
}

export async function createProductPrice(
  payload: AdminProductPricePayload,
): Promise<AdminProductPriceMutationEnvelope> {
  const response = await fetch(PRODUCT_PRICES_ENDPOINT, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  return parseResponse<AdminProductPriceMutationEnvelope>(response);
}

export async function deleteProductPrice(
  id: number,
): Promise<AdminProductPriceMutationEnvelope> {
  const response = await fetch(`${PRODUCT_PRICES_ENDPOINT}/${id}`, {
    method: 'DELETE',
  });
  return parseResponse<AdminProductPriceMutationEnvelope>(response);
}
