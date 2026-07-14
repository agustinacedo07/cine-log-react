import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getTrending, hasApiKey, TMDBError } from '../api/tmdb';
import type { TMDBSummary } from '../types/movie';
import { normalizeMovie } from '../utils/normalize';
import { ApiKeyNotice } from '../components/common/ApiKeyNotice';
import { Loader } from '../components/common/Loader';
import { MovieCard } from '../components/movies/MovieCard';
import { useLibrary } from '../hooks/useLibrary';
import styles from './HomePage.module.css';

export function HomePage() {
  const { entries } = useLibrary();
  const [trending, setTrending] = useState<TMDBSummary[]>([]);
  const [status, setStatus] = useState<'idle' | 'loading' | 'ready' | 'error' | 'missing-key'>('idle');

  useEffect(() => {
    if (!hasApiKey()) {
      setStatus('missing-key');
      return;
    }
    setStatus('loading');
    getTrending()
      .then((data) => {
        setTrending(data.slice(0, 12));
        setStatus('ready');
      })
      .catch((err) => setStatus(err instanceof TMDBError ? 'missing-key' : 'error'));
  }, []);

  const watched = entries.filter((e) => e.status === 'watched');
  const avgRating = watched.length
    ? (watched.reduce((sum, e) => sum + e.rating, 0) / watched.length).toFixed(1)
    : '—';

  return (
    <div>
      <section className={styles.hero}>
        <div className={`container ${styles.heroInner}`}>
          <p className={styles.eyebrow}>Tu diario de cine y series</p>
          <h1 className={styles.heroTitle}>
            Lleva la cuenta de <span className={styles.heroAccent}>todo lo que ves</span>
          </h1>
          <p className={styles.heroLead}>
            Busca un título, valóralo del 1 al 5, y deja que CineLog encuentre patrones en tu
            propio gusto para recomendarte lo siguiente.
          </p>
          <div className={styles.stats}>
            <div className={styles.stat}>
              <span className={styles.statValue}>{watched.length}</span>
              <span className={styles.statLabel}>vistas</span>
            </div>
            <div className={styles.stat}>
              <span className={styles.statValue}>{avgRating}</span>
              <span className={styles.statLabel}>valoración media</span>
            </div>
            <div className={styles.stat}>
              <span className={styles.statValue}>
                {entries.filter((e) => e.status === 'want-to-watch').length}
              </span>
              <span className={styles.statLabel}>pendientes</span>
            </div>
          </div>
          <Link to="/buscar" className={styles.cta}>
            Buscar un título →
          </Link>
        </div>
      </section>

      <section className={`container ${styles.section}`}>
        <h2 className={styles.sectionTitle}>Tendencias esta semana</h2>

        {status === 'missing-key' && <ApiKeyNotice />}
        {status === 'loading' && <Loader label="Cargando tendencias…" />}
        {status === 'error' && <p className={styles.error}>No se pudieron cargar las tendencias.</p>}

        {status === 'ready' && (
          <div className={styles.grid}>
            {trending.map((item) => {
              const mediaType = item.media_type ?? 'movie';
              return (
                <MovieCard key={`${mediaType}-${item.id}`} movie={normalizeMovie(item, mediaType)} />
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
