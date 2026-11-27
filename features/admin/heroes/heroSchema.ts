import { z } from 'zod';

export const HERO_FIELD_LIMITS = {
  title: 255,
  descriptionPartOne: 255,
  descriptionPartTwo: 1000,
} as const;

export const heroSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, 'عنوان الزامی است.')
    .max(HERO_FIELD_LIMITS.title, 'عنوان نباید بیشتر از ۲۵۵ کاراکتر باشد.'),
  description_part_one: z
    .string()
    .trim()
    .min(1, 'توضیح کوتاه الزامی است.')
    .max(
      HERO_FIELD_LIMITS.descriptionPartOne,
      'توضیح کوتاه نباید بیشتر از ۲۵۵ کاراکتر باشد.',
    ),
  description_part_two: z
    .string()
    .trim()
    .min(1, 'توضیح کامل الزامی است.')
    .max(
      HERO_FIELD_LIMITS.descriptionPartTwo,
      'توضیح کامل نباید بیشتر از ۱۰۰۰ کاراکتر باشد.',
    ),
});

export type HeroFormValues = z.infer<typeof heroSchema>;
