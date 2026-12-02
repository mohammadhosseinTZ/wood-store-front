import { z } from 'zod';

export const CATEGORY_IMAGE_MAX_SIZE = 2048 * 1024; // 2048 کیلوبایت
export const CATEGORY_IMAGE_ACCEPT = 'image/jpeg,image/png,image/webp';

const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const IMAGE_ERROR_MESSAGE = 'تصویر باید jpg، jpeg، png یا webp و حداکثر ۲ مگابایت باشد.';

type CategorySchemaContext = {
  allowedParentIds?: number[];
  takenSlugs?: string[];
};

export type CategoryFormValues = {
  name: string;
  slug: string;
  parent_id: number | null;
  description: string | null;
  image: File | null;
  is_active: boolean;
  sort_order: number | null;
};

export const CATEGORY_FORM_FIELDS: (keyof CategoryFormValues)[] = [
  'name',
  'slug',
  'parent_id',
  'description',
  'image',
  'is_active',
  'sort_order',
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
    value.size <= CATEGORY_IMAGE_MAX_SIZE
  );
}

const optionalNumber = z.preprocess(
  (value) => {
    if (value === '' || value === null || value === undefined) return null;
    const parsed = typeof value === 'number' ? value : Number(value);
    return Number.isNaN(parsed) ? value : parsed;
  },
  z.number().int('باید عدد صحیح باشد.').nullable(),
);

const imageSchema = z.preprocess(
  getSelectedImage,
  z.custom<File>(isValidImage, IMAGE_ERROR_MESSAGE).nullable(),
);

function buildBaseSchema(context: CategorySchemaContext) {
  let parentIdSchema = optionalNumber.refine(
    (value) => value === null || value > 0,
    'دسته والد نامعتبر است.',
  );

  if (context.allowedParentIds) {
    const allowed = context.allowedParentIds;
    parentIdSchema = parentIdSchema.refine(
      (value) => value === null || allowed.includes(value),
      'دسته والد انتخابشده معتبر نیست.',
    );
  }

  let slugSchema = z.string().trim().min(1, 'اسلاگ الزامی است.');

  if (context.takenSlugs) {
    const taken = context.takenSlugs;
    slugSchema = slugSchema.refine(
      (value) => !taken.includes(value),
      'این اسلاگ قبلاً استفاده شده است.',
    );
  }

  return z.object({
    name: z.string().trim().min(1, 'نام الزامی است.'),
    slug: slugSchema,
    parent_id: parentIdSchema,
    description: z.preprocess(
      (value) => (value === '' || value === undefined ? null : value),
      z.string().nullable(),
    ),
    image: imageSchema,
    is_active: z.boolean(),
    sort_order: optionalNumber,
  });
}

/** ایجاد: تصویر الزامی است. یکتایی slug و 존재 والد توسط سرور هم بررسی میشود. */
export function createCategorySchema(context: CategorySchemaContext = {}) {
  return buildBaseSchema(context).superRefine((values, ctx) => {
    if (!values.image) {
      ctx.addIssue({
        code: 'custom',
        path: ['image'],
        message: 'انتخاب تصویر الزامی است.',
      });
    }
  });
}

/** ویرایش: تصویر اختیاری است و slug مربوط به همین ردیف تکراری محسوب نمیشود. */
export function updateCategorySchema(context: CategorySchemaContext = {}) {
  return buildBaseSchema(context);
}
