'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { isAdminLoggedIn } from '../auth/session';

export default function AdminGuard({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [allowed, setAllowed] = useState(false);

  useEffect(() => {
    if (!isAdminLoggedIn()) {
      router.replace('/admin');
      return;
    }
    setAllowed(true);
  }, [router]);

  if (!allowed) return null;

  return <>{children}</>;
}
