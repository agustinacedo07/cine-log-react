import { useState } from 'react';
import { hasApiKey } from '../api/tmdb';
import { ApiKeyNotice } from '../components/common/ApiKeyNotice';
import { Loader } from '../components/common/Loader';
import { EmptyState } from '../components/common/EmptyState';
import { MovieCard } from '../components/movies/MovieCard';
import { useMovieSearch } from '../hooks/useMovieSearch';
import { useLibrary } from '../hooks/useLibrary';
import { normalizeMovie } from '../utils/normalize';
import styles from './SearchPage.module.css';

export function SearchPage() {
  // Estado local del input: en Vue sería un `ref('')` ligado con v-model.
  // Aquí lo ligamos "a mano" con value + onChange (componente controlado).
  const [query, setQuery] = useState('');
  const { results, status } = useMovieSearch(query);
  const { getEntry } = useLibrary();

  return (
    <div className={`container ${styles.page}`}>
      <h1 className={styles.title}>Buscar</h1>

      {!hasApiKey() && <ApiKeyNotice />}

      <input
        className={styles.input}
        type="search"
        placeholder="Título de una película o serie…"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        autoFocus
      />

      {status === 'loading' && <Loader label="Buscando…" />}

      {status === 'success' && results.length === 0 && (
        <EmptyState title="Sin resultados" description="Prueba con otro título." />
      )}

      {status === 'error' && (
        <EmptyState title="Algo ha fallado" description="Revisa tu conexión e inténtalo de nuevo." />
      )}

      <div className={styles.grid}>
        {results.map((item) => {
          const mediaType = item.media_type ?? 'movie';
          const movie = normalizeMovie(item, mediaType);
          const entry = getEntry(`${mediaType}-${item.id}`);
          return <MovieCard key={`${mediaType}-${item.id}`} movie={movie} rating={entry?.rating} />;
        })}
      </div>
    </div>
  );
}
