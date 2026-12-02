type UnknownRecord = Record<string, unknown>;

export const SERVER_ERROR_MESSAGE = 'خطای سرور';
export const SERVER_ERROR_EVENT = 'app:server-error';

export class ApiRequestError extends Error {
  isServerError: boolean;

  constructor(message: string, isServerError = false) {
    super(message);
    this.name = 'ApiRequestError';
    this.isServerError = isServerError;
  }
}

function isRecord(value: unknown): value is UnknownRecord {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function firstMessage(value: unknown): string | null {
  if (typeof value === 'string') {
    const trimmed = value.trim();
    return trimmed || null;
  }

  if (Array.isArray(value)) {
    for (const item of value) {
      const message = firstMessage(item);
      if (message) return message;
    }
    return null;
  }

  if (isRecord(value)) {
    for (const item of Object.values(value)) {
      const message = firstMessage(item);
      if (message) return message;
    }
  }

  return null;
}

export function isServerErrorStatus(status: number): boolean {
  return Number.isInteger(status) && status >= 500 && status < 600;
}

/** وضعیت خطا میتواند در هدر HTTP یا (برخی سرویس ها) داخل بدنه باشد. */
export function isApiErrorResponse(response: Response, body: unknown): boolean {
  if (!response.ok) return true;
  if (!isRecord(body)) return false;
  if (body.status === 'error') return true;
  return isServerErrorStatus(resolveApiStatus(200, body));
}

/**
 * برخی پاسخ ها کد وضعیت را در بدنه (و نه هدر HTTP) برمیگردانند.
 */
export function resolveApiStatus(responseStatus: number, body: unknown): number {
  if (!isRecord(body) || body.status == null) return responseStatus;

  if (typeof body.status === 'number') return body.status;

  if (typeof body.status === 'string') {
    const parsed = Number(body.status.trim());
    if (Number.isInteger(parsed)) return parsed;
  }

  return responseStatus;
}

function notifyServerError(): void {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(new Event(SERVER_ERROR_EVENT));
}

export function isServerApiError(error: unknown): boolean {
  return error instanceof ApiRequestError && error.isServerError;
}

/**
 * بک اند گاهی متن خطا را در `message` و گاهی (زمانی که message خالی است) در
 * `data` برمیگرداند. این تابع پیام قابل نمایش را از هر دو حالت استخراج میکند.
 * در خطاهای ۵۰۰ علاوه بر پیام ثابت، رویداد نمایش toast سراسری هم ارسال میشود.
 */
export function getApiErrorMessage(
  body: unknown,
  fallback: string,
  responseStatus?: number,
): string {
  const status = resolveApiStatus(responseStatus ?? 200, body);

  if (isServerErrorStatus(status)) {
    notifyServerError();
    return SERVER_ERROR_MESSAGE;
  }

  if (!isRecord(body)) return fallback;

  return firstMessage(body.message) ?? firstMessage(body.data) ?? fallback;
}
