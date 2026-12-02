import { z } from 'zod';

export type PriceTypeFormValues = {
  title: string;
};

export const PRICE_TYPE_FORM_FIELDS: (keyof PriceTypeFormValues)[] = ['title'];

export const priceTypeSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, 'عنوان نوع قیمت الزامی است.')
    .max(255, 'عنوان نوع قیمت حداکثر ۲۵۵ کاراکتر است.'),
});
