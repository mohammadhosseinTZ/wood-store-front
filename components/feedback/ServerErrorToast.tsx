'use client';

import { useEffect, useState } from 'react';
import AdminToast from '@/components/admin/feedback/AdminToast';
import { SERVER_ERROR_EVENT, SERVER_ERROR_MESSAGE } from '@/lib/api-error';

/**
 * تمام سرویس ها هنگام دریافت پاسخ ۵۰۰ این رویداد را ارسال میکنند؛
 * بنابراین نیازی نیست هر صفحه بهطور جداگانه خطای سرور را نمایش دهد.
 */
export default function ServerErrorToast() {
  const [eventCount, setEventCount] = useState(0);

  useEffect(() => {
    const handleServerError = () => setEventCount((count) => count + 1);

    window.addEventListener(SERVER_ERROR_EVENT, handleServerError);
    return () => window.removeEventListener(SERVER_ERROR_EVENT, handleServerError);
  }, []);

  return (
    <AdminToast
      key={eventCount}
      open={eventCount > 0}
      message={SERVER_ERROR_MESSAGE}
      severity="error"
      onClose={() => setEventCount(0)}
    />
  );
}
