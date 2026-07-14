import styles from './StarRating.module.css';

interface StarRatingProps {
  value: number; // 0 - 5
  onChange?: (value: number) => void; // si no se pasa, es solo lectura
  size?: 'sm' | 'md' | 'lg';
}

const STARS = [1, 2, 3, 4, 5];

/**
 * Componente "controlado": no guarda estado propio de la valoración, la
 * recibe por props (value) y notifica los cambios hacia arriba (onChange).
 * Es el mismo patrón que un v-model de Vue, pero explícito: el padre es
 * quien tiene la "fuente de la verdad".
 */
export function StarRating({ value, onChange, size = 'md' }: StarRatingProps) {
  const readonly = !onChange;

  return (
    <div className={`${styles.stars} ${styles[size]}`} role={readonly ? undefined : 'radiogroup'} aria-label="Valoración">
      {STARS.map((star) => (
        <button
          key={star}
          type="button"
          disabled={readonly}
          className={styles.star}
          aria-label={`${star} de 5 estrellas`}
          aria-pressed={value >= star}
          onClick={() => onChange?.(star)}
        >
          <span className={value >= star ? styles.filled : styles.empty}>★</span>
        </button>
      ))}
    </div>
  );
}
