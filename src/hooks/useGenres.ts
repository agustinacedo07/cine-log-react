import { useEffect, useState } from 'react';
import { getGenres } from '../api/tmdb';
import type { Genre } from '../types/movie';

// Caché muy simple a nivel de módulo: como los géneros casi no cambian,
// evitamos volver a pedirlos a la API cada vez que se monta un componente.
const cache: { movie?: Genre[]; tv?: Genre[] } = {};

export function useGenres() {
  const [genres, setGenres] = useState<Genre[]>([...(cache.movie ?? []), ...(cache.tv ?? [])]);

  useEffect(() => {
    if (cache.movie && cache.tv) return;

    Promise.all([getGenres('movie'), getGenres('tv')])
      .then(([movieGenres, tvGenres]) => {
        cache.movie = movieGenres;
        cache.tv = tvGenres;
        const merged = [...movieGenres, ...tvGenres];
        const unique = Array.from(new Map(merged.map((g) => [g.id, g])).values());
        setGenres(unique);
      })
      .catch(() => {
        // Si falla (p. ej. sin API key todavía), simplemente no mostramos nombres de género
      });
  }, []);

  const genreName = (id: number) => genres.find((g) => g.id === id)?.name ?? '';

  return { genres, genreName };
}
