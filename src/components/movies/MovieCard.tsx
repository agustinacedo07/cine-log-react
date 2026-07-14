import { Link } from 'react-router-dom';
import type { NormalizedMovie } from '../../types/movie';
import { posterUrl } from '../../utils/normalize';
import { StarRating } from '../common/StarRating';
import styles from './MovieCard.module.css';

interface MovieCardProps {
  movie: NormalizedMovie;
  /** Valoración ya guardada por el usuario, si existe (viene de LibraryEntry) */
  rating?: number;
}

// Componente "de presentación": no sabe nada de contexto ni de TMDB, solo
// recibe datos ya normalizados por props y los pinta. Fácil de reutilizar
// en Home, Search, Rankings y Recomendaciones.
export function MovieCard({ movie, rating }: MovieCardProps) {
  const poster = posterUrl(movie.posterPath);
  const to = `/titulo/${movie.mediaType}/${movie.tmdbId}`;

  return (
    <Link to={to} className={styles.card}>
      <div className={styles.posterWrap}>
        {poster ? (
          <img src={poster} alt="" loading="lazy" className={styles.poster} />
        ) : (
          <div className={styles.posterFallback}>🎬</div>
        )}
        <span className={styles.mediaBadge}>{movie.mediaType === 'movie' ? 'Película' : 'Serie'}</span>
        {rating ? (
          <span className={styles.ratingBadge}>★ {rating}</span>
        ) : null}
      </div>
      <div className={styles.body}>
        <h3 className={styles.title}>{movie.title}</h3>
        <div className={styles.meta}>
          <span>{movie.releaseYear}</span>
          <span aria-hidden="true">·</span>
          <span>TMDB {movie.voteAverage.toFixed(1)}</span>
        </div>
        {rating ? <StarRating value={rating} size="sm" /> : null}
      </div>
    </Link>
  );
}
