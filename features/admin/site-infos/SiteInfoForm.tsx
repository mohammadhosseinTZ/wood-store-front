'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useForm, type Resolver } from 'react-hook-form';
import CrudModal from '@/components/admin/crud/CrudModal';
import { isServerApiError } from '@/lib/api-error';
import { AdminSiteInfoApiError } from '@/services/admin/site-infos';
import type { SiteInfoPayload } from '@/types/admin/site-infos';
import {
  SITE_INFO_FIELD_LIMITS,
  SITE_INFO_FORM_FIELDS,
  siteInfoSchema,
  type SiteInfoFormValues,
} from './siteInfoSchema';
import styles from './styles.module.css';

type Props = {
  saving: boolean;
  onCancel: () => void;
  onSubmit: (payload: SiteInfoPayload) => Promise<void>;
};

export default function SiteInfoForm({ saving, onCancel, onSubmit }: Props) {
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<SiteInfoFormValues>({
    resolver: zodResolver(siteInfoSchema) as Resolver<SiteInfoFormValues>,
    defaultValues: {
      site_name: '',
      address: '',
      phone_number_one: '',
      phone_number_two: '',
      phone_number_three: '',
      instagram: null,
      whatsapp: null,
      telegram: null,
    },
  });

  const submit = handleSubmit(async (values) => {
    const payload: SiteInfoPayload = {
      site_name: values.site_name.trim(),
      address: values.address.trim(),
      phone_number_one: values.phone_number_one.trim(),
      phone_number_two: values.phone_number_two?.trim() || null,
      phone_number_three: values.phone_number_three?.trim() || null,
      instagram: values.instagram?.trim() || null,
      whatsapp: values.whatsapp?.trim() || null,
      telegram: values.telegram?.trim() || null,
    };

    try {
      await onSubmit(payload);
    } catch (error) {
      if (isServerApiError(error)) return;

      if (error instanceof AdminSiteInfoApiError && error.fields) {
        let hasFieldError = false;

        SITE_INFO_FORM_FIELDS.forEach((field) => {
          const message = error.fields?.[field]?.[0];
          if (message) {
            hasFieldError = true;
            setError(field, { type: 'server', message });
          }
        });

        if (hasFieldError) return;
      }

      setError('root', {
        message:
          error instanceof Error ? error.message : 'خطا در ذخیره اطلاعات سایت',
      });
    }
  });

  return (
    <CrudModal title="ثبت اطلاعات سایت" size="large">
      <form onSubmit={submit} noValidate>
        {errors.root?.message && (
          <p className={styles.formError} role="alert">
            {errors.root.message}
          </p>
        )}

        <div className={styles.formGrid}>
          <div className={styles.field}>
            <label className={styles.label} htmlFor="site-info-name">
              نام سایت *
            </label>
            <input
              className={styles.input}
              id="site-info-name"
              type="text"
              maxLength={SITE_INFO_FIELD_LIMITS.siteName}
              aria-invalid={Boolean(errors.site_name)}
              placeholder="مثال: صنایع چوبی تشکر"
              {...register('site_name')}
            />
            {errors.site_name?.message && (
              <span className={styles.fieldError}>{errors.site_name.message}</span>
            )}
          </div>

          <div className={`${styles.field} ${styles.fieldFull}`}>
            <label className={styles.label} htmlFor="site-info-address">
              آدرس *
            </label>
            <textarea
              className={styles.textarea}
              id="site-info-address"
              maxLength={SITE_INFO_FIELD_LIMITS.address}
              aria-invalid={Boolean(errors.address)}
              placeholder="آدرس کامل مجموعه"
              {...register('address')}
            />
            {errors.address?.message && (
              <span className={styles.fieldError}>{errors.address.message}</span>
            )}
          </div>

          <div className={styles.field}>
            <label className={styles.label} htmlFor="site-info-phone-one">
              شماره تلفن اول *
            </label>
            <input
              className={styles.input}
              id="site-info-phone-one"
              type="text"
              maxLength={SITE_INFO_FIELD_LIMITS.phone}
              aria-invalid={Boolean(errors.phone_number_one)}
              placeholder="۰۲۱ ۴۴۲۲۱۹۰۳"
              {...register('phone_number_one')}
            />
            {errors.phone_number_one?.message && (
              <span className={styles.fieldError}>
                {errors.phone_number_one.message}
              </span>
            )}
          </div>

          <div className={styles.field}>
            <label className={styles.label} htmlFor="site-info-phone-two">
              شماره تلفن دوم
            </label>
            <input
              className={styles.input}
              id="site-info-phone-two"
              type="text"
              maxLength={SITE_INFO_FIELD_LIMITS.phone}
              aria-invalid={Boolean(errors.phone_number_two)}
              placeholder="اختیاری"
              {...register('phone_number_two')}
            />
            {errors.phone_number_two?.message && (
              <span className={styles.fieldError}>
                {errors.phone_number_two.message}
              </span>
            )}
          </div>

          <div className={styles.field}>
            <label className={styles.label} htmlFor="site-info-phone-three">
              شماره تلفن سوم
            </label>
            <input
              className={styles.input}
              id="site-info-phone-three"
              type="text"
              maxLength={SITE_INFO_FIELD_LIMITS.phone}
              aria-invalid={Boolean(errors.phone_number_three)}
              placeholder="اختیاری"
              {...register('phone_number_three')}
            />
            {errors.phone_number_three?.message && (
              <span className={styles.fieldError}>
                {errors.phone_number_three.message}
              </span>
            )}
          </div>

          <div className={styles.field}>
            <label className={styles.label} htmlFor="site-info-instagram">
              اینستاگرام
            </label>
            <input
              className={styles.input}
              id="site-info-instagram"
              type="text"
              maxLength={SITE_INFO_FIELD_LIMITS.social}
              aria-invalid={Boolean(errors.instagram)}
              placeholder="نشانی یا شناسه اینستاگرام"
              {...register('instagram')}
            />
            {errors.instagram?.message && (
              <span className={styles.fieldError}>{errors.instagram.message}</span>
            )}
          </div>

          <div className={styles.field}>
            <label className={styles.label} htmlFor="site-info-whatsapp">
              واتساپ
            </label>
            <input
              className={styles.input}
              id="site-info-whatsapp"
              type="text"
              maxLength={SITE_INFO_FIELD_LIMITS.social}
              aria-invalid={Boolean(errors.whatsapp)}
              placeholder="شماره یا لینک واتساپ"
              {...register('whatsapp')}
            />
            {errors.whatsapp?.message && (
              <span className={styles.fieldError}>{errors.whatsapp.message}</span>
            )}
          </div>

          <div className={styles.field}>
            <label className={styles.label} htmlFor="site-info-telegram">
              تلگرام
            </label>
            <input
              className={styles.input}
              id="site-info-telegram"
              type="text"
              maxLength={SITE_INFO_FIELD_LIMITS.social}
              aria-invalid={Boolean(errors.telegram)}
              placeholder="نشانی یا شناسه تلگرام"
              {...register('telegram')}
            />
            {errors.telegram?.message && (
              <span className={styles.fieldError}>{errors.telegram.message}</span>
            )}
          </div>
        </div>

        <div className={styles.formActions}>
          <button className={styles.primaryButton} type="submit" disabled={saving}>
            {saving ? 'در حال ذخیره...' : 'ثبت اطلاعات'}
          </button>
          <button
            className={styles.secondaryButton}
            type="button"
            disabled={saving}
            onClick={onCancel}
          >
            انصراف
          </button>
        </div>
      </form>
    </CrudModal>
  );
}
