'use client';

import { useMemo } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { Controller, useForm, type Resolver } from 'react-hook-form';
import { isServerApiError } from '@/lib/api-error';
import { AdminApiError, getCategoryImageUrl } from '@/services/admin/categories';
import type {
  AdminCategory,
  AdminCategoryPayload,
} from '@/types/admin/categories';
import {
  CATEGORY_FORM_FIELDS,
  CATEGORY_IMAGE_ACCEPT,
  createCategorySchema,
  getSelectedImage,
  type CategoryFormValues,
  updateCategorySchema,
} from './categorySchema';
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
  const isEditing = Boolean(category);
  const parentOptions = useMemo(
    () => categories.filter((item) => item.id !== category?.id),
    [categories, category?.id],
  );

  const schema = useMemo(() => {
    const context = {
      allowedParentIds: parentOptions.map((item) => item.id),
      takenSlugs: parentOptions.map((item) => item.slug),
    };
    return isEditing ? updateCategorySchema(context) : createCategorySchema(context);
  }, [isEditing, parentOptions]);

  const {
    register,
    control,
    handleSubmit,
    setError,
    watch,
    formState: { errors },
  } = useForm<CategoryFormValues>({
    resolver: zodResolver(schema) as Resolver<CategoryFormValues>,
    defaultValues: {
      name: category?.name ?? '',
      slug: category?.slug ?? '',
      parent_id: category?.parent_id ?? null,
      description: category?.description ?? '',
      image: null,
      is_active: category ? Boolean(category.is_active) : true,
      sort_order: category?.sort_order ?? 0,
    },
  });

  const currentImage = getCategoryImageUrl(category?.image);
  const hasNewImage = Boolean(getSelectedImage(watch('image')));

  const submit = handleSubmit(async (values) => {
    const payload: AdminCategoryPayload = {
      name: values.name.trim(),
      slug: values.slug.trim(),
      parent_id: values.parent_id,
      description: values.description?.trim() || null,
      image: values.image,
      is_active: values.is_active,
      sort_order: values.sort_order ?? 0,
    };

    try {
      await onSubmit(payload);
    } catch (error) {
      if (isServerApiError(error)) return;

      if (error instanceof AdminApiError && error.fields) {
        let hasFieldError = false;

        CATEGORY_FORM_FIELDS.forEach((field) => {
          const message = error.fields?.[field]?.[0];
          if (message) {
            hasFieldError = true;
            setError(field, { type: 'server', message });
          }
        });

        if (hasFieldError) return;
      }

      setError('root', {
        message: error instanceof Error ? error.message : 'خطا در ذخیره دسته بندی',
      });
    }
  });

  return (
    <div className={styles.overlay} role="dialog" aria-modal="true">
      <form className={styles.formDialog} onSubmit={submit} noValidate>
        <h2 className={styles.formTitle}>
          {category ? 'ویرایش دسته بندی' : 'دسته بندی جدید'}
        </h2>

        {errors.root?.message && (
          <p className={styles.formError} role="alert">{errors.root.message}</p>
        )}

        <div className={styles.formGrid}>
          <div className={styles.field}>
            <label className={styles.label} htmlFor="category-name">نام *</label>
            <input
              className={styles.input}
              id="category-name"
              aria-invalid={Boolean(errors.name)}
              {...register('name')}
            />
            {errors.name?.message && (
              <span className={styles.fieldError}>{errors.name.message}</span>
            )}
          </div>

          <div className={styles.field}>
            <label className={styles.label} htmlFor="category-slug">اسلاگ *</label>
            <input
              className={styles.input}
              id="category-slug"
              dir="ltr"
              aria-invalid={Boolean(errors.slug)}
              {...register('slug')}
            />
            {errors.slug?.message && (
              <span className={styles.fieldError}>{errors.slug.message}</span>
            )}
          </div>

          <div className={styles.field}>
            <label className={styles.label} htmlFor="category-parent">دسته والد</label>
            <Controller
              control={control}
              name="parent_id"
              render={({ field }) => (
                <select
                  className={styles.select}
                  id="category-parent"
                  value={field.value ?? ''}
                  onChange={(event) =>
                    field.onChange(event.target.value === '' ? null : Number(event.target.value))
                  }
                  onBlur={field.onBlur}
                  ref={field.ref}
                >
                  <option value="">بدون والد</option>
                  {parentOptions.map((item) => (
                    <option key={item.id} value={item.id}>{item.name}</option>
                  ))}
                </select>
              )}
            />
            {errors.parent_id?.message && (
              <span className={styles.fieldError}>{errors.parent_id.message}</span>
            )}
          </div>

          <div className={styles.field}>
            <label className={styles.label} htmlFor="category-sort">ترتیب</label>
            <input
              className={styles.input}
              id="category-sort"
              type="number"
              aria-invalid={Boolean(errors.sort_order)}
              {...register('sort_order')}
            />
            {errors.sort_order?.message && (
              <span className={styles.fieldError}>{errors.sort_order.message}</span>
            )}
          </div>

          <div className={`${styles.field} ${styles.fieldFull}`}>
            <label className={styles.label} htmlFor="category-description">توضیحات</label>
            <textarea
              className={styles.textarea}
              id="category-description"
              aria-invalid={Boolean(errors.description)}
              {...register('description')}
            />
            {errors.description?.message && (
              <span className={styles.fieldError}>{errors.description.message}</span>
            )}
          </div>

          <div className={`${styles.field} ${styles.fieldFull}`}>
            <label className={styles.label} htmlFor="category-image">
              {isEditing ? 'تصویر (jpg, jpeg, png, webp)' : 'تصویر * (jpg, jpeg, png, webp)'}
            </label>
            <input
              className={styles.input}
              id="category-image"
              type="file"
              accept={CATEGORY_IMAGE_ACCEPT}
              aria-invalid={Boolean(errors.image)}
              {...register('image')}
            />
            {errors.image?.message && (
              <span className={styles.fieldError}>{errors.image.message}</span>
            )}
            {currentImage && !hasNewImage && (
              <div className={styles.imagePreview}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={currentImage} alt="تصویر فعلی دسته بندی" />
                <span>تصویر فعلی؛ در صورت تمایل تصویر دیگری انتخاب کنید.</span>
              </div>
            )}
          </div>

          <label className={`${styles.checkboxRow} ${styles.fieldFull}`}>
            <input type="checkbox" {...register('is_active')} />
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
