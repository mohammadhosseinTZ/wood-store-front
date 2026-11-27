import styles from './styles.module.css';

type Props = {
  onEdit: () => void;
  onDelete: () => void;
};

export default function CategoryActions({ onEdit, onDelete }: Props) {
  return (
    <div className={styles.actions}>
      <button
        type="button"
        className={styles.iconButton}
        title="ویرایش"
        aria-label="ویرایش"
        onClick={onEdit}
      >
        <span className="material-symbols-rounded" aria-hidden="true">edit</span>
      </button>
      <button
        type="button"
        className={`${styles.iconButton} ${styles.deleteIconButton}`}
        title="حذف"
        aria-label="حذف"
        onClick={onDelete}
      >
        <span className="material-symbols-rounded" aria-hidden="true">delete</span>
      </button>
    </div>
  );
}
