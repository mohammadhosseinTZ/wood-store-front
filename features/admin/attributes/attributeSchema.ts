import { z } from 'zod';
import type { AdminAttributeType } from '@/types/admin/attributes';

export const ATTRIBUTE_TYPES: AdminAttributeType[] = ['select', 'text', 'number', 'boolean'];

export type AttributeFormValues = {
  name: string;
  slug: string;
  type: AdminAttributeType;
  unit: string;
};

export type AttributeOptionFormValues = {
  value: string;
};

export const ATTRIBUTE_FORM_FIELDS: (keyof AttributeFormValues)[] = [
  'name',
  'slug',
  'type',
  'unit',
];

export const ATTRIBUTE_OPTION_FORM_FIELDS: (keyof AttributeOptionFormValues)[] = ['value'];

export const attributeSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, 'نام ویژگی الزامی است.')
    .max(255, 'نام ویژگی حداکثر ۲۵۵ کاراکتر است.'),
  slug: z
    .string()
    .trim()
    .min(1, 'اسلاگ الزامی است.')
    .max(255, 'اسلاگ حداکثر ۲۵۵ کاراکتر است.')
    .regex(
      /^[a-zA-Z0-9][a-zA-Z0-9_-]*$/,
      'اسلاگ باید فقط شامل حروف انگلیسی، عدد، خط تیره و زیرخط باشد.',
    ),
  type: z.enum(['select', 'text', 'number', 'boolean'], {
    message: 'نوع ویژگی معتبر نیست.',
  }),
  unit: z.string().trim().max(50, 'واحد حداکثر ۵۰ کاراکتر است.'),
});

/**
 * گزینه‌های هر ویژگی باید یکتا باشند؛ مقایسه بدون حساسیت به حروف بزرگ و کوچک
 * انجام می‌شود تا با اعتبارسنجی سمت سرور هم‌خوان باشد.
 */
export function createAttributeOptionSchema(existingValues: string[] = []) {
  const takenValues = new Set(
    existingValues.map((value) => value.trim().toLocaleLowerCase('fa-IR')),
  );

  return z.object({
    value: z
      .string()
      .trim()
      .min(1, 'مقدار گزینه الزامی است.')
      .max(255, 'مقدار گزینه حداکثر ۲۵۵ کاراکتر است.')
      .refine(
        (value) => !takenValues.has(value.toLocaleLowerCase('fa-IR')),
        'این گزینه برای این ویژگی قبلاً ثبت شده است.',
      ),
  });
}
