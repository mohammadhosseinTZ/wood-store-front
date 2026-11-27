import styles from './styles.module.css';

export default function DashboardHome() {
  return (
    <section className={styles.dashboard}>
      <h1 className={styles.title}>داشبورد</h1>
      <p className={styles.description}>
        این صفحه محل اصلی پنل مدیریت است و فعلاً فقط ساختار سایدبار و نوبار آن آماده شده است.
      </p>
    </section>
  );
}
