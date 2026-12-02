export const ROW_NUMBER_FIELD = 'row_number' as const;

/** شماره ردیف ها را با ارقام فارسی نمایش میدهد (۱، ۲، ۳، ...). */
export function formatRowNumber(value: number): string {
  return Number.isFinite(value) ? value.toLocaleString('fa-IR') : '—';
}

/**
 * بهجای نمایش id دیتابیس، برای هر ردیف یک شماره ترتیبی میسازد.
 * اگر صفحة دوم وجود داشته باشد شمارهها با توجه به اندازة صفحه ادامه پیدا میکنند.
 */
export function withRowNumbers<T extends object>(
  rows: T[],
  page = 0,
  pageSize?: number,
): (T & { [ROW_NUMBER_FIELD]: number })[] {
  const size = pageSize && pageSize > 0 ? pageSize : rows.length;
  const start = Math.max(0, page) * size + 1;

  return rows.map((row, index) => ({
    ...row,
    [ROW_NUMBER_FIELD]: start + index,
  }));
}
