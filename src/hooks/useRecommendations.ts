import { useEffect, useState } from 'react';
import { discoverByGenres } from '../api/tmdb';
import type { TMDBSummary } from '../types/movie';
import { useLibrary } from './useLibrary';

/**
 * Motor de recomendaciones "v1", pensado para crecer con el tiempo:
 * 1. Miramos tus entradas mejor valoradas (4 o 5 estrellas).
 * 2. Contamos qué géneros se repiten más entre ellas.
 * 3. Pedimos a TMDB contenido popular de esos géneros.
 * 4. Quitamos de la lista lo que ya está en tu biblioteca.
 *
 * Cuando tengas backend propio, este hook es el sitio natural para
 * sustituir el cálculo por una llamada a un endpoint /recommendations
 * que haga algo más sofisticado (colaborativo, etc.) sin tocar la UI.
 */
export function useRecommendations() {
  const { entries } = useLibrary();
  const [recommendations, setRecommendations] = useState<TMDBSummary[]>([]);
  const [status, setStatus] = useState<'idle' | 'loading' | 'ready' | 'not-enough-data' | 'error'>(
    'idle'
  );

  useEffect(() => {
    const topRated = entries.filter((e) => e.status === 'watched' && e.rating >= 4);

    if (topRated.length === 0) {
      setStatus('not-enough-data');
      setRecommendations([]);
      return;
    }

    const genreCounts = new Map<number, number>();
    topRated.forEach((entry) => {
      entry.genreIds.forEach((id) => genreCounts.set(id, (genreCounts.get(id) ?? 0) + 1));
    });

    const topGenreIds = Array.from(genreCounts.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 3)
      .map(([id]) => id);

    if (topGenreIds.length === 0) {
      setStatus('not-enough-data');
      return;
    }

    setStatus('loading');
    const alreadyInLibrary = new Set(entries.map((e) => `${e.mediaType}-${e.tmdbId}`));

    Promise.all([discoverByGenres('movie', topGenreIds), discoverByGenres('tv', topGenreIds)])
      .then(([movies, shows]) => {
        const combined = [
          ...movies.map((m) => ({ ...m, media_type: 'movie' as const })),
          ...shows.map((s) => ({ ...s, media_type: 'tv' as const })),
        ]
          .filter((item) => !alreadyInLibrary.has(`${item.media_type}-${item.id}`))
          .sort((a, b) => b.vote_average - a.vote_average)
          .slice(0, 12);

        setRecommendations(combined);
        setStatus('ready');
      })
      .catch(() => setStatus('error'));
    // Recalculamos cada vez que cambia el número/valoración de entradas
    // (usamos entries.length + una suma de ratings como "resumen" barato
    // para no disparar el efecto en cada render sin necesidad real).
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [entries.length, entries.reduce((acc, e) => acc + e.rating, 0)]);

  return { recommendations, status };
}
