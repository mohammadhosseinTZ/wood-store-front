import AdminGuard from './AdminGuard';
import AdminNavbar from './AdminNavbar';
import AdminSidebar from './AdminSidebar';
import styles from './styles.module.css';

export default function AdminShell({ children }: { children: React.ReactNode }) {
  return (
    <AdminGuard>
      <div className={styles.shell}>
        <AdminSidebar />
        <div className={styles.main}>
          <AdminNavbar />
          <main className={styles.content}>{children}</main>
        </div>
      </div>
    </AdminGuard>
  );
}
