import { API_BASE_URL, API_ORIGIN } from '@/lib/config';
import type {
  AdminCategoriesEnvelope,
  AdminCategory,
  AdminCategoryPayload,
  AdminMutationEnvelope,
  AdminValidationErrors,
} from '@/types/admin/categories';

const CATEGORIES_ENDPOINT = `${API_BASE_URL}/categories`;

export class AdminApiError extends Error {
  fields?: AdminValidationErrors;

  constructor(message: string, fields?: AdminValidationErrors) {
    super(message);
    this.name = 'AdminApiError';
    this.fields = fields;
  }
}

function getValidationErrors(data: unknown): AdminValidationErrors | undefined {
  if (!data || typeof data !== 'object' || Array.isArray(data)) return undefined;
  return data as AdminValidationErrors;
}

async function parseResponse<T>(response: Response): Promise<T> {
  const body = await response.json().catch(() => ({}));

  if (!response.ok || body.status === 'error') {
    throw new AdminApiError(
      body.message || 'خطا در ارتباط با سرور',
      getValidationErrors(body.data),
    );
  }

  return body as T;
}

export function getCategoryImageUrl(image: string | null | undefined): string | null {
  if (!image) return null;
  if (/^https?:\/\//i.test(image)) return image;
  return `${API_ORIGIN}/${image.replace(/^\/+/, '')}`;
}

export async function getCategories(page = 1): Promise<AdminCategoriesEnvelope> {
  const response = await fetch(`${CATEGORIES_ENDPOINT}?page=${page}`, {
    cache: 'no-store',
  });
  return parseResponse<AdminCategoriesEnvelope>(response);
}

export async function getAllCategories(): Promise<AdminCategory[]> {
  const firstPage = await getCategories(1);
  const remainingPages = await Promise.all(
    Array.from(
      { length: Math.max(0, firstPage.data.last_page - 1) },
      (_, index) => getCategories(index + 2),
    ),
  );

  return [firstPage, ...remainingPages].flatMap((result) => result.data.data);
}

function buildFormData(payload: AdminCategoryPayload): FormData {
  const formData = new FormData();

  formData.append('name', payload.name);
  formData.append('slug', payload.slug);
  formData.append('description', payload.description ?? '');
  formData.append('is_active', payload.is_active ? '1' : '0');
  formData.append('sort_order', String(payload.sort_order ?? 0));

  // وقتی والد خالی باشد فرستاده نمیشود تا بک اند آنرا null ذخیره کند
  if (payload.parent_id != null) {
    formData.append('parent_id', String(payload.parent_id));
  }

  if (payload.image) {
    formData.append('image', payload.image);
  }

  return formData;
}

export async function createCategory(payload: AdminCategoryPayload): Promise<AdminMutationEnvelope> {
  const response = await fetch(CATEGORIES_ENDPOINT, {
    method: 'POST',
    body: buildFormData(payload),
  });
  return parseResponse<AdminMutationEnvelope>(response);
}

export async function updateCategory(
  id: number,
  payload: AdminCategoryPayload,
): Promise<AdminMutationEnvelope> {
  const formData = buildFormData(payload);
  // آپلود تصویر با multipart نیاز به method spoofing دارد
  formData.append('_method', 'PUT');

  const response = await fetch(`${CATEGORIES_ENDPOINT}/${id}`, {
    method: 'POST',
    body: formData,
  });
  return parseResponse<AdminMutationEnvelope>(response);
}

export async function deleteCategory(id: number): Promise<AdminMutationEnvelope> {
  const response = await fetch(`${CATEGORIES_ENDPOINT}/${id}`, {
    method: 'DELETE',
  });
  return parseResponse<AdminMutationEnvelope>(response);
}
