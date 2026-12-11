'use client';

import { useEffect, useState } from 'react';
import CrudModal from '@/components/admin/crud/CrudModal';
import AdminToast, {
  type AdminToastSeverity,
} from '@/components/admin/feedback/AdminToast';
import { isServerApiError } from '@/lib/api-error';
import { formatRowNumber } from '@/lib/table';
import {
  AdminSiteInfoApiError,
  createSiteInfo,
  deleteSiteInfo,
  getSiteInfos,
} from '@/services/admin/site-infos';
import type { SiteInfo, SiteInfoPayload } from '@/types/admin/site-infos';
import SiteInfoForm from './SiteInfoForm';
import styles from './styles.module.css';

type ToastState = {
  message: string;
  severity: AdminToastSeverity;
};

const formatPhones = (siteInfo: SiteInfo) =>
  [
    siteInfo.phone_number_one,
    siteInfo.phone_number_two,
    siteInfo.phone_number_three,
  ]
    .filter(Boolean)
    .join(' / ');

async function revalidateSiteInfoCache() {
  try {
    await fetch('/api/site-info/revalidate', { method: 'POST' });
  } catch (error) {
    console.error('Failed to revalidate site info cache:', error);
  }
}

export default function SiteInfosManager() {
  const [siteInfos, setSiteInfos] = useState<SiteInfo[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [formOpen, setFormOpen] = useState(false);
  const [deleting, setDeleting] = useState<SiteInfo | null>(null);
  const [reloadToken, setReloadToken] = useState(0);
  const [toast, setToast] = useState<ToastState | null>(null);

  const showToast = (message: string, severity: AdminToastSeverity) => {
    setToast({ message, severity });
  };

  useEffect(() => {
    let cancelled = false;

    getSiteInfos()
      .then((items) => {
        if (cancelled) return;
        setSiteInfos(items);
      })
      .catch((loadError: unknown) => {
        if (cancelled || isServerApiError(loadError)) return;
        setToast({
          message:
            loadError instanceof Error
              ? loadError.message
              : 'خطا در بارگذاری اطلاعات سایت',
          severity: 'error',
        });
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [reloadToken]);

  const reloadSiteInfos = () => {
    setLoading(true);
    setReloadToken((token) => token + 1);
  };

  const hasSiteInfo = siteInfos.length > 0;

  const handleCreate = async (payload: SiteInfoPayload) => {
    if (hasSiteInfo) {
      throw new Error(
        'اطلاعات سایت قبلاً ثبت شده است. برای ثبت ردیف جدید ابتدا ردیف موجود را حذف کنید.',
      );
    }

    setSaving(true);
    try {
      await createSiteInfo(payload);
      setFormOpen(false);
      showToast('اطلاعات سایت با موفقیت ثبت شد.', 'success');
      await revalidateSiteInfoCache();
      reloadSiteInfos();
    } catch (error) {
      if (
        !isServerApiError(error) &&
        !(error instanceof AdminSiteInfoApiError && error.fields)
      ) {
        showToast(
          error instanceof Error ? error.message : 'خطا در ذخیره اطلاعات سایت',
          'error',
        );
      }
      throw error;
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleting) return;

    setSaving(true);
    try {
      await deleteSiteInfo(deleting.id);
      setDeleting(null);
      showToast('اطلاعات سایت حذف شد.', 'success');
      await revalidateSiteInfoCache();
      reloadSiteInfos();
    } catch (error) {
      setDeleting(null);
      if (!isServerApiError(error)) {
        showToast(
          error instanceof Error ? error.message : 'خطا در حذف اطلاعات سایت',
          'error',
        );
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className={styles.wrapper}>
      <div className={styles.headerRow}>
        <div>
          <h1 className={styles.title}>اطلاعات سایت</h1>
          <p className={styles.subtitle}>
            مدیریت نام، آدرس و راه‌های ارتباطی مجموعه
          </p>
        </div>
        <button
          type="button"
          className={styles.primaryButton}
          disabled={loading || saving || hasSiteInfo}
          title={
            hasSiteInfo
              ? 'ابتدا ردیف موجود را حذف کنید تا امکان ثبت ردیف جدید فراهم شود.'
              : undefined
          }
          onClick={() => setFormOpen(true)}
        >
          <span className="material-symbols-rounded" aria-hidden="true">
            add
          </span>
          اطلاعات جدید
        </button>
      </div>

      <p className={styles.warning} role="note">
        <span className="material-symbols-rounded" aria-hidden="true">
          info
        </span>
        تنها مجاز به ثبت یک ردیف اطلاعات سایت هستید. برای ثبت ردیف جدید، ابتدا
        ردیف موجود را حذف کنید.
      </p>

      <div className={styles.tableWrapper} aria-busy={loading}>
        <table className={styles.table}>
          <caption className={styles.srOnly}>لیست اطلاعات سایت</caption>
          <thead>
            <tr>
              <th scope="col">شناسه</th>
              <th scope="col">نام سایت</th>
              <th scope="col">آدرس</th>
              <th scope="col">شماره‌های تماس</th>
              <th scope="col">اینستاگرام</th>
              <th scope="col">واتساپ</th>
              <th scope="col">تلگرام</th>
              <th scope="col">عملیات</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              Array.from({ length: 2 }).map((_, index) => (
                <tr key={`site-info-skeleton-${index}`} aria-hidden="true">
                  <td><span className={styles.skeletonCell} /></td>
                  <td><span className={styles.skeletonCell} /></td>
                  <td><span className={styles.skeletonCell} /></td>
                  <td><span className={styles.skeletonCell} /></td>
                  <td><span className={styles.skeletonCell} /></td>
                  <td><span className={styles.skeletonCell} /></td>
                  <td><span className={styles.skeletonCell} /></td>
                  <td><span className={styles.skeletonCell} /></td>
                </tr>
              ))
            ) : siteInfos.length === 0 ? (
              <tr>
                <td colSpan={8}>
                  <p className={styles.empty}>
                    هنوز اطلاعاتی برای سایت ثبت نشده است. با دکمه «اطلاعات جدید»
                    اولین ردیف را بسازید.
                  </p>
                </td>
              </tr>
            ) : (
              siteInfos.map((siteInfo, index) => (
                <tr key={siteInfo.id}>
                  <td>{formatRowNumber(index + 1)}</td>
                  <td>
                    <span className={styles.truncate} title={siteInfo.site_name}>
                      {siteInfo.site_name}
                    </span>
                  </td>
                  <td>
                    <span className={styles.truncate} title={siteInfo.address}>
                      {siteInfo.address}
                    </span>
                  </td>
                  <td>
                    <span className={styles.truncate} title={formatPhones(siteInfo)}>
                      {formatPhones(siteInfo)}
                    </span>
                  </td>
                  <td>
                    <span
                      className={styles.truncate}
                      title={siteInfo.instagram ?? undefined}
                    >
                      {siteInfo.instagram ?? '—'}
                    </span>
                  </td>
                  <td>
                    <span
                      className={styles.truncate}
                      title={siteInfo.whatsapp ?? undefined}
                    >
                      {siteInfo.whatsapp ?? '—'}
                    </span>
                  </td>
                  <td>
                    <span
                      className={styles.truncate}
                      title={siteInfo.telegram ?? undefined}
                    >
                      {siteInfo.telegram ?? '—'}
                    </span>
                  </td>
                  <td>
                    <button
                      type="button"
                      className={styles.iconButton}
                      title="حذف"
                      aria-label={`حذف اطلاعات سایت ${siteInfo.site_name}`}
                      onClick={() => setDeleting(siteInfo)}
                    >
                      <span
                        className="material-symbols-rounded"
                        aria-hidden="true"
                      >
                        delete
                      </span>
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {formOpen && (
        <SiteInfoForm
          saving={saving}
          onCancel={() => setFormOpen(false)}
          onSubmit={handleCreate}
        />
      )}

      {deleting && (
        <CrudModal title="حذف اطلاعات سایت">
          <p className={styles.dialogText}>
            آیا از حذف اطلاعات «{deleting.site_name}» اطمینان دارید؟ پس از حذف،
            امکان ثبت ردیف جدید فراهم می‌شود.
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
