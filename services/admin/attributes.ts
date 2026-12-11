import {
  ApiRequestError,
  getApiErrorMessage,
  isApiErrorResponse,
  isServerErrorStatus,
  resolveApiStatus,
} from '@/lib/api-error';
import { API_BASE_URL } from '@/lib/config';
import type {
  AdminAttribute,
  AdminAttributeMutationEnvelope,
  AdminAttributeOptionMutationEnvelope,
  AdminAttributeOptionPayload,
  AdminAttributeOptionsEnvelope,
  AdminAttributePayload,
  AdminAttributesEnvelope,
  AdminAttributesListEnvelope,
  AdminAttributeValidationErrors,
  AdminAttributeWithOptions,
} from '@/types/admin/attributes';

const ATTRIBUTES_ENDPOINT = `${API_BASE_URL}/attributes`;

export class AdminAttributeApiError extends ApiRequestError {
  fields?: AdminAttributeValidationErrors;

  constructor(message: string, fields?: AdminAttributeValidationErrors, isServerError = false) {
    super(message, isServerError);
    this.name = 'AdminAttributeApiError';
    this.fields = fields;
  }
}

async function parseResponse<T>(response: Response): Promise<T> {
  const body = await response.json().catch(() => ({}));

  if (isApiErrorResponse(response, body)) {
    const fields = body.data && typeof body.data === 'object' && !Array.isArray(body.data)
      ? (body.data as AdminAttributeValidationErrors)
      : undefined;
    const status = resolveApiStatus(response.status, body);

    throw new AdminAttributeApiError(
      getApiErrorMessage(body, 'خطا در ارتباط با سرور', response.status),
      fields,
      isServerErrorStatus(status),
    );
  }

  return body as T;
}

function buildFormData(payload: AdminAttributePayload): FormData {
  const formData = new FormData();

  formData.append('name', payload.name);
  formData.append('slug', payload.slug);
  formData.append('type', payload.type);
  formData.append('unit', payload.unit ?? '');

  return formData;
}

function buildOptionFormData(payload: AdminAttributeOptionPayload): FormData {
  const formData = new FormData();
  formData.append('value', payload.value);
  return formData;
}

export async function getAttributes(page = 1): Promise<AdminAttributesEnvelope> {
  const response = await fetch(`${ATTRIBUTES_ENDPOINT}?page=${page}`, {
    cache: 'no-store',
  });
  return parseResponse<AdminAttributesEnvelope>(response);
}

export async function getAllAttributes(): Promise<AdminAttribute[]> {
  const firstPage = await getAttributes(1);
  const remainingPages = await Promise.all(
    Array.from(
      { length: Math.max(0, firstPage.data.last_page - 1) },
      (_, index) => getAttributes(index + 2),
    ),
  );

  return [firstPage, ...remainingPages].flatMap((result) => result.data.data);
}

/** لیست کامل ویژگی‌ها همراه با گزینه‌های هر ویژگی (بدون صفحه‌بندی). */
export async function getAttributesList(): Promise<AdminAttributeWithOptions[]> {
  const response = await fetch(`${ATTRIBUTES_ENDPOINT}/list`, {
    cache: 'no-store',
  });
  const body = await parseResponse<AdminAttributesListEnvelope>(response);
  return body.data;
}

export async function createAttribute(
  payload: AdminAttributePayload,
): Promise<AdminAttributeMutationEnvelope> {
  const response = await fetch(ATTRIBUTES_ENDPOINT, {
    method: 'POST',
    body: buildFormData(payload),
  });
  return parseResponse<AdminAttributeMutationEnvelope>(response);
}

export async function updateAttribute(
  id: number,
  payload: AdminAttributePayload,
): Promise<AdminAttributeMutationEnvelope> {
  const formData = buildFormData(payload);
  formData.append('_method', 'PUT');

  const response = await fetch(`${ATTRIBUTES_ENDPOINT}/${id}`, {
    method: 'POST',
    body: formData,
  });
  return parseResponse<AdminAttributeMutationEnvelope>(response);
}

export async function deleteAttribute(id: number): Promise<AdminAttributeMutationEnvelope> {
  const response = await fetch(`${ATTRIBUTES_ENDPOINT}/${id}`, {
    method: 'DELETE',
  });
  return parseResponse<AdminAttributeMutationEnvelope>(response);
}

export async function getAttributeOptions(
  attributeId: number,
): Promise<AdminAttributeOptionsEnvelope> {
  const response = await fetch(
    `${ATTRIBUTES_ENDPOINT}/${attributeId}/options`,
    { cache: 'no-store' },
  );
  return parseResponse<AdminAttributeOptionsEnvelope>(response);
}

export async function createAttributeOption(
  attributeId: number,
  payload: AdminAttributeOptionPayload,
): Promise<AdminAttributeOptionMutationEnvelope> {
  const formData = buildOptionFormData(payload);
  formData.append('attribute_id', String(attributeId));

  const response = await fetch(`${ATTRIBUTES_ENDPOINT}/${attributeId}/options`, {
    method: 'POST',
    body: formData,
  });
  return parseResponse<AdminAttributeOptionMutationEnvelope>(response);
}

export async function updateAttributeOption(
  optionId: number,
  payload: AdminAttributeOptionPayload,
): Promise<AdminAttributeOptionMutationEnvelope> {
  const formData = buildOptionFormData(payload);
  formData.append('_method', 'PUT');

  const response = await fetch(`${ATTRIBUTES_ENDPOINT}/${optionId}/options`, {
    method: 'POST',
    body: formData,
  });
  return parseResponse<AdminAttributeOptionMutationEnvelope>(response);
}

export async function deleteAttributeOption(
  optionId: number,
): Promise<AdminAttributeOptionMutationEnvelope> {
  const response = await fetch(`${ATTRIBUTES_ENDPOINT}/${optionId}/options`, {
    method: 'DELETE',
  });
  return parseResponse<AdminAttributeOptionMutationEnvelope>(response);
}
