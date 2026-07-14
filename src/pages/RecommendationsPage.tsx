import { hasApiKey } from '../api/tmdb';
import { ApiKeyNotice } from '../components/common/ApiKeyNotice';
import { Loader } from '../components/common/Loader';
import { EmptyState } from '../components/common/EmptyState';
import { MovieCard } from '../components/movies/MovieCard';
import { useRecommendations } from '../hooks/useRecommendations';
import { normalizeMovie } from '../utils/normalize';
import styles from './RecommendationsPage.module.css';

export function RecommendationsPage() {
  const { recommendations, status } = useRecommendations();

  return (
    <div className={`container ${styles.page}`}>
      <h1 className={styles.title}>Recomendaciones</h1>
      <p className={styles.lead}>
        Calculadas a partir de los géneros de las películas y series que has valorado con 4 o 5
        estrellas.
      </p>

      {!hasApiKey() && <ApiKeyNotice />}

      {status === 'not-enough-data' && (
        <EmptyState
          title="Todavía no hay suficientes datos"
          description="Valora al menos un título con 4 o 5 estrellas y aparecerán recomendaciones aquí."
        />
      )}

      {status === 'loading' && <Loader label="Buscando algo que te pueda gustar…" />}

      {status === 'error' && (
        <EmptyState title="No se pudieron calcular recomendaciones" description="Inténtalo de nuevo más tarde." />
      )}

      {status === 'ready' && (
        <div className={styles.grid}>
          {recommendations.map((item) => (
            <MovieCard key={`${item.media_type}-${item.id}`} movie={normalizeMovie(item, item.media_type ?? 'movie')} />
          ))}
        </div>
      )}
    </div>
  );
}
