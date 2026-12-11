'use client';

import Link from 'next/link';
import { useEffect, useMemo, useRef, useState } from 'react';
import CrudModal from '@/components/admin/crud/CrudModal';
import AdminToast, {
  type AdminToastSeverity,
} from '@/components/admin/feedback/AdminToast';
import { isServerApiError } from '@/lib/api-error';
import {
  AdminProductImageApiError,
  PRODUCT_IMAGE_ACCEPT,
  deleteProductImage,
  getProductImageFieldError,
  getProductImageFileUrl,
  getProductWithImages,
  toProductImageList,
  uploadProductImages,
  validateProductImageFiles,
} from '@/services/admin/product-images';
import type {
  AdminProductImage,
  AdminProductWithImages,
} from '@/types/admin/product-images';
import styles from './styles.module.css';

type Props = {
  productId: number;
};

type ToastState = {
  message: string;
  severity: AdminToastSeverity;
};

type Preview = {
  file: File;
  url: string;
};

function fileKey(file: File): string {
  return `${file.name}-${file.size}-${file.lastModified}`;
}

export default function ProductImagesManager({ productId }: Props) {
  const [product, setProduct] = useState<AdminProductWithImages | null>(null);
  const [images, setImages] = useState<AdminProductImage[]>([]);
  const [loading, setLoading] = useState(true);
  const [reloadToken, setReloadToken] = useState(0);
  const [error, setError] = useState('');
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [uploadError, setUploadError] = useState('');
  const [uploading, setUploading] = useState(false);
  const [deletingImage, setDeletingImage] = useState<AdminProductImage | null>(
    null,
  );
  const [deleting, setDeleting] = useState(false);
  const [toast, setToast] = useState<ToastState | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const showToast = (message: string, severity: AdminToastSeverity) => {
    setToast({ message, severity });
  };

  useEffect(() => {
    let cancelled = false;

    getProductWithImages(productId)
      .then((result) => {
        if (cancelled) return;

        if (!result) {
          setProduct(null);
          setImages([]);
          setError('محصولی با این شناسه یافت نشد.');
          return;
        }

        setProduct(result);
        setImages(Array.isArray(result.images) ? result.images : []);
        setError('');
      })
      .catch((loadError: unknown) => {
        if (cancelled || isServerApiError(loadError)) return;
        setError(
          loadError instanceof Error
            ? loadError.message
            : 'خطا در بارگذاری تصاویر محصول',
        );
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [productId, reloadToken]);

  const previews = useMemo<Preview[]>(
    () =>
      selectedFiles.map((file) => ({
        file,
        url: URL.createObjectURL(file),
      })),
    [selectedFiles],
  );

  useEffect(
    () => () => {
      previews.forEach((preview) => URL.revokeObjectURL(preview.url));
    },
    [previews],
  );

  const imageCount = useMemo(
    () => images.length.toLocaleString('fa-IR'),
    [images.length],
  );

  const handleRetry = () => {
    setLoading(true);
    setError('');
    setReloadToken((token) => token + 1);
  };

  const addFiles = (files: File[]) => {
    setUploadError('');

    setSelectedFiles((current) => {
      const existingKeys = new Set(current.map(fileKey));
      const next = [...current];

      files.forEach((file) => {
        const key = fileKey(file);
        if (existingKeys.has(key)) return;
        existingKeys.add(key);
        next.push(file);
      });

      return next;
    });
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files ?? []);
    addFiles(files);
    // امکان انتخاب دوباره همان فایل را فراهم می‌کند.
    event.target.value = '';
  };

  const removeFile = (file: File) => {
    setSelectedFiles((current) => current.filter((item) => item !== file));
    setUploadError('');
  };

  const clearSelection = () => {
    setSelectedFiles([]);
    setUploadError('');
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleUpload = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const validationMessage = validateProductImageFiles(selectedFiles);
    if (validationMessage) {
      setUploadError(validationMessage);
      return;
    }

    setUploadError('');
    setUploading(true);

    try {
      const response = await uploadProductImages(productId, selectedFiles);
      const created = toProductImageList(response.data);

      setImages((current) => {
        const existingIds = new Set(current.map((image) => image.id));
        return [
          ...created.filter((image) => !existingIds.has(image.id)),
          ...current,
        ];
      });
      clearSelection();
      showToast('تصاویر با موفقیت آپلود شدند.', 'success');
    } catch (uploadFailure) {
      if (isServerApiError(uploadFailure)) return;

      if (
        uploadFailure instanceof AdminProductImageApiError &&
        uploadFailure.fields
      ) {
        const fieldMessage = getProductImageFieldError(uploadFailure.fields);
        if (fieldMessage) {
          setUploadError(fieldMessage);
          return;
        }
      }

      showToast(
        uploadFailure instanceof Error
          ? uploadFailure.message
          : 'خطا در آپلود تصاویر',
        'error',
      );
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async () => {
    if (!deletingImage) return;

    setDeleting(true);

    try {
      await deleteProductImage(deletingImage.id);
      setImages((current) =>
        current.filter((image) => image.id !== deletingImage.id),
      );
      setDeletingImage(null);
      showToast('تصویر حذف شد.', 'success');
    } catch (deleteFailure) {
      setDeletingImage(null);
      if (!isServerApiError(deleteFailure)) {
        showToast(
          deleteFailure instanceof Error
            ? deleteFailure.message
            : 'خطا در حذف تصویر',
          'error',
        );
      }
    } finally {
      setDeleting(false);
    }
  };

  return (
    <section className={styles.wrapper}>
      <div className={styles.headerRow}>
        <div>
          <Link className={styles.backLink} href="/admin/products">
            <span className="material-symbols-rounded" aria-hidden="true">
              arrow_forward
            </span>
            بازگشت به محصولات
          </Link>
          <h1 className={styles.title}>
            تصاویر محصول
            {product?.name ? ` «${product.name}»` : ''}
          </h1>
          <p className={styles.subtitle}>
            افزودن و حذف تصاویر گالری این محصول
          </p>
        </div>
      </div>

      {error && (
        <div className={styles.attributeErrorRow} role="alert">
          <p className={styles.error}>{error}</p>
          <button
            type="button"
            className={styles.secondaryButton}
            onClick={handleRetry}
          >
            تلاش مجدد
          </button>
        </div>
      )}

      {loading ? (
        <p className={styles.loading}>در حال بارگذاری...</p>
      ) : (
        !error && (
          <>
            <form className={styles.uploadPanel} onSubmit={handleUpload} noValidate>
              <div className={styles.uploadHeader}>
                <h2 className={styles.sectionTitle}>افزودن تصویر جدید</h2>
                <p className={styles.hint}>
                  فرمت‌های jpg، jpeg، png و webp؛ حداکثر ۵ مگابایت برای هر تصویر.
                </p>
              </div>

              <div className={styles.fileField}>
                <input
                  ref={fileInputRef}
                  className={styles.fileInput}
                  id="product-images"
                  type="file"
                  accept={PRODUCT_IMAGE_ACCEPT}
                  multiple
                  onChange={handleFileChange}
                />
                <label className={styles.fileLabel} htmlFor="product-images">
                  <span className="material-symbols-rounded" aria-hidden="true">
                    add_photo_alternate
                  </span>
                  انتخاب تصاویر
                </label>
                <span className={styles.hint}>
                  {selectedFiles.length === 0
                    ? 'می‌توانید چند تصویر را همزمان انتخاب کنید.'
                    : `${selectedFiles.length.toLocaleString('fa-IR')} تصویر انتخاب شده است.`}
                </span>
              </div>

              {uploadError && (
                <p className={styles.formError} role="alert">
                  {uploadError}
                </p>
              )}

              {previews.length > 0 && (
                <ul className={styles.previewGrid}>
                  {previews.map((preview) => (
                    <li className={styles.previewCard} key={preview.url}>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        className={styles.previewImage}
                        src={preview.url}
                        alt={preview.file.name}
                      />
                      <div className={styles.previewInfo}>
                        <span className={styles.previewName} title={preview.file.name}>
                          {preview.file.name}
                        </span>
                        <button
                          type="button"
                          className={styles.removePreviewButton}
                          disabled={uploading}
                          onClick={() => removeFile(preview.file)}
                        >
                          حذف
                        </button>
                      </div>
                    </li>
                  ))}
                </ul>
              )}

              <div className={styles.formActions}>
                <button
                  className={styles.primaryButton}
                  type="submit"
                  disabled={uploading || selectedFiles.length === 0}
                >
                  {uploading ? 'در حال آپلود...' : 'آپلود تصاویر'}
                </button>
                {selectedFiles.length > 0 && (
                  <button
                    className={styles.secondaryButton}
                    type="button"
                    disabled={uploading}
                    onClick={clearSelection}
                  >
                    پاک کردن انتخاب
                  </button>
                )}
              </div>
            </form>

            <div className={styles.galleryWrapper}>
              <div className={styles.galleryHeader}>
                <h2 className={styles.sectionTitle}>تصاویر ثبت‌شده</h2>
                <span className={styles.galleryCount}>{imageCount} تصویر</span>
              </div>

              {images.length === 0 ? (
                <p className={styles.emptyPrices}>
                  هنوز تصویری برای این محصول ثبت نشده است.
                </p>
              ) : (
                <ul className={styles.galleryGrid}>
                  {images.map((image, index) => {
                    const imageUrl = getProductImageFileUrl(image.image);

                    return (
                      <li className={styles.galleryCard} key={image.id}>
                        {imageUrl ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            className={styles.galleryImage}
                            src={imageUrl}
                            alt={`تصویر ${index + 1} محصول`}
                          />
                        ) : (
                          <div className={styles.galleryFallback}>—</div>
                        )}
                        <div className={styles.galleryActions}>
                          <span className={styles.galleryNumber}>
                            تصویر {(index + 1).toLocaleString('fa-IR')}
                          </span>
                          <button
                            type="button"
                            className={styles.removeImageButton}
                            title="حذف تصویر"
                            aria-label="حذف تصویر"
                            onClick={() => setDeletingImage(image)}
                          >
                            <span
                              className="material-symbols-rounded"
                              aria-hidden="true"
                            >
                              delete
                            </span>
                          </button>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          </>
        )
      )}

      {deletingImage && (
        <CrudModal title="حذف تصویر">
          <p className={styles.dialogText}>
            آیا از حذف این تصویر اطمینان دارید؟ این عمل قابل بازگشت نیست.
          </p>
          <div className={styles.dialogActions}>
            <button
              type="button"
              className={styles.dangerButton}
              disabled={deleting}
              onClick={() => void handleDelete()}
            >
              {deleting ? 'در حال حذف...' : 'حذف'}
            </button>
            <button
              type="button"
              className={styles.secondaryButton}
              disabled={deleting}
              onClick={() => setDeletingImage(null)}
            >
              انصراف
            </button>
          </div>
        </CrudModal>
      )}

      <AdminToast
        open={Boolean(toast)}
        message={toast?.message ?? ''}
        severity={toast?.severity ?? 'success'}
        onClose={() => setToast(null)}
      />
    </section>
  );
}
