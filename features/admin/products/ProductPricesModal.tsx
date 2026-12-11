'use client';

import { useEffect, useMemo, useState } from 'react';
import CrudModal from '@/components/admin/crud/CrudModal';
import { isServerApiError } from '@/lib/api-error';
import {
  AdminProductPriceApiError,
  createProductPrice,
  deleteProductPrice,
  getProductPrices,
} from '@/services/admin/product-prices';
import { getPriceTypeList } from '@/services/admin/price-types';
import type { AdminPriceType } from '@/types/admin/price-types';
import type { AdminProductPrice } from '@/types/admin/product-prices';
import type { AdminProduct } from '@/types/admin/products';
import styles from './styles.module.css';

type Props = {
  product: AdminProduct;
  onClose: () => void;
};

type Notice = {
  message: string;
  severity: 'success' | 'error';
};

function formatAmount(amount: string | number): string {
  const value = Number(amount);
  return Number.isFinite(value) ? value.toLocaleString('fa-IR') : String(amount);
}

export default function ProductPricesModal({ product, onClose }: Props) {
  const [priceTypes, setPriceTypes] = useState<AdminPriceType[]>([]);
  const [prices, setPrices] = useState<AdminProductPrice[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState<Notice | null>(null);
  const [selectedTypeId, setSelectedTypeId] = useState('');
  const [amount, setAmount] = useState('');
  const [typeError, setTypeError] = useState('');
  const [amountError, setAmountError] = useState('');

  useEffect(() => {
    let cancelled = false;

    Promise.all([getPriceTypeList(), getProductPrices(product.id)])
      .then(([types, priceList]) => {
        if (cancelled) return;
        setPriceTypes(types);
        setPrices(priceList.data);
        setError('');
      })
      .catch((loadError: unknown) => {
        if (cancelled || isServerApiError(loadError)) return;
        setError(
          loadError instanceof Error
            ? loadError.message
            : 'خطا در بارگذاری قیمت‌ها',
        );
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [product.id]);

  const usedTypeIds = useMemo(
    () => new Set(prices.map((price) => price.price_type_id)),
    [prices],
  );

  const availableTypes = useMemo(
    () => priceTypes.filter((type) => !usedTypeIds.has(type.id)),
    [priceTypes, usedTypeIds],
  );

  const handleAdd = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setNotice(null);
    setTypeError('');
    setAmountError('');

    const typeId = Number(selectedTypeId);
    const trimmedAmount = amount.trim();
    const numericAmount = Number(trimmedAmount);

    let invalid = false;

    if (!selectedTypeId || !Number.isInteger(typeId) || typeId <= 0) {
      setTypeError('انتخاب نوع قیمت الزامی است.');
      invalid = true;
    }

    if (trimmedAmount === '' || !/^\d+$/.test(trimmedAmount)) {
      setAmountError('قیمت باید عدد صحیح باشد.');
      invalid = true;
    } else if (!Number.isSafeInteger(numericAmount) || numericAmount < 0) {
      setAmountError('قیمت نمی‌تواند منفی باشد.');
      invalid = true;
    }

    if (invalid) return;

    setSaving(true);
    try {
      const response = await createProductPrice({
        product_id: product.id,
        price_type_id: typeId,
        amount: numericAmount,
      });
      const created = response.data as AdminProductPrice;

      setPrices((current) => [
        created,
        ...current.filter((price) => price.id !== created.id),
      ]);
      setSelectedTypeId('');
      setAmount('');
      setNotice({
        message: 'قیمت با موفقیت ثبت شد. می‌توانید نوع دیگری اضافه کنید.',
        severity: 'success',
      });
    } catch (saveError) {
      if (isServerApiError(saveError)) return;

      if (saveError instanceof AdminProductPriceApiError && saveError.fields) {
        const typeMessage = saveError.fields.price_type_id?.[0];
        const amountMessage = saveError.fields.amount?.[0];
        if (typeMessage) setTypeError(typeMessage);
        if (amountMessage) setAmountError(amountMessage);
        if (typeMessage || amountMessage) return;
      }

      setNotice({
        message:
          saveError instanceof Error
            ? saveError.message
            : 'خطا در ثبت قیمت محصول',
        severity: 'error',
      });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (price: AdminProductPrice) => {
    setNotice(null);
    setDeletingId(price.id);

    try {
      await deleteProductPrice(price.id);
      setPrices((current) => current.filter((item) => item.id !== price.id));
      setNotice({ message: 'قیمت حذف شد.', severity: 'success' });
    } catch (deleteError) {
      if (!isServerApiError(deleteError)) {
        setNotice({
          message:
            deleteError instanceof Error
              ? deleteError.message
              : 'خطا در حذف قیمت محصول',
          severity: 'error',
        });
      }
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <CrudModal title={`قیمت محصول «${product.name}»`} size="large">
      {error && (
        <p className={styles.error} role="alert">
          {error}
        </p>
      )}

      {notice && (
        <p
          className={
            notice.severity === 'success'
              ? styles.successNotice
              : styles.errorNotice
          }
          role="status"
        >
          {notice.message}
        </p>
      )}

      {loading ? (
        <p className={styles.loading}>در حال بارگذاری...</p>
      ) : (
        <>
          <form className={styles.priceForm} onSubmit={handleAdd} noValidate>
            <div className={`${styles.field} ${styles.priceTypeField}`}>
              <label className={styles.label} htmlFor="price-type">
                نوع قیمت *
              </label>
              <select
                className={styles.select}
                id="price-type"
                value={selectedTypeId}
                aria-invalid={Boolean(typeError)}
                disabled={saving || availableTypes.length === 0}
                onChange={(event) => {
                  setSelectedTypeId(event.target.value);
                  setTypeError('');
                  setNotice(null);
                }}
              >
                <option value="">انتخاب نوع قیمت</option>
                {availableTypes.map((type) => (
                  <option key={type.id} value={type.id}>
                    {type.title}
                  </option>
                ))}
              </select>
              {typeError && (
                <span className={styles.fieldError}>{typeError}</span>
              )}
              {availableTypes.length === 0 && (
                <span className={styles.hint}>
                  برای همه انواع قیمت، قیمت ثبت شده است.
                </span>
              )}
            </div>

            <div className={`${styles.field} ${styles.priceAmountField}`}>
              <label className={styles.label} htmlFor="price-amount">
                قیمت *
              </label>
              <input
                className={styles.input}
                id="price-amount"
                type="number"
                min={0}
                step={1}
                inputMode="numeric"
                dir="ltr"
                value={amount}
                aria-invalid={Boolean(amountError)}
                disabled={saving || availableTypes.length === 0}
                onChange={(event) => {
                  setAmount(event.target.value);
                  setAmountError('');
                  setNotice(null);
                }}
              />
              {amountError && (
                <span className={styles.fieldError}>{amountError}</span>
              )}
            </div>

            <button
              className={styles.primaryButton}
              type="submit"
              disabled={saving || availableTypes.length === 0}
            >
              {saving ? 'در حال ثبت...' : 'ثبت قیمت'}
            </button>
          </form>

          <div className={styles.priceListWrapper}>
            <h3 className={styles.priceListTitle}>قیمت‌های ثبت‌شده</h3>

            {prices.length === 0 ? (
              <p className={styles.emptyPrices}>
                هنوز قیمتی برای این محصول ثبت نشده است.
              </p>
            ) : (
              <ul className={styles.priceList}>
                {prices.map((price) => (
                  <li className={styles.priceRow} key={price.id}>
                    <span className={styles.priceTypeName}>
                      {price.price_type?.title ??
                        priceTypes.find((type) => type.id === price.price_type_id)
                          ?.title ??
                        `نوع قیمت ${price.price_type_id}`}
                    </span>
                    <span className={styles.priceAmountValue} dir="ltr">
                      {formatAmount(price.amount)}
                    </span>
                    <button
                      type="button"
                      className={styles.removePriceButton}
                      title="حذف قیمت"
                      aria-label="حذف قیمت"
                      disabled={deletingId === price.id}
                      onClick={() => void handleDelete(price)}
                    >
                      <span className="material-symbols-rounded" aria-hidden="true">
                        delete
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </>
      )}

      <div className={styles.formActions}>
        <button
          className={styles.secondaryButton}
          type="button"
          onClick={onClose}
          disabled={saving || deletingId !== null}
        >
          بستن
        </button>
      </div>
    </CrudModal>
  );
}
