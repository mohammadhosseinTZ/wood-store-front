import styles from './styles.module.css';

type Props = {
  title: string;
};

export default function HeroSkeleton({ title }: Props) {
  return (
    <div
      className={styles.heroSkeleton}
      role="status"
      aria-live="polite"
      aria-label="در حال بارگذاری محتوای بخش معرفی"
    >
      <h1 id="hero-title" className={styles.srOnly}>{title}</h1>

      <span className={`${styles.skeletonLine} ${styles.skeletonTitle}`} aria-hidden="true" />
      <span className={`${styles.skeletonLine} ${styles.skeletonSubtitle}`} aria-hidden="true" />
      <span className={`${styles.skeletonLine} ${styles.skeletonText}`} aria-hidden="true" />
      <span className={`${styles.skeletonLine} ${styles.skeletonText} ${styles.skeletonTextShort}`} aria-hidden="true" />
    </div>
  );
}
