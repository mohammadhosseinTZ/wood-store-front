import {
  ApiRequestError,
  getApiErrorMessage,
  isApiErrorResponse,
  isServerErrorStatus,
  resolveApiStatus,
} from '@/lib/api-error';
import { API_BASE_URL } from '@/lib/config';
import type {
  SiteInfo,
  SiteInfoMutationResponse,
  SiteInfoPayload,
  SiteInfosResponse,
  SiteInfoValidationErrors,
} from '@/types/admin/site-infos';

const SITE_INFOS_ENDPOINT = `${API_BASE_URL}/site_infos`;

export class AdminSiteInfoApiError extends ApiRequestError {
  fields?: SiteInfoValidationErrors;

  constructor(
    message: string,
    fields?: SiteInfoValidationErrors,
    isServerError = false,
  ) {
    super(message, isServerError);
    this.name = 'AdminSiteInfoApiError';
    this.fields = fields;
  }
}

async function parseResponse<T>(response: Response): Promise<T> {
  const body = await response.json().catch(() => ({}));

  if (isApiErrorResponse(response, body)) {
    const fields =
      body.data && typeof body.data === 'object' && !Array.isArray(body.data)
        ? (body.data as SiteInfoValidationErrors)
        : undefined;
    const status = resolveApiStatus(response.status, body);

    throw new AdminSiteInfoApiError(
      getApiErrorMessage(body, 'خطا در ارتباط با سرور', response.status),
      fields,
      isServerErrorStatus(status),
    );
  }

  return body as T;
}

export async function getSiteInfos(): Promise<SiteInfo[]> {
  const response = await fetch(SITE_INFOS_ENDPOINT, { cache: 'no-store' });
  const body = await parseResponse<SiteInfosResponse>(response);
  return body.data ?? [];
}

export async function createSiteInfo(
  payload: SiteInfoPayload,
): Promise<SiteInfoMutationResponse> {
  const response = await fetch(SITE_INFOS_ENDPOINT, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  return parseResponse<SiteInfoMutationResponse>(response);
}

export async function deleteSiteInfo(id: number): Promise<SiteInfoMutationResponse> {
  const response = await fetch(`${SITE_INFOS_ENDPOINT}/${id}`, {
    method: 'DELETE',
  });
  return parseResponse<SiteInfoMutationResponse>(response);
}
