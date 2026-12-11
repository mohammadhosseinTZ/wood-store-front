import {
  ApiRequestError,
  getApiErrorMessage,
  isApiErrorResponse,
  isServerErrorStatus,
  resolveApiStatus,
} from '@/lib/api-error';
import { API_BASE_URL } from '@/lib/config';
import type {
  AdminAttributesListEnvelope,
  AdminProductAttribute,
  AdminProductAttributeMutationEnvelope,
  AdminProductAttributePayload,
  AdminProductAttributesEnvelope,
  AdminProductAttributeValidationErrors,
} from '@/types/admin/product-attributes';

const ATTRIBUTES_ENDPOINT = `${API_BASE_URL}/attributes`;
const PRODUCT_ATTRIBUTES_ENDPOINT = `${API_BASE_URL}/productAttributes`;

export class AdminProductAttributeApiError extends ApiRequestError {
  fields?: AdminProductAttributeValidationErrors;

  constructor(
    message: string,
    fields?: AdminProductAttributeValidationErrors,
    isServerError = false,
  ) {
    super(message, isServerError);
    this.name = 'AdminProductAttributeApiError';
    this.fields = fields;
  }
}

function getValidationErrors(
  data: unknown,
): AdminProductAttributeValidationErrors | undefined {
  if (!data || typeof data !== 'object' || Array.isArray(data)) return undefined;
  return data as AdminProductAttributeValidationErrors;
}

async function parseResponse<T>(response: Response): Promise<T> {
  const body = await response.json().catch(() => ({}));

  if (isApiErrorResponse(response, body)) {
    const status = resolveApiStatus(response.status, body);
    throw new AdminProductAttributeApiError(
      getApiErrorMessage(body, 'خطا در ارتباط با سرور', response.status),
      getValidationErrors(body.data),
      isServerErrorStatus(status),
    );
  }

  return body as T;
}

/** لیست ویژگی‌ها همراه با گزینه‌های هر ویژگی. */
export async function getAttributesList(): Promise<AdminAttributesListEnvelope['data']> {
  const response = await fetch(`${ATTRIBUTES_ENDPOINT}/list`, {
    cache: 'no-store',
  });
  const body = await parseResponse<AdminAttributesListEnvelope>(response);
  return body.data;
}

type ProductAttributesPage = {
  items: AdminProductAttribute[];
  lastPage: number;
};

async function getProductAttributesPage(
  productId: number,
  page: number,
): Promise<ProductAttributesPage> {
  const response = await fetch(
    `${PRODUCT_ATTRIBUTES_ENDPOINT}?product_id=${productId}&page=${page}`,
    { cache: 'no-store' },
  );
  const body = await parseResponse<AdminProductAttributesEnvelope>(response);

  if (Array.isArray(body.data)) {
    return { items: body.data, lastPage: 1 };
  }

  return { items: body.data.data, lastPage: body.data.last_page };
}

/**
 * بک‌اند فعلی فیلتر product_id را اعمال نمی‌کند؛ برای اطمینان همه صفحات خوانده
 * و رکوردهای همین محصول فیلتر می‌شوند. اگر بعداً فیلتر اضافه شود هم درست کار می‌کند.
 */
export async function getProductAttributesForProduct(
  productId: number,
): Promise<AdminProductAttribute[]> {
  const firstPage = await getProductAttributesPage(productId, 1);

  const remainingPages = await Promise.all(
    Array.from({ length: Math.max(0, firstPage.lastPage - 1) }, (_, index) =>
      getProductAttributesPage(productId, index + 2),
    ),
  );

  return [firstPage, ...remainingPages]
    .flatMap((result) => result.items)
    .filter((item) => Number(item.product_id) === productId);
}

export async function createProductAttribute(
  payload: AdminProductAttributePayload,
): Promise<AdminProductAttributeMutationEnvelope> {
  const response = await fetch(PRODUCT_ATTRIBUTES_ENDPOINT, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  return parseResponse<AdminProductAttributeMutationEnvelope>(response);
}

export async function deleteProductAttribute(
  id: number,
): Promise<AdminProductAttributeMutationEnvelope> {
  const response = await fetch(`${PRODUCT_ATTRIBUTES_ENDPOINT}/${id}`, {
    method: 'DELETE',
  });
  return parseResponse<AdminProductAttributeMutationEnvelope>(response);
}
