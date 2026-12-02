'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import type { GridColDef } from '@mui/x-data-grid';
import CrudActions from '@/components/admin/crud/CrudActions';
import CrudModal from '@/components/admin/crud/CrudModal';
import DynamicTable from '@/components/shares/table/DynamicTable';
import { isServerApiError } from '@/lib/api-error';
import { formatRowNumber, ROW_NUMBER_FIELD, withRowNumbers } from '@/lib/table';
import {
  AdminAttributeApiError,
  createAttribute,
  deleteAttribute,
  getAttributes,
  updateAttribute,
} from '@/services/admin/attributes';
import type {
  AdminAttribute,
  AdminAttributePayload,
  AdminAttributeType,
  AdminAttributesEnvelope,
} from '@/types/admin/attributes';
import AttributeForm from './AttributeForm';
import styles from './styles.module.css';

const TYPE_LABELS: Record<AdminAttributeType, string> = {
  select: 'انتخابی',
  text: 'متنی',
  number: 'عددی',
  boolean: 'بله/خیر',
};

type ModalState =
  | { mode: 'create' }
  | { mode: 'edit'; attribute: AdminAttribute }
  | null;

export default function AttributesManager() {
  const [rows, setRows] = useState<AdminAttribute[]>([]);
  const [page, setPage] = useState(0);
  const [pageSize, setPageSize] = useState(0);
  const [lastPage, setLastPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [modal, setModal] = useState<ModalState>(null);
  const [deleting, setDeleting] = useState<AdminAttribute | null>(null);
  const [saving, setSaving] = useState(false);

  const loadAttributes = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const response: AdminAttributesEnvelope = await getAttributes(page + 1);
      setRows(response.data.data);
      setPageSize(response.data.per_page);
      setLastPage(response.data.last_page);
    } catch (loadError) {
      if (!isServerApiError(loadError)) {
        setError(loadError instanceof Error ? loadError.message : 'خطا در بارگذاری ویژگی ها');
      }
    } finally {
      setLoading(false);
    }
  }, [page]);

  useEffect(() => {
    void loadAttributes();
  }, [loadAttributes]);

  const handleSubmit = async (payload: AdminAttributePayload) => {
    setSaving(true);
    setNotice('');
    try {
      if (modal?.mode === 'edit') {
        await updateAttribute(modal.attribute.id, payload);
        setNotice('ویژگی با موفقیت ویرایش شد.');
      } else {
        await createAttribute(payload);
        setNotice('ویژگی جدید با موفقیت اضافه شد.');
      }
      setModal(null);
      await loadAttributes();
    } catch (saveError) {
      if (
        !isServerApiError(saveError) &&
        !(saveError instanceof AdminAttributeApiError && saveError.fields)
      ) {
        setError(saveError instanceof Error ? saveError.message : 'خطا در ذخیره ویژگی');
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
    try {
      await deleteAttribute(deleting.id);
      setDeleting(null);
      setNotice('ویژگی حذف شد.');
      await loadAttributes();
    } catch (deleteError) {
      if (!isServerApiError(deleteError)) {
        setError(deleteError instanceof Error ? deleteError.message : 'خطا در حذف ویژگی');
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
    { field: 'name', headerName: 'نام', flex: 1, minWidth: 160 },
    {
      field: 'slug',
      headerName: 'اسلاگ',
      flex: 1,
      minWidth: 140,
      renderCell: (params) => <span dir="ltr">{String(params.value ?? '')}</span>,
    },
    {
      field: 'type',
      headerName: 'نوع',
      width: 120,
      renderCell: (params) => (
        <span className={styles.typeBadge}>
          {TYPE_LABELS[params.value as AdminAttributeType] ?? String(params.value ?? '')}
        </span>
      ),
    },
    { field: 'unit', headerName: 'واحد', width: 120 },
    {
      field: 'actions',
      headerName: 'عملیات',
      width: 130,
      sortable: false,
      filterable: false,
      renderCell: (params) => {
        const attribute = params.row as AdminAttribute;
        return (
          <CrudActions
            onEdit={() => setModal({ mode: 'edit', attribute })}
            onDelete={() => setDeleting(attribute)}
          />
        );
      },
    },
  ], []);

  return (
    <section className={styles.wrapper}>
      <div className={styles.headerRow}>
        <div>
          <h1 className={styles.title}>ویژگی ها</h1>
          <p className={styles.subtitle}>ایجاد، ویرایش و حذف ویژگی های محصولات</p>
        </div>
        <button
          type="button"
          className={styles.primaryButton}
          onClick={() => setModal({ mode: 'create' })}
        >
          <span className="material-symbols-rounded" aria-hidden="true">add</span>
          ویژگی جدید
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
        <AttributeForm
          key={modal.mode === 'edit' ? modal.attribute.id : 'create'}
          attribute={modal.mode === 'edit' ? modal.attribute : null}
          saving={saving}
          onCancel={() => setModal(null)}
          onSubmit={handleSubmit}
        />
      )}

      {deleting && (
        <CrudModal title="حذف ویژگی">
          <p className={styles.dialogText}>آیا از حذف «{deleting.name}» اطمینان دارید؟</p>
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
        </CrudModal>
      )}
    </section>
  );
}
