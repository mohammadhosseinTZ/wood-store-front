import Link from 'next/link';
import styles from './styles.module.css';

export default function AdminSidebar() {
  return (
    <aside className={styles.sidebar}>
      <h2 className={styles.brand}>پنل ادمین</h2>
      <nav aria-label="منوی ادمین">
        <ul className={styles.navList}>
          <li>
            <Link className={styles.navLink} href="/admin/home">
              <span className="material-symbols-rounded" aria-hidden="true">dashboard</span>
              داشبورد
            </Link>
          </li>
          <li>
            <Link className={styles.navLink} href="/admin/heroes">
              <span className="material-symbols-rounded" aria-hidden="true">web</span>
              اطلاعات هیرو
            </Link>
          </li>
          <li>
            <Link className={styles.navLink} href="/admin/categories">
              <span className="material-symbols-rounded" aria-hidden="true">category</span>
              دسته بندی
            </Link>
          </li>
          <li>
            <Link className={styles.navLink} href="/admin/attributes">
              <span className="material-symbols-rounded" aria-hidden="true">tune</span>
              ویژگی ها
            </Link>
          </li>
        </ul>
      </nav>
    </aside>
  );
}
