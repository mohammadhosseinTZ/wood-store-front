import { API_BASE_URL } from '@/lib/config';
import type { SiteInfo, SiteInfosResponse } from '@/types/site-info';

const SITE_INFOS_ENDPOINT = `${API_BASE_URL}/site_infos`;

export const SITE_INFO_CACHE_TAG = 'site-info';

/**
 * اطلاعات سایت برای هدر و فوتر.
 * چون این اطلاعات کم‌تغییر است، نتیجه در کش Next نگه داشته می‌شود و
 * بعد از ثبت یا حذف در پنل ادمین با تگ زیر باطل می‌شود.
 */
export async function getSiteInfo(): Promise<SiteInfo | null> {
  try {
    const response = await fetch(SITE_INFOS_ENDPOINT, {
      cache: 'force-cache',
      next: { tags: [SITE_INFO_CACHE_TAG] },
    });

    if (!response.ok) {
      throw new Error(`دریافت اطلاعات سایت با خطا مواجه شد (${response.status}).`);
    }

    const body = (await response.json()) as SiteInfosResponse;
    return body.data?.[0] ?? null;
  } catch (loadError) {
    console.error('Failed to load site info:', loadError);
    return null;
  }
}
