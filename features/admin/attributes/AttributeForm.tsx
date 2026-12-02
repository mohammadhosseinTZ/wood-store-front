'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useForm, type Resolver } from 'react-hook-form';
import CrudModal from '@/components/admin/crud/CrudModal';
import { isServerApiError } from '@/lib/api-error';
import { AdminAttributeApiError } from '@/services/admin/attributes';
import type {
  AdminAttribute,
  AdminAttributePayload,
  AdminAttributeType,
} from '@/types/admin/attributes';
import {
  ATTRIBUTE_FORM_FIELDS,
  ATTRIBUTE_TYPES,
  attributeSchema,
  type AttributeFormValues,
} from './attributeSchema';
import styles from './styles.module.css';

const TYPE_LABELS: Record<AdminAttributeType, string> = {
  select: 'انتخابی',
  text: 'متنی',
  number: 'عددی',
  boolean: 'بله/خیر',
};

type Props = {
  attribute: AdminAttribute | null;
  saving: boolean;
  onCancel: () => void;
  onSubmit: (payload: AdminAttributePayload) => Promise<void>;
};

export default function AttributeForm({ attribute, saving, onCancel, onSubmit }: Props) {
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<AttributeFormValues>({
    resolver: zodResolver(attributeSchema) as Resolver<AttributeFormValues>,
    defaultValues: {
      name: attribute?.name ?? '',
      slug: attribute?.slug ?? '',
      type: attribute?.type ?? 'select',
      unit: attribute?.unit ?? '',
    },
  });

  const submit = handleSubmit(async (values) => {
    const payload: AdminAttributePayload = {
      name: values.name.trim(),
      slug: values.slug.trim(),
      type: values.type,
      unit: values.unit.trim() || undefined,
    };

    try {
      await onSubmit(payload);
    } catch (error) {
      if (isServerApiError(error)) return;

      if (error instanceof AdminAttributeApiError && error.fields) {
        let hasFieldError = false;

        ATTRIBUTE_FORM_FIELDS.forEach((field) => {
          const message = error.fields?.[field]?.[0];
          if (message) {
            hasFieldError = true;
            setError(field, { type: 'server', message });
          }
        });

        if (hasFieldError) return;
      }

      setError('root', {
        message: error instanceof Error ? error.message : 'خطا در ذخیره ویژگی',
      });
    }
  });

  return (
    <CrudModal
      title={attribute ? 'ویرایش ویژگی' : 'ویژگی جدید'}
      size="large"
    >
      <form onSubmit={submit} noValidate>
        {errors.root?.message && (
          <p className={styles.formError} role="alert">{errors.root.message}</p>
        )}

        <div className={styles.formGrid}>
          <div className={styles.field}>
            <label className={styles.label} htmlFor="attribute-name">نام *</label>
            <input
              className={styles.input}
              id="attribute-name"
              aria-invalid={Boolean(errors.name)}
              {...register('name')}
            />
            {errors.name?.message && (
              <span className={styles.fieldError}>{errors.name.message}</span>
            )}
          </div>

          <div className={styles.field}>
            <label className={styles.label} htmlFor="attribute-slug">اسلاگ *</label>
            <input
              className={styles.input}
              id="attribute-slug"
              dir="ltr"
              aria-invalid={Boolean(errors.slug)}
              {...register('slug')}
            />
            {errors.slug?.message && (
              <span className={styles.fieldError}>{errors.slug.message}</span>
            )}
          </div>

          <div className={styles.field}>
            <label className={styles.label} htmlFor="attribute-type">نوع *</label>
            <select
              className={styles.select}
              id="attribute-type"
              aria-invalid={Boolean(errors.type)}
              {...register('type')}
            >
              {ATTRIBUTE_TYPES.map((type) => (
                <option key={type} value={type}>{TYPE_LABELS[type]}</option>
              ))}
            </select>
            {errors.type?.message && (
              <span className={styles.fieldError}>{errors.type.message}</span>
            )}
          </div>

          <div className={styles.field}>
            <label className={styles.label} htmlFor="attribute-unit">واحد</label>
            <input
              className={styles.input}
              id="attribute-unit"
              aria-invalid={Boolean(errors.unit)}
              {...register('unit')}
            />
            {errors.unit?.message && (
              <span className={styles.fieldError}>{errors.unit.message}</span>
            )}
          </div>
        </div>

        <div className={styles.formActions}>
          <button className={styles.primaryButton} type="submit" disabled={saving}>
            {saving ? 'در حال ذخیره...' : attribute ? 'ذخیره تغییرات' : 'ایجاد ویژگی'}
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
