'use client';

import { useCallback, useEffect, useState } from 'react';
import CrudModal from '@/components/admin/crud/CrudModal';
import AdminToast, {
  type AdminToastSeverity,
} from '@/components/admin/feedback/AdminToast';
import { isServerApiError } from '@/lib/api-error';
import { formatRowNumber } from '@/lib/table';
import {
  createHero,
  deleteHero,
  getHeroes,
} from '@/services/admin/heroes';
import type { Hero, HeroPayload } from '@/types/hero';
import HeroForm from './HeroForm';
import styles from './styles.module.css';

type ToastState = {
  message: string;
  severity: AdminToastSeverity;
};

export default function HeroesManager() {
  const [heroes, setHeroes] = useState<Hero[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [formOpen, setFormOpen] = useState(false);
  const [deleting, setDeleting] = useState<Hero | null>(null);
  const [toast, setToast] = useState<ToastState | null>(null);

  const showToast = (message: string, severity: AdminToastSeverity) => {
    setToast({ message, severity });
  };

  const loadHeroes = useCallback(async () => {
    setLoading(true);
    try {
      const items = await getHeroes();
      setHeroes(items);
    } catch (error) {
      if (!isServerApiError(error)) {
        showToast(
          error instanceof Error ? error.message : 'خطا در بارگذاری اطلاعات هیرو',
          'error',
        );
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadHeroes();
  }, [loadHeroes]);

  const hasHero = heroes.length > 0;

  const handleCreate = async (payload: HeroPayload) => {
    setSaving(true);
    try {
      await createHero(payload);
      setFormOpen(false);
      showToast('اطلاعات هیرو با موفقیت ثبت شد.', 'success');
      await loadHeroes();
    } catch (error) {
      if (!isServerApiError(error)) {
        showToast(
          error instanceof Error ? error.message : 'خطا در ذخیره اطلاعات هیرو',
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
      await deleteHero(deleting.id);
      setDeleting(null);
      showToast('اطلاعات هیرو حذف شد.', 'success');
      await loadHeroes();
    } catch (error) {
      if (!isServerApiError(error)) {
        showToast(
          error instanceof Error ? error.message : 'خطا در حذف اطلاعات هیرو',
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
          <h1 className={styles.title}>اطلاعات هیرو</h1>
          <p className={styles.subtitle}>
            مدیریت متن معرفی بالای صفحه اصلی سایت
          </p>
        </div>
        <button
          type="button"
          className={styles.primaryButton}
          disabled={loading || saving || hasHero}
          title={
            hasHero
              ? 'ابتدا ردیف موجود را حذف کنید تا امکان افزودن ردیف جدید فراهم شود.'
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
        تنها مجاز به انتخاب یک ردیف هستید. برای افزودن ردیف جدید، ابتدا ردیف
        موجود را حذف کنید.
      </p>

      <div className={styles.tableWrapper} aria-busy={loading}>
        <table className={styles.table}>
          <caption className={styles.srOnly}>لیست اطلاعات هیرو</caption>
          <thead>
            <tr>
              <th scope="col">شناسه</th>
              <th scope="col">عنوان</th>
              <th scope="col">توضیح کوتاه</th>
              <th scope="col">توضیح کامل</th>
              <th scope="col">عملیات</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              Array.from({ length: 2 }).map((_, index) => (
                <tr key={`hero-skeleton-${index}`} aria-hidden="true">
                  <td><span className={styles.skeletonCell} /></td>
                  <td><span className={styles.skeletonCell} /></td>
                  <td><span className={styles.skeletonCell} /></td>
                  <td><span className={styles.skeletonCell} /></td>
                  <td><span className={styles.skeletonCell} /></td>
                </tr>
              ))
            ) : heroes.length === 0 ? (
              <tr>
                <td colSpan={5}>
                  <p className={styles.empty}>
                    هنوز اطلاعات هیرویی ثبت نشده است. با دکمه «اطلاعات جدید»
                    اولین ردیف را بسازید.
                  </p>
                </td>
              </tr>
            ) : (
              heroes.map((hero, index) => (
                <tr key={hero.id}>
                  <td>{formatRowNumber(index + 1)}</td>
                  <td>
                    <span className={styles.truncate} title={hero.title}>
                      {hero.title}
                    </span>
                  </td>
                  <td>
                    <span
                      className={styles.truncate}
                      title={hero.description_part_one}
                    >
                      {hero.description_part_one}
                    </span>
                  </td>
                  <td>
                    <span
                      className={styles.truncate}
                      title={hero.description_part_two}
                    >
                      {hero.description_part_two}
                    </span>
                  </td>
                  <td>
                    <button
                      type="button"
                      className={styles.iconButton}
                      title="حذف"
                      aria-label={`حذف اطلاعات هیرو ${hero.title}`}
                      onClick={() => setDeleting(hero)}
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
        <HeroForm
          saving={saving}
          onCancel={() => setFormOpen(false)}
          onSubmit={handleCreate}
        />
      )}

      {deleting && (
        <CrudModal title="حذف اطلاعات هیرو">
          <p className={styles.dialogText}>
            آیا از حذف «{deleting.title}» اطمینان دارید؟ پس از حذف، متن هیرو در
            صفحه اصلی به حالت پیش‌فرض بازمی‌گردد.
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
