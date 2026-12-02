'use client';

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
import {
  AdminPriceTypeApiError,
  createPriceType,
  deletePriceType,
  getPriceTypes,
  updatePriceType,
} from '@/services/admin/price-types';
import type {
  AdminPriceType,
  AdminPriceTypePayload,
  AdminPriceTypesEnvelope,
} from '@/types/admin/price-types';
import PriceTypeForm from './PriceTypeForm';
import styles from './styles.module.css';

type ModalState =
  | { mode: 'create' }
  | { mode: 'edit'; priceType: AdminPriceType }
  | null;

type ToastState = {
  message: string;
  severity: AdminToastSeverity;
};

export default function PriceTypesManager() {
  const [rows, setRows] = useState<AdminPriceType[]>([]);
  const [page, setPage] = useState(0);
  const [pageSize, setPageSize] = useState(0);
  const [lastPage, setLastPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [reloadToken, setReloadToken] = useState(0);
  const [error, setError] = useState('');
  const [modal, setModal] = useState<ModalState>(null);
  const [deleting, setDeleting] = useState<AdminPriceType | null>(null);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState<ToastState | null>(null);

  const showToast = (message: string, severity: AdminToastSeverity) => {
    setToast({ message, severity });
  };

  useEffect(() => {
    let cancelled = false;

    getPriceTypes(page + 1)
      .then((response: AdminPriceTypesEnvelope) => {
        if (cancelled) return;

        setRows(response.data.data);
        setPageSize(response.data.per_page);
        setLastPage(response.data.last_page);
        setError('');
      })
      .catch((loadError: unknown) => {
        if (cancelled || isServerApiError(loadError)) return;
        setError(
          loadError instanceof Error ? loadError.message : 'خطا در بارگذاری انواع قیمت',
        );
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [page, reloadToken]);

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

  const handleSubmit = async (payload: AdminPriceTypePayload) => {
    const isEditing = modal?.mode === 'edit';
    setSaving(true);
    try {
      if (isEditing) {
        await updatePriceType(modal.priceType.id, payload);
        showToast('نوع قیمت با موفقیت ویرایش شد.', 'success');
      } else {
        await createPriceType(payload);
        showToast('نوع قیمت جدید با موفقیت اضافه شد.', 'success');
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
        !(saveError instanceof AdminPriceTypeApiError && saveError.fields)
      ) {
        showToast(
          saveError instanceof Error ? saveError.message : 'خطا در ذخیره نوع قیمت',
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
      await deletePriceType(deleting.id);
      setDeleting(null);
      showToast('نوع قیمت حذف شد.', 'success');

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
          deleteError instanceof Error ? deleteError.message : 'خطا در حذف نوع قیمت',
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
    { field: 'title', headerName: 'عنوان', flex: 1, minWidth: 220 },
    {
      field: 'actions',
      headerName: 'عملیات',
      width: 130,
      sortable: false,
      filterable: false,
      renderCell: (params) => {
        const priceType = params.row as AdminPriceType;
        return (
          <CrudActions
            onEdit={() => setModal({ mode: 'edit', priceType })}
            onDelete={() => setDeleting(priceType)}
          />
        );
      },
    },
  ], []);

  return (
    <section className={styles.wrapper}>
      <div className={styles.headerRow}>
        <div>
          <h1 className={styles.title}>انواع قیمت</h1>
          <p className={styles.subtitle}>ایجاد، ویرایش و حذف انواع قیمت محصولات</p>
        </div>
        <button
          type="button"
          className={styles.primaryButton}
          onClick={() => setModal({ mode: 'create' })}
        >
          <span className="material-symbols-rounded" aria-hidden="true">add</span>
          نوع قیمت جدید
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
        <PriceTypeForm
          key={modal.mode === 'edit' ? modal.priceType.id : 'create'}
          priceType={modal.mode === 'edit' ? modal.priceType : null}
          saving={saving}
          onCancel={() => setModal(null)}
          onSubmit={handleSubmit}
        />
      )}

      {deleting && (
        <CrudModal title="حذف نوع قیمت">
          <p className={styles.dialogText}>
            آیا از حذف «{deleting.title}» اطمینان دارید؟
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
