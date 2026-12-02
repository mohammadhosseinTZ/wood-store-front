'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { Controller, useForm, type Resolver } from 'react-hook-form';
import CrudModal from '@/components/admin/crud/CrudModal';
import { isServerApiError } from '@/lib/api-error';
import { getProductImageUrl, AdminProductApiError } from '@/services/admin/products';
import type { AdminCategory } from '@/types/admin/categories';
import type {
  AdminProduct,
  AdminProductPayload,
} from '@/types/admin/products';
import {
  createProductSchema,
  getSelectedImage,
  PRODUCT_FORM_FIELDS,
  PRODUCT_IMAGE_ACCEPT,
  type ProductFormValues,
} from './productSchema';
import styles from './styles.module.css';

type Props = {
  product: AdminProduct | null;
  categories: AdminCategory[];
  saving: boolean;
  onCancel: () => void;
  onSubmit: (payload: AdminProductPayload) => Promise<void>;
};

type CategorySelectProps = {
  value: number | null;
  categories: AdminCategory[];
  invalid: boolean;
  onChange: (value: number) => void;
  onBlur: () => void;
};

/** ترتیب نمایش دسته بندی ها: هر والد بلافاصله بعد از آن فرزندانش می آیند. */
function orderCategories(categories: AdminCategory[]): AdminCategory[] {
  const ids = new Set(categories.map((category) => category.id));
  const childrenByParent = new Map<number, AdminCategory[]>();
  const roots: AdminCategory[] = [];

  categories.forEach((category) => {
    if (category.parent_id != null && ids.has(category.parent_id)) {
      const list = childrenByParent.get(category.parent_id) ?? [];
      list.push(category);
      childrenByParent.set(category.parent_id, list);
    } else {
      roots.push(category);
    }
  });

  return roots.flatMap((root) => [root, ...(childrenByParent.get(root.id) ?? [])]);
}

function CategorySelect({
  value,
  categories,
  invalid,
  onChange,
  onBlur,
}: CategorySelectProps) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const ordered = useMemo(() => orderCategories(categories), [categories]);
  const selected = ordered.find((category) => category.id === value) ?? null;

  useEffect(() => {
    if (!open) return;

    const handlePointerDown = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) {
        setOpen(false);
        onBlur();
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };

    document.addEventListener('pointerdown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [open, onBlur]);

  return (
    <div className={styles.categorySelect} ref={rootRef}>
      <button
        type="button"
        className={`${styles.selectTrigger} ${invalid ? styles.selectTriggerInvalid : ''}`}
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen((current) => !current)}
      >
        {selected ? (
          <span className={styles.selectedCategory}>
            <span>{selected.name}</span>
            {selected.parent ? (
              <small className={styles.parentHint}>والد: {selected.parent.name}</small>
            ) : (
              <small className={styles.rootHint}>بدون والد</small>
            )}
          </span>
        ) : (
          <span className={styles.selectPlaceholder}>انتخاب دسته بندی</span>
        )}
        <span className="material-symbols-rounded" aria-hidden="true">expand_more</span>
      </button>

      {open && (
        <ul className={styles.selectMenu} role="listbox">
          {ordered.map((category) => (
            <li key={category.id}>
              <button
                type="button"
                role="option"
                aria-selected={category.id === value}
                className={`${styles.selectOption} ${
                  category.id === value ? styles.selectOptionActive : ''
                }`}
                onClick={() => {
                  onChange(category.id);
                  setOpen(false);
                  onBlur();
                }}
              >
                <span className={styles.optionName}>{category.name}</span>
                {category.parent ? (
                  <small className={styles.parentHint}>والد: {category.parent.name}</small>
                ) : (
                  <small className={styles.rootHint}>بدون والد</small>
                )}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default function ProductForm({
  product,
  categories,
  saving,
  onCancel,
  onSubmit,
}: Props) {
  const isEditing = Boolean(product);
  const schema = useMemo(
    () => createProductSchema(categories.map((category) => category.id)),
    [categories],
  );

  const {
    register,
    control,
    handleSubmit,
    setError,
    watch,
    formState: { errors },
  } = useForm<ProductFormValues>({
    resolver: zodResolver(schema) as Resolver<ProductFormValues>,
    defaultValues: {
      name: product?.name ?? '',
      slug: product?.slug ?? '',
      description: product?.description ?? '',
      short_description: product?.short_description ?? '',
      sku: product?.sku ?? '',
      meta_title: product?.meta_title ?? '',
      meta_description: product?.meta_description ?? '',
      image: null,
      status: product ? Boolean(product.status) : true,
      is_featured: product ? Boolean(product.is_featured) : false,
      category_id: product?.category_id ?? null,
    },
  });

  const currentImage = getProductImageUrl(product?.image);
  const hasNewImage = Boolean(getSelectedImage(watch('image')));

  const submit = handleSubmit(async (values) => {
    const payload: AdminProductPayload = {
      name: values.name.trim(),
      slug: values.slug.trim(),
      description: values.description.trim(),
      short_description: values.short_description.trim(),
      sku: values.sku.trim(),
      meta_title: values.meta_title.trim(),
      meta_description: values.meta_description.trim(),
      image: values.image,
      status: values.status,
      is_featured: values.is_featured,
      category_id: values.category_id as number,
    };

    try {
      await onSubmit(payload);
    } catch (error) {
      if (isServerApiError(error)) return;

      if (error instanceof AdminProductApiError && error.fields) {
        let hasFieldError = false;

        PRODUCT_FORM_FIELDS.forEach((field) => {
          const message = error.fields?.[field]?.[0];
          if (message) {
            hasFieldError = true;
            setError(field, { type: 'server', message });
          }
        });

        if (hasFieldError) return;
      }

      setError('root', {
        message: error instanceof Error ? error.message : 'خطا در ذخیره محصول',
      });
    }
  });

  return (
    <CrudModal title={product ? 'ویرایش محصول' : 'محصول جدید'} size="large">
      <form onSubmit={submit} noValidate>
        {errors.root?.message && (
          <p className={styles.formError} role="alert">{errors.root.message}</p>
        )}

        <div className={styles.formGrid}>
          <div className={styles.field}>
            <label className={styles.label} htmlFor="product-name">نام *</label>
            <input
              className={styles.input}
              id="product-name"
              aria-invalid={Boolean(errors.name)}
              {...register('name')}
            />
            {errors.name?.message && (
              <span className={styles.fieldError}>{errors.name.message}</span>
            )}
          </div>

          <div className={styles.field}>
            <label className={styles.label} htmlFor="product-slug">اسلاگ *</label>
            <input
              className={styles.input}
              id="product-slug"
              dir="ltr"
              aria-invalid={Boolean(errors.slug)}
              {...register('slug')}
            />
            {errors.slug?.message && (
              <span className={styles.fieldError}>{errors.slug.message}</span>
            )}
          </div>

          <div className={`${styles.field} ${styles.fieldFull}`}>
            <label className={styles.label} htmlFor="product-category">دسته بندی *</label>
            <Controller
              control={control}
              name="category_id"
              render={({ field }) => (
                <CategorySelect
                  value={field.value}
                  categories={categories}
                  invalid={Boolean(errors.category_id)}
                  onChange={field.onChange}
                  onBlur={field.onBlur}
                />
              )}
            />
            {errors.category_id?.message && (
              <span className={styles.fieldError}>{errors.category_id.message}</span>
            )}
          </div>

          <div className={styles.field}>
            <label className={styles.label} htmlFor="product-sku">SKU</label>
            <input
              className={styles.input}
              id="product-sku"
              dir="ltr"
              aria-invalid={Boolean(errors.sku)}
              {...register('sku')}
            />
            {errors.sku?.message && (
              <span className={styles.fieldError}>{errors.sku.message}</span>
            )}
          </div>

          <div className={styles.field}>
            <label className={styles.label} htmlFor="product-meta-title">عنوان متا</label>
            <input
              className={styles.input}
              id="product-meta-title"
              aria-invalid={Boolean(errors.meta_title)}
              {...register('meta_title')}
            />
            {errors.meta_title?.message && (
              <span className={styles.fieldError}>{errors.meta_title.message}</span>
            )}
          </div>

          <div className={`${styles.field} ${styles.fieldFull}`}>
            <label className={styles.label} htmlFor="product-short-description">
              توضیح کوتاه
            </label>
            <input
              className={styles.input}
              id="product-short-description"
              aria-invalid={Boolean(errors.short_description)}
              {...register('short_description')}
            />
            {errors.short_description?.message && (
              <span className={styles.fieldError}>{errors.short_description.message}</span>
            )}
          </div>

          <div className={`${styles.field} ${styles.fieldFull}`}>
            <label className={styles.label} htmlFor="product-description">توضیحات *</label>
            <textarea
              className={styles.textarea}
              id="product-description"
              aria-invalid={Boolean(errors.description)}
              {...register('description')}
            />
            {errors.description?.message && (
              <span className={styles.fieldError}>{errors.description.message}</span>
            )}
          </div>

          <div className={`${styles.field} ${styles.fieldFull}`}>
            <label className={styles.label} htmlFor="product-meta-description">
              توضیحات متا
            </label>
            <textarea
              className={styles.textarea}
              id="product-meta-description"
              aria-invalid={Boolean(errors.meta_description)}
              {...register('meta_description')}
            />
            {errors.meta_description?.message && (
              <span className={styles.fieldError}>{errors.meta_description.message}</span>
            )}
          </div>

          <div className={`${styles.field} ${styles.fieldFull}`}>
            <label className={styles.label} htmlFor="product-image">
              تصویر (jpg, jpeg, png, webp، حداکثر ۲ مگابایت)
            </label>
            <input
              className={styles.input}
              id="product-image"
              type="file"
              accept={PRODUCT_IMAGE_ACCEPT}
              aria-invalid={Boolean(errors.image)}
              {...register('image')}
            />
            {errors.image?.message && (
              <span className={styles.fieldError}>{errors.image.message}</span>
            )}
            {currentImage && !hasNewImage && (
              <div className={styles.imagePreview}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={currentImage} alt="تصویر فعلی محصول" />
                <span>تصویر فعلی؛ در صورت تمایل تصویر دیگری انتخاب کنید.</span>
              </div>
            )}
          </div>

          <label className={styles.checkboxRow}>
            <input type="checkbox" {...register('status')} />
            فعال باشد
          </label>

          <label className={styles.checkboxRow}>
            <input type="checkbox" {...register('is_featured')} />
            محصول ویژه باشد
          </label>
        </div>

        <div className={styles.formActions}>
          <button className={styles.primaryButton} type="submit" disabled={saving}>
            {saving ? 'در حال ذخیره...' : isEditing ? 'ذخیره تغییرات' : 'ایجاد محصول'}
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
    </CrudModal>
  );
}
