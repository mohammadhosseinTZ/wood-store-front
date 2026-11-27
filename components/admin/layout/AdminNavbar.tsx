'use client';

import { useRouter } from 'next/navigation';
import { endAdminSession } from '../auth/session';
import styles from './styles.module.css';

export default function AdminNavbar() {
  const router = useRouter();

  const handleLogout = () => {
    endAdminSession();
    router.replace('/admin');
  };

  return (
    <header className={styles.navbar}>
      <p className={styles.welcome}>خوش آمدید</p>
      <button type="button" className={styles.logoutButton} onClick={handleLogout}>
        <span className="material-symbols-rounded" aria-hidden="true">logout</span>
        خروج
      </button>
    </header>
  );
}
