'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';
import styles from './styles.module.css';

export default function AdminSidebar() {
  const pathname = usePathname();
  const productSettingsActive =
    pathname.startsWith('/admin/attributes') ||
    pathname.startsWith('/admin/attribute-options') ||
    pathname.startsWith('/admin/price-types');
  const [productSettingsOpen, setProductSettingsOpen] = useState(productSettingsActive);

  const navClass = (href: string) => {
    const active =
      pathname === href ||
      (href === '/admin/products' && pathname.startsWith('/admin/products/'));
    return `${styles.navLink} ${active ? styles.navLinkActive : ''}`;
  };

  return (
    <aside className={styles.sidebar}>
      <h2 className={styles.brand}>پنل ادمین</h2>
      <nav aria-label="منوی ادمین">
        <ul className={styles.navList}>
          <li>
            <Link className={navClass('/admin/home')} href="/admin/home">
              <span className="material-symbols-rounded" aria-hidden="true">dashboard</span>
              داشبورد
            </Link>
          </li>
          <li>
            <Link className={navClass('/admin/heroes')} href="/admin/heroes">
              <span className="material-symbols-rounded" aria-hidden="true">web</span>
              اطلاعات هیرو
            </Link>
          </li>
          <li>
            <Link className={navClass('/admin/site-infos')} href="/admin/site-infos">
              <span className="material-symbols-rounded" aria-hidden="true">contact_page</span>
              اطلاعات سایت
            </Link>
          </li>
          <li className={styles.accordion}>
            <button
              type="button"
              className={`${styles.accordionButton} ${
                productSettingsActive ? styles.navLinkActive : ''
              }`}
              aria-expanded={productSettingsOpen}
              aria-controls="admin-attributes-menu"
              onClick={() => setProductSettingsOpen((open) => !open)}
            >
              <span className="material-symbols-rounded" aria-hidden="true">tune</span>
              ویژگی محصول
              <span
                className={`material-symbols-rounded ${styles.accordionChevron} ${
                  productSettingsOpen ? styles.accordionChevronOpen : ''
                }`}
                aria-hidden="true"
              >
                expand_more
              </span>
            </button>

            {productSettingsOpen && (
              <ul className={styles.subNavList} id="admin-attributes-menu">
                <li>
                  <Link
                    className={`${styles.subNavLink} ${
                      pathname === '/admin/attributes' ? styles.subNavLinkActive : ''
                    }`}
                    href="/admin/attributes"
                  >
                    <span className="material-symbols-rounded" aria-hidden="true">list</span>
                    مدیریت ویژگی ها
                  </Link>
                </li>
                <li>
                  <Link
                    className={`${styles.subNavLink} ${
                      pathname === '/admin/attribute-options'
                        ? styles.subNavLinkActive
                        : ''
                    }`}
                    href="/admin/attribute-options"
                  >
                    <span className="material-symbols-rounded" aria-hidden="true">checklist</span>
                    مدیریت گزینه ها
                  </Link>
                </li>
                <li>
                  <Link
                    className={`${styles.subNavLink} ${
                      pathname === '/admin/price-types'
                        ? styles.subNavLinkActive
                        : ''
                    }`}
                    href="/admin/price-types"
                  >
                    <span className="material-symbols-rounded" aria-hidden="true">sell</span>
                    نوع قیمت
                  </Link>
                </li>
              </ul>
            )}
          </li>
          <li>
            <Link className={navClass('/admin/categories')} href="/admin/categories">
              <span className="material-symbols-rounded" aria-hidden="true">category</span>
              دسته بندی
            </Link>
          </li>
          <li>
            <Link className={navClass('/admin/products')} href="/admin/products">
              <span className="material-symbols-rounded" aria-hidden="true">inventory_2</span>
              محصولات
            </Link>
          </li>
        </ul>
      </nav>
    </aside>
  );
}
