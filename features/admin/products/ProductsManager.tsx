'use client';

import Link from 'next/link';
import { useEffect, useMemo, useState, type SetStateAction } from 'react';
import type { GridColDef } from '@mui/x-data-grid';
import CrudActions from '@/components/admin/crud/CrudActions';
import CrudModal from '@/components/admin/crud/CrudModal';
import AdminToast, {
  type AdminToastSeverity,
} from '@/components/admin/feedback/AdminToast';
import DynamicTable from '@/components/shares/table/DynamicTable';
import { isServerApiError } from '@/lib/api-error';
import { formatRowNumber, ROW_NUMBER_FIELD, withRowNumbers } from '@/lib/table';
import { getCategoryList } from '@/services/admin/categories';
import {
  AdminProductApiError,
  createProduct,
  deleteProduct,
  getProductImageUrl,
  getProducts,
  updateProduct,
} from '@/services/admin/products';
import type { AdminCategory } from '@/types/admin/categories';
import type {
  AdminProduct,
  AdminProductPayload,
  AdminProductsEnvelope,
} from '@/types/admin/products';
import ProductForm from './ProductForm';
import ProductAttributesModal from './ProductAttributesModal';
import ProductPricesModal from './ProductPricesModal';
import styles from './styles.module.css';

type ModalState =
  | { mode: 'create' }
  | { mode: 'edit'; product: AdminProduct }
  | null;

type ToastState = {
  message: string;
  severity: AdminToastSeverity;
};

export default function ProductsManager() {
  const [rows, setRows] = useState<AdminProduct[]>([]);
  const [categories, setCategories] = useState<AdminCategory[]>([]);
  const [page, setPage] = useState(0);
  const [pageSize, setPageSize] = useState(0);
  const [lastPage, setLastPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [reloadToken, setReloadToken] = useState(0);
  const [error, setError] = useState('');
  const [modal, setModal] = useState<ModalState>(null);
  const [pricingProduct, setPricingProduct] = useState<AdminProduct | null>(null);
  const [attributesProduct, setAttributesProduct] = useState<AdminProduct | null>(
    null,
  );
  const [deleting, setDeleting] = useState<AdminProduct | null>(null);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState<ToastState | null>(null);

  const showToast = (message: string, severity: AdminToastSeverity) => {
    setToast({ message, severity });
  };

  useEffect(() => {
    let cancelled = false;

    getProducts(page + 1)
      .then((response: AdminProductsEnvelope) => {
        if (cancelled) return;

        setRows(response.data.data);
        setPageSize(response.data.per_page);
        setLastPage(response.data.last_page);
        setError('');
      })
      .catch((loadError: unknown) => {
        if (cancelled || isServerApiError(loadError)) return;
        setError(
          loadError instanceof Error ? loadError.message : 'خطا در بارگذاری محصولات',
        );
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [page, reloadToken]);

  useEffect(() => {
    let cancelled = false;

    getCategoryList()
      .then((list) => {
        if (!cancelled) setCategories(list);
      })
      .catch(() => {
        // لیست دسته بندی ها در فرم استفاده می‌شود؛ خطای آن جداگانه نمایش داده می‌شود
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const reloadRows = () => {
    setLoading(true);
    setReloadToken((token) => token + 1);
  };

  const handlePageChange = (value: SetStateAction<number | string>) => {
    setLoading(true);
    setPage((current) => {
      const next = typeof value === 'function' ? value(current) : value;
      return Number(next);
    });
  };

  const handleSubmit = async (payload: AdminProductPayload) => {
    const isEditing = modal?.mode === 'edit';
    setSaving(true);
    try {
      if (isEditing) {
        await updateProduct(modal.product.id, payload);
        showToast('محصول با موفقیت ویرایش شد.', 'success');
      } else {
        await createProduct(payload);
        showToast('محصول جدید با موفقیت اضافه شد.', 'success');
      }

      setModal(null);

      if (!isEditing && page !== 0) {
        setLoading(true);
        setPage(0);
      } else {
        reloadRows();
      }
    } catch (saveError) {
      if (
        !isServerApiError(saveError) &&
        !(saveError instanceof AdminProductApiError && saveError.fields)
      ) {
        showToast(
          saveError instanceof Error ? saveError.message : 'خطا در ذخیره محصول',
          'error',
        );
      }
      throw saveError;
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleting) return;

    setSaving(true);
    try {
      await deleteProduct(deleting.id);
      setDeleting(null);
      showToast('محصول حذف شد.', 'success');

      if (rows.length === 1 && page > 0) {
        setLoading(true);
        setPage(page - 1);
      } else {
        reloadRows();
      }
    } catch (deleteError) {
      setDeleting(null);
      if (!isServerApiError(deleteError)) {
        showToast(
          deleteError instanceof Error ? deleteError.message : 'خطا در حذف محصول',
          'error',
        );
      }
    } finally {
      setSaving(false);
    }
  };

  const tableRows = useMemo(
    () => withRowNumbers(rows, page, pageSize),
    [rows, page, pageSize],
  );

  const columns = useMemo<GridColDef[]>(() => [
    {
      field: ROW_NUMBER_FIELD,
      headerName: 'شناسه',
      width: 80,
      sortable: false,
      renderCell: (params) => formatRowNumber(Number(params.value ?? 0)),
    },
    {
      field: 'image',
      headerName: 'تصویر',
      width: 90,
      sortable: false,
      renderCell: (params) => {
        const imageUrl = getProductImageUrl(params.value as string | null);
        return imageUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img className={styles.thumbnail} src={imageUrl} alt="تصویر محصول" />
        ) : (
          <span className={styles.noImage}>—</span>
        );
      },
    },
    { field: 'name', headerName: 'نام', flex: 1, minWidth: 160 },
    {
      field: 'sku',
      headerName: 'SKU',
      width: 130,
      renderCell: (params) => (
        <span dir="ltr">{params.value ? String(params.value) : '—'}</span>
      ),
    },
    {
      field: 'category_id',
      headerName: 'دسته بندی',
      width: 170,
      renderCell: (params) => {
        const product = params.row as AdminProduct;
        if (!product.category) return '—';
        return (
          <span className={styles.categoryCell}>
            <span>{product.category.name}</span>
            {product.category.parent && (
              <small className={styles.parentHint}>
                والد: {product.category.parent.name}
              </small>
            )}
          </span>
        );
      },
    },
    {
      field: 'status',
      headerName: 'وضعیت',
      width: 110,
      renderCell: (params) => (
        <span className={params.value ? styles.activeBadge : styles.inactiveBadge}>
          {params.value ? 'فعال' : 'غیرفعال'}
        </span>
      ),
    },
    {
      field: 'is_featured',
      headerName: 'ویژه',
      width: 100,
      renderCell: (params) => (
        <span className={params.value ? styles.featuredBadge : styles.normalBadge}>
          {params.value ? 'ویژه' : 'عادی'}
        </span>
      ),
    },
    {
      field: 'prices',
      headerName: 'قیمت',
      width: 110,
      sortable: false,
      filterable: false,
      renderCell: (params) => {
        const product = params.row as AdminProduct;
        return (
          <button
            type="button"
            className={styles.priceButton}
            title="تعیین قیمت"
            aria-label="تعیین قیمت"
            onClick={() => setPricingProduct(product)}
          >
            <span className="material-symbols-rounded" aria-hidden="true">
              payments
            </span>
            قیمت
          </button>
        );
      },
    },
    {
      field: 'attributes',
      headerName: 'ویژگی‌ها',
      width: 120,
      sortable: false,
      filterable: false,
      renderCell: (params) => {
        const product = params.row as AdminProduct;
        return (
          <button
            type="button"
            className={styles.attributeButton}
            title="ویژگی‌های محصول"
            aria-label="ویژگی‌های محصول"
            onClick={() => setAttributesProduct(product)}
          >
            <span className="material-symbols-rounded" aria-hidden="true">
              tune
            </span>
            ویژگی‌ها
          </button>
        );
      },
    },
    {
      field: 'images',
      headerName: 'تصاویر',
      width: 110,
      sortable: false,
      filterable: false,
      renderCell: (params) => {
        const product = params.row as AdminProduct;
        return (
          <Link
            className={styles.imageButton}
            href={`/admin/products/${product.id}/images`}
            title="تصاویر محصول"
            aria-label="تصاویر محصول"
          >
            <span className="material-symbols-rounded" aria-hidden="true">
              photo_library
            </span>
            تصاویر
          </Link>
        );
      },
    },
    {
      field: 'actions',
      headerName: 'عملیات',
      width: 130,
      sortable: false,
      filterable: false,
      renderCell: (params) => {
        const product = params.row as AdminProduct;
        return (
          <CrudActions
            onEdit={() => setModal({ mode: 'edit', product })}
            onDelete={() => setDeleting(product)}
          />
        );
      },
    },
  ], []);

  return (
    <section className={styles.wrapper}>
      <div className={styles.headerRow}>
        <div>
          <h1 className={styles.title}>محصولات</h1>
          <p className={styles.subtitle}>ایجاد، ویرایش و حذف محصولات فروشگاه</p>
        </div>
        <button
          type="button"
          className={styles.primaryButton}
          onClick={() => setModal({ mode: 'create' })}
        >
          <span className="material-symbols-rounded" aria-hidden="true">add</span>
          محصول جدید
        </button>
      </div>

      {error && <p className={styles.error} role="alert">{error}</p>}

      {loading ? (
        <p className={styles.loading}>در حال بارگذاری...</p>
      ) : (
        <DynamicTable
          columns={columns}
          rows={tableRows}
          paginateCount={lastPage}
          page={page}
          setPage={handlePageChange}
        />
      )}

      {modal && (
        <ProductForm
          key={modal.mode === 'edit' ? modal.product.id : 'create'}
          product={modal.mode === 'edit' ? modal.product : null}
          categories={categories}
          saving={saving}
          onCancel={() => setModal(null)}
          onSubmit={handleSubmit}
        />
      )}

      {pricingProduct && (
        <ProductPricesModal
          product={pricingProduct}
          onClose={() => setPricingProduct(null)}
        />
      )}

      {attributesProduct && (
        <ProductAttributesModal
          product={attributesProduct}
          onClose={() => setAttributesProduct(null)}
        />
      )}

      {deleting && (
        <CrudModal title="حذف محصول">
          <p className={styles.dialogText}>
            آیا از حذف «{deleting.name}» اطمینان دارید؟
          </p>
          <div className={styles.dialogActions}>
            <button
              type="button"
              className={styles.dangerButton}
              disabled={saving}
              onClick={() => void handleDelete()}
            >
              {saving ? 'در حال حذف...' : 'حذف'}
            </button>
            <button
              type="button"
              className={styles.secondaryButton}
              disabled={saving}
              onClick={() => setDeleting(null)}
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
