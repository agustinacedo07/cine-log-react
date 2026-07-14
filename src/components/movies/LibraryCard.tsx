import { Link } from 'react-router-dom';
import type { LibraryEntry } from '../../types/movie';
import { posterUrl } from '../../utils/normalize';
import { StarRating } from '../common/StarRating';
import styles from './LibraryCard.module.css';

const STATUS_LABELS = {
  watched: 'Vista',
  watching: 'Viéndola',
  'want-to-watch': 'Pendiente',
} as const;

// A diferencia de MovieCard (que pinta resultados "en bruto" de TMDB),
// esta tarjeta pinta una LibraryEntry: lo que TÚ has guardado, con tu
// valoración y tu estado, no datos en vivo de la API.
export function LibraryCard({ entry }: { entry: LibraryEntry }) {
  const poster = posterUrl(entry.posterPath);

  return (
    <Link to={`/titulo/${entry.mediaType}/${entry.tmdbId}`} className={styles.card}>
      <div className={styles.posterWrap}>
        {poster ? (
          <img src={poster} alt="" loading="lazy" className={styles.poster} />
        ) : (
          <div className={styles.posterFallback}>🎬</div>
        )}
        <span className={styles.statusBadge}>{STATUS_LABELS[entry.status]}</span>
      </div>
      <div className={styles.body}>
        <h3 className={styles.title}>{entry.title}</h3>
        <span className={styles.year}>{entry.releaseYear}</span>
        <StarRating value={entry.rating} size="sm" />
      </div>
    </Link>
  );
}
