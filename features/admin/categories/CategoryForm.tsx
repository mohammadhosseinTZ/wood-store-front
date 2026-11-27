'use client';

import { useState, type FormEvent } from 'react';
import { AdminApiError, getCategoryImageUrl } from '@/services/admin/categories';
import type {
  AdminCategory,
  AdminCategoryPayload,
  AdminValidationErrors,
} from '@/types/admin/categories';
import styles from './styles.module.css';

type Props = {
  category: AdminCategory | null;
  categories: AdminCategory[];
  saving: boolean;
  onCancel: () => void;
  onSubmit: (payload: AdminCategoryPayload) => Promise<void>;
};

export default function CategoryForm({
  category,
  categories,
  saving,
  onCancel,
  onSubmit,
}: Props) {
  const [name, setName] = useState(category?.name ?? '');
  const [slug, setSlug] = useState(category?.slug ?? '');
  const [parentId, setParentId] = useState(
    category?.parent_id ? String(category.parent_id) : '',
  );
  const [description, setDescription] = useState(category?.description ?? '');
  const [image, setImage] = useState<File | null>(null);
  const [isActive, setIsActive] = useState(category ? Boolean(category.is_active) : true);
  const [sortOrder, setSortOrder] = useState(String(category?.sort_order ?? 0));
  const [errors, setErrors] = useState<AdminValidationErrors>({});
  const [formError, setFormError] = useState('');

  const currentImage = getCategoryImageUrl(category?.image);
  const parentOptions = categories.filter((item) => item.id !== category?.id);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setErrors({});
    setFormError('');

    const payload: AdminCategoryPayload = {
      name,
      slug,
      parent_id: parentId ? Number(parentId) : null,
      description,
      image,
      is_active: isActive,
      sort_order: Number(sortOrder) || 0,
    };

    try {
      await onSubmit(payload);
    } catch (error) {
      if (error instanceof AdminApiError && error.fields) {
        setErrors(error.fields);
      } else {
        setFormError(error instanceof Error ? error.message : 'خطا در ذخیره دسته بندی');
      }
    }
  };

  const errorOf = (field: string) => errors[field]?.[0];

  return (
    <div className={styles.overlay} role="dialog" aria-modal="true">
      <form className={styles.formDialog} onSubmit={handleSubmit}>
        <h2 className={styles.formTitle}>
          {category ? 'ویرایش دسته بندی' : 'دسته بندی جدید'}
        </h2>

        {formError && <p className={styles.formError} role="alert">{formError}</p>}

        <div className={styles.formGrid}>
          <div className={styles.field}>
            <label className={styles.label} htmlFor="category-name">نام *</label>
            <input
              className={styles.input}
              id="category-name"
              required
              value={name}
              onChange={(event) => setName(event.target.value)}
            />
            {errorOf('name') && <span className={styles.fieldError}>{errorOf('name')}</span>}
          </div>

          <div className={styles.field}>
            <label className={styles.label} htmlFor="category-slug">اسلاگ *</label>
            <input
              className={styles.input}
              id="category-slug"
              dir="ltr"
              required
              value={slug}
              onChange={(event) => setSlug(event.target.value)}
            />
            {errorOf('slug') && <span className={styles.fieldError}>{errorOf('slug')}</span>}
          </div>

          <div className={styles.field}>
            <label className={styles.label} htmlFor="category-parent">دسته والد</label>
            <select
              className={styles.select}
              id="category-parent"
              value={parentId}
              onChange={(event) => setParentId(event.target.value)}
            >
              <option value="">بدون والد</option>
              {parentOptions.map((item) => (
                <option key={item.id} value={item.id}>{item.name}</option>
              ))}
            </select>
            {errorOf('parent_id') && <span className={styles.fieldError}>{errorOf('parent_id')}</span>}
          </div>

          <div className={styles.field}>
            <label className={styles.label} htmlFor="category-sort">ترتیب</label>
            <input
              className={styles.input}
              id="category-sort"
              type="number"
              value={sortOrder}
              onChange={(event) => setSortOrder(event.target.value)}
            />
            {errorOf('sort_order') && <span className={styles.fieldError}>{errorOf('sort_order')}</span>}
          </div>

          <div className={`${styles.field} ${styles.fieldFull}`}>
            <label className={styles.label} htmlFor="category-description">توضیحات</label>
            <textarea
              className={styles.textarea}
              id="category-description"
              value={description}
              onChange={(event) => setDescription(event.target.value)}
            />
            {errorOf('description') && <span className={styles.fieldError}>{errorOf('description')}</span>}
          </div>

          <div className={`${styles.field} ${styles.fieldFull}`}>
            <label className={styles.label} htmlFor="category-image">تصویر (jpg, jpeg, png, webp)</label>
            <input
              className={styles.input}
              id="category-image"
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={(event) => setImage(event.target.files?.[0] ?? null)}
            />
            {errorOf('image') && <span className={styles.fieldError}>{errorOf('image')}</span>}
            {currentImage && !image && (
              <div className={styles.imagePreview}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={currentImage} alt="تصویر فعلی دسته بندی" />
                <span>تصویر فعلی؛ در صورت تمایل تصویر دیگری انتخاب کنید.</span>
              </div>
            )}
          </div>

          <label className={`${styles.checkboxRow} ${styles.fieldFull}`}>
            <input
              type="checkbox"
              checked={isActive}
              onChange={(event) => setIsActive(event.target.checked)}
            />
            فعال باشد
          </label>
        </div>

        <div className={styles.formActions}>
          <button
            className={styles.primaryButton}
            type="submit"
            disabled={saving}
          >
            {saving ? 'در حال ذخیره...' : category ? 'ذخیره تغییرات' : 'ایجاد دسته بندی'}
          </button>
          <button
            className={styles.secondaryButton}
            type="button"
            onClick={onCancel}
            disabled={saving}
          >
            انصراف
          </button>
        </div>
      </form>
    </div>
  );
}
