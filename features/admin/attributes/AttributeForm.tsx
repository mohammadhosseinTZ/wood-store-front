'use client';

import { useState, type FormEvent } from 'react';
import CrudModal from '@/components/admin/crud/CrudModal';
import { AdminAttributeApiError } from '@/services/admin/attributes';
import type {
  AdminAttribute,
  AdminAttributePayload,
  AdminAttributeType,
  AdminAttributeValidationErrors,
} from '@/types/admin/attributes';
import styles from './styles.module.css';

const TYPE_OPTIONS: { value: AdminAttributeType; label: string }[] = [
  { value: 'select', label: 'انتخابی' },
  { value: 'text', label: 'متنی' },
  { value: 'number', label: 'عددی' },
  { value: 'boolean', label: 'بله/خیر' },
];

type Props = {
  attribute: AdminAttribute | null;
  saving: boolean;
  onCancel: () => void;
  onSubmit: (payload: AdminAttributePayload) => Promise<void>;
};

export default function AttributeForm({ attribute, saving, onCancel, onSubmit }: Props) {
  const [name, setName] = useState(attribute?.name ?? '');
  const [slug, setSlug] = useState(attribute?.slug ?? '');
  const [type, setType] = useState<AdminAttributeType>(attribute?.type ?? 'select');
  const [unit, setUnit] = useState(attribute?.unit ?? '');
  const [errors, setErrors] = useState<AdminAttributeValidationErrors>({});
  const [formError, setFormError] = useState('');

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setErrors({});
    setFormError('');

    try {
      await onSubmit({ name, slug, type, unit });
    } catch (error) {
      if (error instanceof AdminAttributeApiError && error.fields) {
        setErrors(error.fields);
      } else {
        setFormError(error instanceof Error ? error.message : 'خطا در ذخیره ویژگی');
      }
    }
  };

  const errorOf = (field: string) => errors[field]?.[0];

  return (
    <CrudModal
      title={attribute ? 'ویرایش ویژگی' : 'ویژگی جدید'}
      size="large"
    >
      <form onSubmit={handleSubmit}>
        {formError && <p className={styles.formError} role="alert">{formError}</p>}

        <div className={styles.formGrid}>
          <div className={styles.field}>
            <label className={styles.label} htmlFor="attribute-name">نام *</label>
            <input
              className={styles.input}
              id="attribute-name"
              required
              maxLength={255}
              value={name}
              onChange={(event) => setName(event.target.value)}
            />
            {errorOf('name') && <span className={styles.fieldError}>{errorOf('name')}</span>}
          </div>

          <div className={styles.field}>
            <label className={styles.label} htmlFor="attribute-slug">اسلاگ *</label>
            <input
              className={styles.input}
              id="attribute-slug"
              dir="ltr"
              required
              value={slug}
              onChange={(event) => setSlug(event.target.value)}
            />
            {errorOf('slug') && <span className={styles.fieldError}>{errorOf('slug')}</span>}
          </div>

          <div className={styles.field}>
            <label className={styles.label} htmlFor="attribute-type">نوع *</label>
            <select
              className={styles.select}
              id="attribute-type"
              required
              value={type}
              onChange={(event) => setType(event.target.value as AdminAttributeType)}
            >
              {TYPE_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>{option.label}</option>
              ))}
            </select>
            {errorOf('type') && <span className={styles.fieldError}>{errorOf('type')}</span>}
          </div>

          <div className={styles.field}>
            <label className={styles.label} htmlFor="attribute-unit">واحد</label>
            <input
              className={styles.input}
              id="attribute-unit"
              maxLength={50}
              value={unit}
              onChange={(event) => setUnit(event.target.value)}
            />
            {errorOf('unit') && <span className={styles.fieldError}>{errorOf('unit')}</span>}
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
