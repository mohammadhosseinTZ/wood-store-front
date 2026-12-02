'use client';

import { useMemo } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm, type Resolver } from 'react-hook-form';
import CrudModal from '@/components/admin/crud/CrudModal';
import { isServerApiError } from '@/lib/api-error';
import { AdminAttributeApiError } from '@/services/admin/attributes';
import type {
  AdminAttributeOption,
  AdminAttributeOptionPayload,
} from '@/types/admin/attributes';
import {
  createAttributeOptionSchema,
  type AttributeOptionFormValues,
} from './attributeSchema';
import styles from './styles.module.css';

type Props = {
  option: AdminAttributeOption | null;
  attributeName: string;
  existingValues: string[];
  saving: boolean;
  onCancel: () => void;
  onSubmit: (payload: AdminAttributeOptionPayload) => Promise<void>;
};

export default function AttributeOptionForm({
  option,
  attributeName,
  existingValues,
  saving,
  onCancel,
  onSubmit,
}: Props) {
  const schema = useMemo(
    () => createAttributeOptionSchema(existingValues),
    [existingValues],
  );

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<AttributeOptionFormValues>({
    resolver: zodResolver(schema) as Resolver<AttributeOptionFormValues>,
    defaultValues: {
      value: option?.value ?? '',
    },
  });

  const submit = handleSubmit(async (values) => {
    try {
      await onSubmit({ value: values.value.trim() });
    } catch (error) {
      if (isServerApiError(error)) return;

      if (error instanceof AdminAttributeApiError) {
        const message = error.fields?.value?.[0];
        if (message) {
          setError('value', { type: 'server', message });
          return;
        }
      }

      setError('root', {
        message: error instanceof Error ? error.message : 'خطا در ذخیره گزینه',
      });
    }
  });

  return (
    <CrudModal title={option ? 'ویرایش گزینه' : 'گزینه جدید'}>
      <form onSubmit={submit} noValidate>
        <p className={styles.formHint}>
          ویژگی: <strong>{attributeName}</strong>
        </p>

        {errors.root?.message && (
          <p className={styles.formError} role="alert">{errors.root.message}</p>
        )}

        <div className={styles.field}>
          <label className={styles.label} htmlFor="attribute-option-value">مقدار گزینه *</label>
          <input
            className={styles.input}
            id="attribute-option-value"
            placeholder="مانند: سفید، مشکی، ۸، ۱۶"
            aria-invalid={Boolean(errors.value)}
            {...register('value')}
          />
          {errors.value?.message && (
            <span className={styles.fieldError}>{errors.value.message}</span>
          )}
        </div>

        <div className={styles.formActions}>
          <button className={styles.primaryButton} type="submit" disabled={saving}>
            {saving ? 'در حال ذخیره...' : option ? 'ذخیره تغییرات' : 'افزودن گزینه'}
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
