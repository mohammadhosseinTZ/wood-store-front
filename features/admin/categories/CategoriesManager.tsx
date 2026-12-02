'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import type { GridColDef } from '@mui/x-data-grid';
import DynamicTable from '@/components/shares/table/DynamicTable';
import AdminToast, {
  type AdminToastSeverity,
} from '@/components/admin/feedback/AdminToast';
import { isServerApiError } from '@/lib/api-error';
import {
  formatRowNumber,
  ROW_NUMBER_FIELD,
  withRowNumbers,
} from '@/lib/table';
import {
  AdminApiError,
  createCategory,
  deleteCategory,
  getAllCategories,
  getCategories,
  updateCategory,
} from '@/services/admin/categories';
import type {
  AdminCategoriesEnvelope,
  AdminCategory,
  AdminCategoryPayload,
} from '@/types/admin/categories';
import CategoryActions from './CategoryActions';
import CategoryForm from './CategoryForm';
import styles from './styles.module.css';

type ModalState =
  | { mode: 'create' }
  | { mode: 'edit'; category: AdminCategory }
  | null;

type ToastState = {
  message: string;
  severity: AdminToastSeverity;
};

export default function CategoriesManager() {
  const [rows, setRows] = useState<AdminCategory[]>([]);
  const [parentOptions, setParentOptions] = useState<AdminCategory[]>([]);
  const [page, setPage] = useState(0);
  const [pageSize, setPageSize] = useState(0);
  const [lastPage, setLastPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [modal, setModal] = useState<ModalState>(null);
  const [deleting, setDeleting] = useState<AdminCategory | null>(null);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState<ToastState | null>(null);

  const showToast = (message: string, severity: AdminToastSeverity) => {
    setToast({ message, severity });
  };

  const loadCategories = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const response: AdminCategoriesEnvelope = await getCategories(page + 1);
      setRows(response.data.data);
      setPageSize(response.data.per_page);
      setLastPage(response.data.last_page);
    } catch (loadError) {
      if (!isServerApiError(loadError)) {
        setError(loadError instanceof Error ? loadError.message : 'خطا در بارگذاری دسته بندی ها');
      }
    } finally {
      setLoading(false);
    }
  }, [page]);

  const loadParentOptions = useCallback(async () => {
    try {
      setParentOptions(await getAllCategories());
    } catch {
      // لیست والدها اختیاری است؛ خطای آن هنگام بارگذاری جدول نمایش داده میشود
    }
  }, []);

  useEffect(() => {
    void loadCategories();
  }, [loadCategories]);

  useEffect(() => {
    void loadParentOptions();
  }, [loadParentOptions]);

  const handleSubmit = async (payload: AdminCategoryPayload) => {
    setSaving(true);
    setNotice('');
    try {
      if (modal?.mode === 'edit') {
        await updateCategory(modal.category.id, payload);
        setNotice('دسته بندی با موفقیت ویرایش شد.');
      } else {
        await createCategory(payload);
        setNotice('دسته بندی جدید با موفقیت اضافه شد.');
      }
      setModal(null);
      await Promise.all([loadCategories(), loadParentOptions()]);
    } catch (saveError) {
      if (
        !isServerApiError(saveError) &&
        !(saveError instanceof AdminApiError && saveError.fields)
      ) {
        setError(saveError instanceof Error ? saveError.message : 'خطا در ذخیره دسته بندی');
      }
      throw saveError;
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleting) return;

    setSaving(true);
    setNotice('');
    setError('');
    try {
      await deleteCategory(deleting.id);
      setDeleting(null);
      setNotice('دسته بندی حذف شد.');
      await Promise.all([loadCategories(), loadParentOptions()]);
    } catch (deleteError) {
      // پنجره تایید بسته میشود تا toast زیر لایه آن پنهان نماند
      setDeleting(null);
      if (!isServerApiError(deleteError)) {
        showToast(
          deleteError instanceof Error ? deleteError.message : 'خطا در حذف دسته بندی',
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
    { field: 'name', headerName: 'نام', flex: 1, minWidth: 150 },
    {
      field: 'slug',
      headerName: 'اسلاگ',
      flex: 1,
      minWidth: 130,
      renderCell: (params) => <span dir="ltr">{String(params.value ?? '')}</span>,
    },
    {
      field: 'parent_id',
      headerName: 'والد',
      width: 140,
      renderCell: (params) => String(params.row.parent?.name ?? '—'),
    },
    {
      field: 'is_active',
      headerName: 'وضعیت',
      width: 110,
      renderCell: (params) => (
        <span className={params.value ? styles.activeBadge : styles.inactiveBadge}>
          {params.value ? 'فعال' : 'غیرفعال'}
        </span>
      ),
    },
    { field: 'sort_order', headerName: 'ترتیب', width: 90 },
    {
      field: 'actions',
      headerName: 'عملیات',
      width: 130,
      sortable: false,
      filterable: false,
      renderCell: (params) => {
        const category = params.row as AdminCategory;
        return (
          <CategoryActions
            onEdit={() => setModal({ mode: 'edit', category })}
            onDelete={() => setDeleting(category)}
          />
        );
      },
    },
  ], []);

  return (
    <section className={styles.wrapper}>
      <div className={styles.headerRow}>
        <div>
          <h1 className={styles.title}>دسته بندی ها</h1>
          <p className={styles.subtitle}>ایجاد، ویرایش و حذف دسته بندی های محصولات</p>
        </div>
        <button
          type="button"
          className={styles.primaryButton}
          onClick={() => setModal({ mode: 'create' })}
        >
          <span className="material-symbols-rounded" aria-hidden="true">add</span>
          دسته بندی جدید
        </button>
      </div>

      {notice && <p className={styles.notice} role="status">{notice}</p>}
      {error && <p className={styles.error} role="alert">{error}</p>}

      {loading ? (
        <p className={styles.loading}>در حال بارگذاری...</p>
      ) : (
        <DynamicTable
          columns={columns}
          rows={tableRows}
          paginateCount={lastPage}
          page={page}
          setPage={setPage as any}
        />
      )}

      {modal && (
        <CategoryForm
          key={modal.mode === 'edit' ? modal.category.id : 'create'}
          category={modal.mode === 'edit' ? modal.category : null}
          categories={parentOptions}
          saving={saving}
          onCancel={() => setModal(null)}
          onSubmit={handleSubmit}
        />
      )}

      {deleting && (
        <div className={styles.overlay} role="dialog" aria-modal="true">
          <div className={styles.dialog}>
            <h2 className={styles.dialogTitle}>حذف دسته بندی</h2>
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
                حذف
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
          </div>
        </div>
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
