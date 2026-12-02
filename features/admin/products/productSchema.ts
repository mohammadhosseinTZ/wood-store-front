import { z } from 'zod';

export const PRODUCT_IMAGE_MAX_SIZE = 2048 * 1024; // 2048 کیلوبایت
export const PRODUCT_IMAGE_ACCEPT = 'image/jpeg,image/png,image/webp';

const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const IMAGE_ERROR_MESSAGE = 'تصویر باید jpg، jpeg، png یا webp و حداکثر ۲ مگابایت باشد.';

export type ProductFormValues = {
  name: string;
  slug: string;
  description: string;
  short_description: string;
  sku: string;
  meta_title: string;
  meta_description: string;
  image: File | null;
  status: boolean;
  is_featured: boolean;
  category_id: number | null;
};

export const PRODUCT_FORM_FIELDS: (keyof ProductFormValues)[] = [
  'name',
  'slug',
  'description',
  'short_description',
  'sku',
  'meta_title',
  'meta_description',
  'image',
  'status',
  'is_featured',
  'category_id',
];

function isFileLike(value: unknown): value is File {
  if (typeof value !== 'object' || value === null) return false;
  const file = value as Partial<File>;
  return (
    typeof file.name === 'string' &&
    typeof file.size === 'number' &&
    typeof file.type === 'string'
  );
}

function isFileListLike(value: unknown): value is FileList {
  if (typeof value !== 'object' || value === null) return false;
  const list = value as Partial<FileList>;
  return typeof list.length === 'number' && typeof list.item === 'function';
}

/** react-hook-form مقدار input فایل را FileList میدهد؛ آنرا به File تبدیل میکند. */
export function getSelectedImage(value: unknown): File | null {
  if (isFileListLike(value)) return value.item(0) ?? null;
  if (isFileLike(value)) return value;
  return null;
}

function isValidImage(value: unknown): boolean {
  return (
    isFileLike(value) &&
    ALLOWED_IMAGE_TYPES.includes(value.type) &&
    value.size <= PRODUCT_IMAGE_MAX_SIZE
  );
}

const imageSchema = z.preprocess(
  getSelectedImage,
  z.custom<File>(isValidImage, IMAGE_ERROR_MESSAGE).nullable(),
);

const optionalText = z.preprocess(
  (value) => (value === '' || value === undefined ? '' : value),
  z.string().trim(),
);

export function createProductSchema(allowedCategoryIds: number[]) {
  return z.object({
    name: z
      .string()
      .trim()
      .min(1, 'نام محصول الزامی است.')
      .max(255, 'نام محصول حداکثر ۲۵۵ کاراکتر است.'),
    slug: z
      .string()
      .trim()
      .min(1, 'اسلاگ الزامی است.')
      .max(255, 'اسلاگ حداکثر ۲۵۵ کاراکتر است.'),
    description: z.string().trim().min(1, 'توضیحات الزامی است.'),
    short_description: optionalText.pipe(
      z.string().max(255, 'توضیح کوتاه حداکثر ۲۵۵ کاراکتر است.'),
    ),
    sku: optionalText.pipe(z.string().max(255, 'SKU حداکثر ۲۵۵ کاراکتر است.')),
    meta_title: optionalText.pipe(
      z.string().max(255, 'عنوان متا حداکثر ۲۵۵ کاراکتر است.'),
    ),
    meta_description: optionalText,
    image: imageSchema,
    status: z.boolean(),
    is_featured: z.boolean(),
    category_id: z.preprocess(
      (value) => {
        if (value === '' || value === null || value === undefined) return null;
        const parsed = typeof value === 'number' ? value : Number(value);
        return Number.isNaN(parsed) ? value : parsed;
      },
      z
        .number()
        .int('دسته بندی نامعتبر است.')
        .positive('دسته بندی نامعتبر است.')
        .nullable()
        .refine(
          (value) => value != null && allowedCategoryIds.includes(value),
          'انتخاب دسته بندی الزامی است.',
        ),
    ),
  });
}
