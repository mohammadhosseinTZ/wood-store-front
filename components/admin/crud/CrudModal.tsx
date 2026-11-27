import styles from './styles.module.css';

type Props = {
  title: string;
  size?: 'small' | 'large';
  children: React.ReactNode;
};

export default function CrudModal({ title, size = 'small', children }: Props) {
  return (
    <div className={styles.overlay} role="dialog" aria-modal="true">
      <div className={`${styles.dialog} ${size === 'large' ? styles.large : styles.small}`}>
        <h2 className={styles.title}>{title}</h2>
        {children}
      </div>
    </div>
  );
}
