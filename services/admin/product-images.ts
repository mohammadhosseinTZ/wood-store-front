import {
  ApiRequestError,
  getApiErrorMessage,
  isApiErrorResponse,
  isServerErrorStatus,
  resolveApiStatus,
} from '@/lib/api-error';
import { API_BASE_URL, API_ORIGIN } from '@/lib/config';
import type {
  AdminProductDetailsEnvelope,
  AdminProductImage,
  AdminProductImagesMutationEnvelope,
  AdminProductImageValidationErrors,
  AdminProductListEnvelope,
  AdminProductWithImages,
} from '@/types/admin/product-images';

const PRODUCTS_ENDPOINT = `${API_BASE_URL}/products`;
const PRODUCT_IMAGES_ENDPOINT = `${API_BASE_URL}/product-images`;

export const PRODUCT_IMAGE_MAX_SIZE = 5120 * 1024; // ۵ مگابایت
export const PRODUCT_IMAGE_ACCEPT =
  'image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp';
export const PRODUCT_IMAGE_ALLOWED_TYPES = [
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
];
const PRODUCT_IMAGE_ALLOWED_EXTENSIONS = ['jpg', 'jpeg', 'png', 'webp'];

export class AdminProductImageApiError extends ApiRequestError {
  fields?: AdminProductImageValidationErrors;

  constructor(
    message: string,
    fields?: AdminProductImageValidationErrors,
    isServerError = false,
  ) {
    super(message, isServerError);
    this.name = 'AdminProductImageApiError';
    this.fields = fields;
  }
}

function getValidationErrors(
  data: unknown,
): AdminProductImageValidationErrors | undefined {
  if (!data || typeof data !== 'object' || Array.isArray(data)) return undefined;
  return data as AdminProductImageValidationErrors;
}

async function parseResponse<T>(response: Response): Promise<T> {
  const body = await response.json().catch(() => ({}));

  if (isApiErrorResponse(response, body)) {
    const status = resolveApiStatus(response.status, body);
    throw new AdminProductImageApiError(
      getApiErrorMessage(body, 'خطا در ارتباط با سرور', response.status),
      getValidationErrors(body.data),
      isServerErrorStatus(status),
    );
  }

  return body as T;
}

export async function getProductDetails(
  productId: number,
): Promise<AdminProductDetailsEnvelope> {
  const response = await fetch(`${PRODUCTS_ENDPOINT}/${productId}`, {
    cache: 'no-store',
  });
  return parseResponse<AdminProductDetailsEnvelope>(response);
}

function getProductListPage(page: number): Promise<AdminProductListEnvelope> {
  return fetch(`${PRODUCTS_ENDPOINT}?page=${page}`, {
    cache: 'no-store',
  }).then((response) => parseResponse<AdminProductListEnvelope>(response));
}

/**
 * تصاویر محصول از لیست محصولات خوانده می‌شود؛ چون بک اند endpoint جداگانه‌ای
 * برای دریافت تصاویر یک محصول ندارد و رابطه `images` در پاسخ لیست قرار می‌گیرد.
 */
export async function getProductWithImages(
  productId: number,
): Promise<AdminProductWithImages | null> {
  const firstPage = await getProductListPage(1);
  const firstMatch = firstPage.data.data.find((item) => item.id === productId);

  if (firstMatch) return firstMatch;

  const lastPage = firstPage.data.last_page;

  if (lastPage <= 1) return null;

  const perPage =
    firstPage.data.per_page || firstPage.data.data.length || 10;
  const highestId = firstPage.data.data[0]?.id;
  const estimatedPage =
    highestId != null && productId < highestId
      ? Math.floor((highestId - productId) / perPage) + 1
      : 1;
  const startPage = Math.min(Math.max(estimatedPage, 1), lastPage);

  const findOnPage = async (page: number) => {
    const result =
      page === 1 ? firstPage : await getProductListPage(page);
    return result.data.data.find((item) => item.id === productId) ?? null;
  };

  if (startPage !== 1) {
    const startMatch = await findOnPage(startPage);
    if (startMatch) return startMatch;

    for (let page = startPage + 1; page <= lastPage; page += 1) {
      const result = await getProductListPage(page);
      const match = result.data.data.find((item) => item.id === productId);
      if (match) return match;

      const pageHighestId = result.data.data[0]?.id;
      if (pageHighestId == null || pageHighestId < productId) break;
    }

    for (let page = startPage - 1; page >= 2; page -= 1) {
      const result = await getProductListPage(page);
      const match = result.data.data.find((item) => item.id === productId);
      if (match) return match;

      const pageLowestId =
        result.data.data[result.data.data.length - 1]?.id;
      if (pageLowestId == null || pageLowestId > productId) break;
    }

    return null;
  }

  for (let page = 2; page <= lastPage; page += 1) {
    const result = await getProductListPage(page);
    const match = result.data.data.find((item) => item.id === productId);
    if (match) return match;

    const pageHighestId = result.data.data[0]?.id;
    if (pageHighestId == null || pageHighestId < productId) break;
  }

  return null;
}

export async function uploadProductImages(
  productId: number,
  files: File[],
): Promise<AdminProductImagesMutationEnvelope> {
  const formData = new FormData();

  formData.append('product_id', String(productId));
  files.forEach((file) => {
    formData.append('images[]', file);
  });

  const response = await fetch(`${PRODUCTS_ENDPOINT}/${productId}/images`, {
    method: 'POST',
    body: formData,
  });
  return parseResponse<AdminProductImagesMutationEnvelope>(response);
}

export async function deleteProductImage(
  imageId: number,
): Promise<AdminProductImagesMutationEnvelope> {
  const response = await fetch(`${PRODUCT_IMAGES_ENDPOINT}/${imageId}`, {
    method: 'DELETE',
  });
  return parseResponse<AdminProductImagesMutationEnvelope>(response);
}

export function getProductImageFileUrl(
  image: string | null | undefined,
): string | null {
  if (!image) return null;
  if (/^https?:\/\//i.test(image)) return image;
  return `${API_ORIGIN}/${image.replace(/^\/+/, '')}`;
}

export function isAllowedProductImage(file: File): boolean {
  const hasAllowedType =
    PRODUCT_IMAGE_ALLOWED_TYPES.includes(file.type) ||
    (file.type === '' &&
      PRODUCT_IMAGE_ALLOWED_EXTENSIONS.includes(
        file.name.split('.').pop()?.toLowerCase() ?? '',
      ));

  return hasAllowedType && file.size <= PRODUCT_IMAGE_MAX_SIZE;
}

export function validateProductImageFiles(files: File[]): string | null {
  if (files.length === 0) {
    return 'حداقل یک تصویر انتخاب کنید.';
  }

  const invalidType = files.find(
    (file) =>
      !PRODUCT_IMAGE_ALLOWED_TYPES.includes(file.type) &&
      !(
        file.type === '' &&
        PRODUCT_IMAGE_ALLOWED_EXTENSIONS.includes(
          file.name.split('.').pop()?.toLowerCase() ?? '',
        )
      ),
  );
  if (invalidType) {
    return `فرمت فایل «${invalidType.name}» مجاز نیست. فقط jpg، jpeg، png و webp.`;
  }

  const tooLarge = files.find((file) => file.size > PRODUCT_IMAGE_MAX_SIZE);
  if (tooLarge) {
    return `حجم فایل «${tooLarge.name}» بیشتر از ۵ مگابایت است.`;
  }

  return null;
}

export function getProductImageFieldError(
  fields: AdminProductImageValidationErrors | undefined,
): string | null {
  if (!fields) return null;

  if (fields.images?.[0]) return fields.images[0];

  const imageKey = Object.keys(fields).find((key) =>
    key.startsWith('images.'),
  );
  if (imageKey) return fields[imageKey]?.[0] ?? null;

  if (fields.product_id?.[0]) return fields.product_id[0];

  return null;
}

export function toProductImageList(
  data: AdminProductImagesMutationEnvelope['data'],
): AdminProductImage[] {
  if (Array.isArray(data)) return data as AdminProductImage[];
  if (data && typeof data === 'object' && 'id' in data) {
    return [data as AdminProductImage];
  }
  return [];
}
