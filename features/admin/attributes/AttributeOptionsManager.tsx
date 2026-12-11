'use client';

import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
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
  AdminAttributeApiError,
  createAttributeOption,
  deleteAttributeOption,
  getAttributeOptions,
  getAttributesList,
  updateAttributeOption,
} from '@/services/admin/attributes';
import type {
  AdminAttributeOption,
  AdminAttributeOptionPayload,
  AdminAttributeOptionsEnvelope,
  AdminAttributeWithOptions,
} from '@/types/admin/attributes';
import AttributeOptionForm from './AttributeOptionForm';
import styles from './styles.module.css';

type ModalState =
  | { mode: 'create' }
  | { mode: 'edit'; option: AdminAttributeOption }
  | null;

type ToastState = {
  message: string;
  severity: AdminToastSeverity;
};

export default function AttributeOptionsManager() {
  const [attributes, setAttributes] = useState<AdminAttributeWithOptions[]>([]);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [rows, setRows] = useState<AdminAttributeOption[]>([]);
  const [loadingAttributes, setLoadingAttributes] = useState(true);
  const [loadingOptions, setLoadingOptions] = useState(true);
  const [reloadToken, setReloadToken] = useState(0);
  const [error, setError] = useState('');
  const [modal, setModal] = useState<ModalState>(null);
  const [deleting, setDeleting] = useState<AdminAttributeOption | null>(null);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState<ToastState | null>(null);

  const showToast = (message: string, severity: AdminToastSeverity) => {
    setToast({ message, severity });
  };

  useEffect(() => {
    let cancelled = false;

    getAttributesList()
      .then((allAttributes) => {
        if (cancelled) return;

        setAttributes(allAttributes);
        setSelectedId((current) =>
          current != null && allAttributes.some((attribute) => attribute.id === current)
            ? current
            : allAttributes[0]?.id ?? null,
        );
      })
      .catch((loadError: unknown) => {
        if (cancelled || isServerApiError(loadError)) return;
        setError(
          loadError instanceof Error ? loadError.message : 'خطا در بارگذاری ویژگی ها',
        );
      })
      .finally(() => {
        if (!cancelled) setLoadingAttributes(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (selectedId == null) return;

    let cancelled = false;

    getAttributeOptions(selectedId)
      .then((response: AdminAttributeOptionsEnvelope) => {
        if (cancelled) return;

        setRows(response.data);
        setError('');
      })
      .catch((loadError: unknown) => {
        if (cancelled || isServerApiError(loadError)) return;
        setError(
          loadError instanceof Error ? loadError.message : 'خطا در بارگذاری گزینه ها',
        );
      })
      .finally(() => {
        if (!cancelled) setLoadingOptions(false);
      });

    return () => {
      cancelled = true;
    };
  }, [selectedId, reloadToken]);

  const selectedAttribute = useMemo(
    () => attributes.find((attribute) => attribute.id === selectedId) ?? null,
    [attributes, selectedId],
  );

  const reloadOptions = () => {
    setLoadingOptions(true);
    setReloadToken((token) => token + 1);
  };

  const handleAttributeChange = (id: number) => {
    setRows([]);
    setError('');
    setSelectedId(id);
    setLoadingOptions(true);
    setModal(null);
    setDeleting(null);
  };

  const handleSubmit = async (payload: AdminAttributeOptionPayload) => {
    if (selectedId == null) return;

    const isEditing = modal?.mode === 'edit';
    setSaving(true);
    try {
      if (isEditing) {
        await updateAttributeOption(modal.option.id, payload);
        showToast('گزینه با موفقیت ویرایش شد.', 'success');
      } else {
        await createAttributeOption(selectedId, payload);
        showToast('گزینه جدید با موفقیت اضافه شد.', 'success');
      }

      setModal(null);
      reloadOptions();
    } catch (saveError) {
      if (
        !isServerApiError(saveError) &&
        !(saveError instanceof AdminAttributeApiError && saveError.fields)
      ) {
        showToast(
          saveError instanceof Error ? saveError.message : 'خطا در ذخیره گزینه',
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
      await deleteAttributeOption(deleting.id);
      setDeleting(null);
      showToast('گزینه حذف شد.', 'success');
      reloadOptions();
    } catch (deleteError) {
      setDeleting(null);
      if (!isServerApiError(deleteError)) {
        showToast(
          deleteError instanceof Error ? deleteError.message : 'خطا در حذف گزینه',
          'error',
        );
      }
    } finally {
      setSaving(false);
    }
  };

  const tableRows = useMemo(() => withRowNumbers(rows), [rows]);

  const existingValues = useMemo(
    () =>
      rows
        .filter((option) => (modal?.mode === 'edit' ? option.id !== modal.option.id : true))
        .map((option) => option.value),
    [rows, modal],
  );

  const columns = useMemo<GridColDef[]>(() => [
    {
      field: ROW_NUMBER_FIELD,
      headerName: 'شناسه',
      width: 80,
      sortable: false,
      renderCell: (params) => formatRowNumber(Number(params.value ?? 0)),
    },
    { field: 'value', headerName: 'مقدار گزینه', flex: 1, minWidth: 200 },
    {
      field: 'actions',
      headerName: 'عملیات',
      width: 130,
      sortable: false,
      filterable: false,
      renderCell: (params) => {
        const option = params.row as AdminAttributeOption;
        return (
          <CrudActions
            onEdit={() => setModal({ mode: 'edit', option })}
            onDelete={() => setDeleting(option)}
          />
        );
      },
    },
  ], []);

  return (
    <section className={styles.wrapper}>
      <div className={styles.headerRow}>
        <div>
          <h1 className={styles.title}>گزینه های ویژگی</h1>
          <p className={styles.subtitle}>
            مدیریت گزینه های ویژگی ها
          </p>
        </div>
        <button
          type="button"
          className={styles.primaryButton}
          disabled={loadingAttributes || !selectedAttribute}
          onClick={() => setModal({ mode: 'create' })}
        >
          <span className="material-symbols-rounded" aria-hidden="true">add</span>
          گزینه جدید
        </button>
      </div>

      {error && <p className={styles.error} role="alert">{error}</p>}

      {loadingAttributes ? (
        <p className={styles.loading}>در حال بارگذاری...</p>
      ) : attributes.length === 0 ? (
        <div className={styles.emptyState}>
          <span className="material-symbols-rounded" aria-hidden="true">tune</span>
          <p>
            هیچ ویژگی وجود ندارد. برای تعریف گزینه، ابتدا از صفحه مدیریت ویژگی ها
            یک ویژگی بسازید.
          </p>
          <Link className={styles.secondaryButton} href="/admin/attributes">
            مدیریت ویژگی ها
          </Link>
        </div>
      ) : (
        <>
          <div className={styles.toolbar}>
            <div className={styles.field}>
              <label className={styles.label} htmlFor="attribute-option-attribute">
                ویژگی
              </label>
              <select
                className={styles.select}
                id="attribute-option-attribute"
                value={selectedId ?? ''}
                onChange={(event) => handleAttributeChange(Number(event.target.value))}
              >
                {attributes.map((attribute) => (
                  <option key={attribute.id} value={attribute.id}>
                    {attribute.name}
                    {attribute.unit ? ` (${attribute.unit})` : ''}
                  </option>
                ))}
              </select>
            </div>
            {selectedAttribute && (
              <p className={styles.toolbarHint}>
                اسلاگ: <span dir="ltr">{selectedAttribute.slug}</span>
              </p>
            )}
          </div>

          {loadingOptions ? (
            <p className={styles.loading}>در حال بارگذاری گزینه ها...</p>
          ) : (
            <DynamicTable
              columns={columns}
              rows={tableRows}
              hidePagination
            />
          )}
        </>
      )}

      {modal && selectedAttribute && (
        <AttributeOptionForm
          key={modal.mode === 'edit' ? modal.option.id : `create-${selectedAttribute.id}`}
          option={modal.mode === 'edit' ? modal.option : null}
          attributeName={selectedAttribute.name}
          existingValues={existingValues}
          saving={saving}
          onCancel={() => setModal(null)}
          onSubmit={handleSubmit}
        />
      )}

      {deleting && (
        <CrudModal title="حذف گزینه">
          <p className={styles.dialogText}>
            آیا از حذف گزینه «{deleting.value}» اطمینان دارید؟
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
