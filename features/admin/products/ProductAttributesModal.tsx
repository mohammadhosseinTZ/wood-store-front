'use client';

import { useEffect, useMemo, useState } from 'react';
import CrudModal from '@/components/admin/crud/CrudModal';
import { isServerApiError } from '@/lib/api-error';
import {
  AdminProductAttributeApiError,
  createProductAttribute,
  deleteProductAttribute,
  getAttributesList,
  getProductAttributesForProduct,
} from '@/services/admin/product-attributes';
import type {
  AdminAttributeWithOptions,
  AdminProductAttribute,
} from '@/types/admin/product-attributes';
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

export default function ProductAttributesModal({ product, onClose }: Props) {
  const [attributes, setAttributes] = useState<AdminAttributeWithOptions[]>([]);
  const [records, setRecords] = useState<AdminProductAttribute[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [reloadToken, setReloadToken] = useState(0);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState<Notice | null>(null);

  useEffect(() => {
    let cancelled = false;

    Promise.all([
      getAttributesList(),
      getProductAttributesForProduct(product.id),
    ])
      .then(([attributeList, productAttributes]) => {
        if (cancelled) return;
        setAttributes(attributeList);
        setRecords(productAttributes);
        setError('');
      })
      .catch((loadError: unknown) => {
        if (cancelled || isServerApiError(loadError)) return;
        setError(
          loadError instanceof Error
            ? loadError.message
            : 'خطا در بارگذاری ویژگی‌های محصول',
        );
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [product.id, reloadToken]);

  const optionToAttribute = useMemo(() => {
    const map = new Map<number, number>();
    attributes.forEach((attribute) => {
      attribute.options?.forEach((option) => {
        map.set(option.id, attribute.id);
      });
    });
    return map;
  }, [attributes]);

  const recordByAttribute = useMemo(() => {
    const map = new Map<number, AdminProductAttribute>();
    records.forEach((record) => {
      const attributeId = optionToAttribute.get(record.attribute_option_id);
      if (attributeId != null) map.set(attributeId, record);
    });
    return map;
  }, [records, optionToAttribute]);

  const selectedItems = useMemo(
    () =>
      attributes.flatMap((attribute) => {
        const record = recordByAttribute.get(attribute.id);
        if (!record) return [];
        const option = attribute.options?.find(
          (item) => item.id === record.attribute_option_id,
        );
        if (!option) return [];
        return [{ id: record.id, label: `${attribute.name}: ${option.value}` }];
      }),
    [attributes, recordByAttribute],
  );

  const reloadRecords = async () => {
    const productAttributes = await getProductAttributesForProduct(product.id);
    setRecords(productAttributes);
  };

  const handleChange = async (
    attribute: AdminAttributeWithOptions,
    value: string,
  ) => {
    const optionId = value === '' ? null : Number(value);
    const existing = recordByAttribute.get(attribute.id) ?? null;
    const currentOptionId = existing?.attribute_option_id ?? null;

    if (currentOptionId === optionId) return;

    setNotice(null);
    setSaving(true);

    try {
      if (existing) {
        await deleteProductAttribute(existing.id);
        setRecords((current) =>
          current.filter((record) => record.id !== existing.id),
        );
      }

      if (optionId) {
        const response = await createProductAttribute({
          product_id: product.id,
          attribute_option_id: optionId,
        });
        const created = response.data as AdminProductAttribute;
        setRecords((current) => [...current, created]);
      }

      setNotice({
        message: 'ویژگی‌های محصول با موفقیت به‌روزرسانی شد.',
        severity: 'success',
      });
    } catch (changeError) {
      if (!isServerApiError(changeError)) {
        if (
          changeError instanceof AdminProductAttributeApiError &&
          changeError.fields
        ) {
          const message =
            changeError.fields.attribute_option_id?.[0] ??
            changeError.fields.product_id?.[0];
          setNotice({
            message: message ?? changeError.message,
            severity: 'error',
          });
        } else {
          setNotice({
            message:
              changeError instanceof Error
                ? changeError.message
                : 'خطا در ذخیره ویژگی محصول',
            severity: 'error',
          });
        }
      }

      // ممکن است حذف انجام شده باشد ولی ثبت جدید نه؛ وضعیت را از سرور همگام می‌کنیم.
      await reloadRecords().catch(() => undefined);
    } finally {
      setSaving(false);
    }
  };

  const handleRetry = () => {
    setLoading(true);
    setError('');
    setReloadToken((token) => token + 1);
  };

  return (
    <CrudModal title={`ویژگی‌های محصول «${product.name}»`} size="large">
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
            {attributes.length === 0 ? (
              <p className={styles.emptyPrices}>
                هنوز ویژگی‌ای ثبت نشده است. ابتدا از بخش «ویژگی محصول» ویژگی و
                گزینه‌های آن را بسازید.
              </p>
            ) : (
              <div className={styles.attributeGrid}>
                {attributes.map((attribute) => {
                  const selectedRecord = recordByAttribute.get(attribute.id);
                  const options = attribute.options ?? [];

                  return (
                    <div className={styles.attributeRow} key={attribute.id}>
                      <label
                        className={styles.label}
                        htmlFor={`product-attribute-${attribute.id}`}
                      >
                        {attribute.name}
                        {attribute.unit && (
                          <small className={styles.attributeUnit}>
                            ({attribute.unit})
                          </small>
                        )}
                      </label>
                      <select
                        className={styles.select}
                        id={`product-attribute-${attribute.id}`}
                        value={selectedRecord?.attribute_option_id ?? ''}
                        disabled={saving || options.length === 0}
                        onChange={(event) =>
                          void handleChange(attribute, event.target.value)
                        }
                      >
                        <option value="">انتخاب نشده</option>
                        {options.map((option) => (
                          <option key={option.id} value={option.id}>
                            {option.value}
                          </option>
                        ))}
                      </select>
                      {options.length === 0 && (
                        <span className={styles.hint}>
                          برای این ویژگی گزینه‌ای ثبت نشده است.
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>
            )}

            <div className={styles.attributeSummary}>
              <span className={styles.attributeCount}>
                تعداد انتخاب‌شده: {selectedItems.length.toLocaleString('fa-IR')}
              </span>
              {selectedItems.length > 0 && (
                <ul className={styles.selectedAttributeList}>
                  {selectedItems.map((item) => (
                    <li key={item.id}>{item.label}</li>
                  ))}
                </ul>
              )}
            </div>
          </>
        )
      )}

      <div className={styles.formActions}>
        <button
          className={styles.secondaryButton}
          type="button"
          onClick={onClose}
          disabled={saving}
        >
          بستن
        </button>
      </div>
    </CrudModal>
  );
}
