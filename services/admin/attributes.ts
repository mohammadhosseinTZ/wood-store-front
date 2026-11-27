import { API_BASE_URL } from '@/lib/config';
import type {
  AdminAttributeMutationEnvelope,
  AdminAttributePayload,
  AdminAttributesEnvelope,
  AdminAttributeValidationErrors,
} from '@/types/admin/attributes';

const ATTRIBUTES_ENDPOINT = `${API_BASE_URL}/attributes`;

export class AdminAttributeApiError extends Error {
  fields?: AdminAttributeValidationErrors;

  constructor(message: string, fields?: AdminAttributeValidationErrors) {
    super(message);
    this.name = 'AdminAttributeApiError';
    this.fields = fields;
  }
}

async function parseResponse<T>(response: Response): Promise<T> {
  const body = await response.json().catch(() => ({}));

  if (!response.ok || body.status === 'error') {
    const fields = body.data && typeof body.data === 'object' && !Array.isArray(body.data)
      ? (body.data as AdminAttributeValidationErrors)
      : undefined;

    throw new AdminAttributeApiError(body.message || 'خطا در ارتباط با سرور', fields);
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

export async function getAttributes(page = 1): Promise<AdminAttributesEnvelope> {
  const response = await fetch(`${ATTRIBUTES_ENDPOINT}?page=${page}`, {
    cache: 'no-store',
  });
  return parseResponse<AdminAttributesEnvelope>(response);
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
