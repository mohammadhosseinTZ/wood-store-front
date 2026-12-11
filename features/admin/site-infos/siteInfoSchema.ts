import { z } from 'zod';

export const SITE_INFO_FIELD_LIMITS = {
  siteName: 255,
  address: 255,
  phone: 255,
  social: 255,
} as const;

export type SiteInfoFormValues = {
  site_name: string;
  address: string;
  phone_number_one: string;
  phone_number_two: string | null;
  phone_number_three: string | null;
  instagram: string;
  whatsapp: string;
  telegram: string;
};

export const SITE_INFO_FORM_FIELDS: (keyof SiteInfoFormValues)[] = [
  'site_name',
  'address',
  'phone_number_one',
  'phone_number_two',
  'phone_number_three',
  'instagram',
  'whatsapp',
  'telegram',
];

const requiredText = (label: string, max: number) =>
  z
    .string()
    .trim()
    .min(1, `${label} الزامی است.`)
    .max(max, `${label} حداکثر ${max.toLocaleString('fa-IR')} کاراکتر است.`);

const optionalPhone = z.preprocess(
  (value) => {
    if (typeof value !== 'string') return value;
    const trimmed = value.trim();
    return trimmed === '' ? null : trimmed;
  },
  z
    .string()
    .max(SITE_INFO_FIELD_LIMITS.phone, 'شماره تلفن حداکثر ۲۵۵ کاراکتر است.')
    .nullable(),
);

export const siteInfoSchema = z.object({
  site_name: requiredText('نام سایت', SITE_INFO_FIELD_LIMITS.siteName),
  address: requiredText('آدرس', SITE_INFO_FIELD_LIMITS.address),
  phone_number_one: requiredText('شماره تلفن اول', SITE_INFO_FIELD_LIMITS.phone),
  phone_number_two: optionalPhone,
  phone_number_three: optionalPhone,
  instagram: requiredText('اینستاگرام', SITE_INFO_FIELD_LIMITS.social),
  whatsapp: requiredText('واتساپ', SITE_INFO_FIELD_LIMITS.social),
  telegram: requiredText('تلگرام', SITE_INFO_FIELD_LIMITS.social),
});
