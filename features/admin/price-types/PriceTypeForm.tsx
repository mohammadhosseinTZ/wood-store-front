'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useForm, type Resolver } from 'react-hook-form';
import CrudModal from '@/components/admin/crud/CrudModal';
import { isServerApiError } from '@/lib/api-error';
import { AdminPriceTypeApiError } from '@/services/admin/price-types';
import type {
  AdminPriceType,
  AdminPriceTypePayload,
} from '@/types/admin/price-types';
import {
  PRICE_TYPE_FORM_FIELDS,
  priceTypeSchema,
  type PriceTypeFormValues,
} from './priceTypeSchema';
import styles from './styles.module.css';

type Props = {
  priceType: AdminPriceType | null;
  saving: boolean;
  onCancel: () => void;
  onSubmit: (payload: AdminPriceTypePayload) => Promise<void>;
};

export default function PriceTypeForm({
  priceType,
  saving,
  onCancel,
  onSubmit,
}: Props) {
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<PriceTypeFormValues>({
    resolver: zodResolver(priceTypeSchema) as Resolver<PriceTypeFormValues>,
    defaultValues: {
      title: priceType?.title ?? '',
    },
  });

  const submit = handleSubmit(async (values) => {
    try {
      await onSubmit({ title: values.title.trim() });
    } catch (error) {
      if (isServerApiError(error)) return;

      if (error instanceof AdminPriceTypeApiError && error.fields) {
        let hasFieldError = false;

        PRICE_TYPE_FORM_FIELDS.forEach((field) => {
          const message = error.fields?.[field]?.[0];
          if (message) {
            hasFieldError = true;
            setError(field, { type: 'server', message });
          }
        });

        if (hasFieldError) return;
      }

      setError('root', {
        message: error instanceof Error ? error.message : 'خطا در ذخیره نوع قیمت',
      });
    }
  });

  return (
    <CrudModal title={priceType ? 'ویرایش نوع قیمت' : 'نوع قیمت جدید'}>
      <form onSubmit={submit} noValidate>
        {errors.root?.message && (
          <p className={styles.formError} role="alert">{errors.root.message}</p>
        )}

        <div className={styles.field}>
          <label className={styles.label} htmlFor="price-type-title">عنوان *</label>
          <input
            className={styles.input}
            id="price-type-title"
            placeholder="مانند: قیمت همکاری، قیمت مصرف‌کننده"
            aria-invalid={Boolean(errors.title)}
            {...register('title')}
          />
          {errors.title?.message && (
            <span className={styles.fieldError}>{errors.title.message}</span>
          )}
        </div>

        <div className={styles.formActions}>
          <button className={styles.primaryButton} type="submit" disabled={saving}>
            {saving ? 'در حال ذخیره...' : priceType ? 'ذخیره تغییرات' : 'ایجاد نوع قیمت'}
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
