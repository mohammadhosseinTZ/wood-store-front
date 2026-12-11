import {
  ApiRequestError,
  getApiErrorMessage,
  isApiErrorResponse,
  isServerErrorStatus,
  resolveApiStatus,
} from '@/lib/api-error';
import { API_BASE_URL } from '@/lib/config';
import type {
  AdminPriceTypeListEnvelope,
  AdminPriceTypeMutationEnvelope,
  AdminPriceTypePayload,
  AdminPriceTypesEnvelope,
  AdminPriceTypeValidationErrors,
} from '@/types/admin/price-types';

const PRICE_TYPES_ENDPOINT = `${API_BASE_URL}/price_types`;

export class AdminPriceTypeApiError extends ApiRequestError {
  fields?: AdminPriceTypeValidationErrors;

  constructor(
    message: string,
    fields?: AdminPriceTypeValidationErrors,
    isServerError = false,
  ) {
    super(message, isServerError);
    this.name = 'AdminPriceTypeApiError';
    this.fields = fields;
  }
}

async function parseResponse<T>(response: Response): Promise<T> {
  const body = await response.json().catch(() => ({}));

  if (isApiErrorResponse(response, body)) {
    const fields =
      body.data && typeof body.data === 'object' && !Array.isArray(body.data)
        ? (body.data as AdminPriceTypeValidationErrors)
        : undefined;
    const status = resolveApiStatus(response.status, body);

    throw new AdminPriceTypeApiError(
      getApiErrorMessage(body, 'خطا در ارتباط با سرور', response.status),
      fields,
      isServerErrorStatus(status),
    );
  }

  return body as T;
}

function buildFormData(payload: AdminPriceTypePayload): FormData {
  const formData = new FormData();
  formData.append('title', payload.title);
  return formData;
}

export async function getPriceTypes(page = 1): Promise<AdminPriceTypesEnvelope> {
  const response = await fetch(`${PRICE_TYPES_ENDPOINT}?page=${page}`, {
    cache: 'no-store',
  });
  return parseResponse<AdminPriceTypesEnvelope>(response);
}

/** لیست کامل انواع قیمت؛ برای دراپ داون تعیین قیمت محصول استفاده می‌شود. */
export async function getPriceTypeList(): Promise<AdminPriceTypeListEnvelope['data']> {
  const response = await fetch(`${PRICE_TYPES_ENDPOINT}/list`, {
    cache: 'no-store',
  });
  const body = await parseResponse<AdminPriceTypeListEnvelope>(response);
  return body.data;
}

export async function createPriceType(
  payload: AdminPriceTypePayload,
): Promise<AdminPriceTypeMutationEnvelope> {
  const response = await fetch(PRICE_TYPES_ENDPOINT, {
    method: 'POST',
    body: buildFormData(payload),
  });
  return parseResponse<AdminPriceTypeMutationEnvelope>(response);
}

export async function updatePriceType(
  id: number,
  payload: AdminPriceTypePayload,
): Promise<AdminPriceTypeMutationEnvelope> {
  const formData = buildFormData(payload);
  formData.append('_method', 'PUT');

  const response = await fetch(`${PRICE_TYPES_ENDPOINT}/${id}`, {
    method: 'POST',
    body: formData,
  });
  return parseResponse<AdminPriceTypeMutationEnvelope>(response);
}

export async function deletePriceType(
  id: number,
): Promise<AdminPriceTypeMutationEnvelope> {
  const response = await fetch(`${PRICE_TYPES_ENDPOINT}/${id}`, {
    method: 'DELETE',
  });
  return parseResponse<AdminPriceTypeMutationEnvelope>(response);
}
