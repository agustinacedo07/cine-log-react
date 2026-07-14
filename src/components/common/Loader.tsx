import styles from './Loader.module.css';

export function Loader({ label = 'Cargando…' }: { label?: string }) {
  return (
    <div className={styles.wrap} role="status">
      <div className={styles.reel} aria-hidden="true" />
      <span>{label}</span>
    </div>
  );
}
