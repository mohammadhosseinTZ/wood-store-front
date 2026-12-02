import styles from './styles.module.css';

export default function HeroSkeleton() {
  return (
    <div
      className={styles.heroSkeleton}
      role="status"
      aria-live="polite"
      aria-label="در حال بارگذاری محتوای بخش معرفی"
    >
      <span className={`${styles.skeletonLine} ${styles.skeletonTitle}`} aria-hidden="true" />
      <span className={`${styles.skeletonLine} ${styles.skeletonSubtitle}`} aria-hidden="true" />
      <span className={`${styles.skeletonLine} ${styles.skeletonText}`} aria-hidden="true" />
      <span className={`${styles.skeletonLine} ${styles.skeletonText} ${styles.skeletonTextShort}`} aria-hidden="true" />
    </div>
  );
}
