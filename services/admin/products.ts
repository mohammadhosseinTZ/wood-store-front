import {
  ApiRequestError,
  getApiErrorMessage,
  isApiErrorResponse,
  isServerErrorStatus,
  resolveApiStatus,
} from '@/lib/api-error';
import { API_BASE_URL, API_ORIGIN } from '@/lib/config';
import type {
  AdminProductMutationEnvelope,
  AdminProductPayload,
  AdminProductsEnvelope,
  AdminProductValidationErrors,
} from '@/types/admin/products';

const PRODUCTS_ENDPOINT = `${API_BASE_URL}/products`;

export class AdminProductApiError extends ApiRequestError {
  fields?: AdminProductValidationErrors;

  constructor(
    message: string,
    fields?: AdminProductValidationErrors,
    isServerError = false,
  ) {
    super(message, isServerError);
    this.name = 'AdminProductApiError';
    this.fields = fields;
  }
}

function getValidationErrors(data: unknown): AdminProductValidationErrors | undefined {
  if (!data || typeof data !== 'object' || Array.isArray(data)) return undefined;
  return data as AdminProductValidationErrors;
}

async function parseResponse<T>(response: Response): Promise<T> {
  const body = await response.json().catch(() => ({}));

  if (isApiErrorResponse(response, body)) {
    const status = resolveApiStatus(response.status, body);
    throw new AdminProductApiError(
      getApiErrorMessage(body, 'خطا در ارتباط با سرور', response.status),
      getValidationErrors(body.data),
      isServerErrorStatus(status),
    );
  }

  return body as T;
}

export function getProductImageUrl(image: string | null | undefined): string | null {
  if (!image) return null;
  if (/^https?:\/\//i.test(image)) return image;
  return `${API_ORIGIN}/${image.replace(/^\/+/, '')}`;
}

function buildFormData(payload: AdminProductPayload): FormData {
  const formData = new FormData();

  formData.append('name', payload.name);
  formData.append('slug', payload.slug);
  formData.append('description', payload.description);
  formData.append('short_description', payload.short_description ?? '');
  formData.append('sku', payload.sku ?? '');
  formData.append('meta_title', payload.meta_title ?? '');
  formData.append('meta_description', payload.meta_description ?? '');
  formData.append('status', payload.status ? '1' : '0');
  formData.append('is_featured', payload.is_featured ? '1' : '0');
  formData.append('category_id', String(payload.category_id));

  if (payload.image) {
    formData.append('image', payload.image);
  }

  return formData;
}

export async function getProducts(page = 1): Promise<AdminProductsEnvelope> {
  const response = await fetch(`${PRODUCTS_ENDPOINT}?page=${page}`, {
    cache: 'no-store',
  });
  return parseResponse<AdminProductsEnvelope>(response);
}

export async function createProduct(
  payload: AdminProductPayload,
): Promise<AdminProductMutationEnvelope> {
  const response = await fetch(PRODUCTS_ENDPOINT, {
    method: 'POST',
    body: buildFormData(payload),
  });
  return parseResponse<AdminProductMutationEnvelope>(response);
}

export async function updateProduct(
  id: number,
  payload: AdminProductPayload,
): Promise<AdminProductMutationEnvelope> {
  const formData = buildFormData(payload);
  // آپلود تصویر با multipart نیاز به method spoofing دارد
  formData.append('_method', 'PUT');

  const response = await fetch(`${PRODUCTS_ENDPOINT}/${id}`, {
    method: 'POST',
    body: formData,
  });
  return parseResponse<AdminProductMutationEnvelope>(response);
}

export async function deleteProduct(
  id: number,
): Promise<AdminProductMutationEnvelope> {
  const response = await fetch(`${PRODUCTS_ENDPOINT}/${id}`, {
    method: 'DELETE',
  });
  return parseResponse<AdminProductMutationEnvelope>(response);
}
