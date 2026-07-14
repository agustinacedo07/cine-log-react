import type { MediaType, NormalizedMovie, TMDBDetails, TMDBSummary } from '../types/movie';

/**
 * TMDB devuelve "title" para películas y "name" para series, "release_date"
 * vs "first_air_date", etc. Centralizamos aquí esa diferencia para que el
 * resto de la app (componentes, páginas) trabaje SIEMPRE con la misma forma
 * de objeto: NormalizedMovie. Así si mañana cambiamos de proveedor de datos,
 * solo tocamos este fichero.
 */
export function normalizeMovie(
  raw: TMDBSummary | TMDBDetails,
  mediaType: MediaType
): NormalizedMovie {
  const releaseDate = raw.release_date || raw.first_air_date || '';

  return {
    tmdbId: raw.id,
    mediaType,
    title: raw.title || raw.name || 'Sin título',
    posterPath: raw.poster_path,
    backdropPath: raw.backdrop_path,
    overview: raw.overview,
    releaseYear: releaseDate ? releaseDate.slice(0, 4) : '—',
    voteAverage: raw.vote_average,
    genreIds: raw.genre_ids || ('genres' in raw ? raw.genres.map((g) => g.id) : []),
  };
}

const IMAGE_BASE = 'https://image.tmdb.org/t/p';

export function posterUrl(path: string | null, size: 'w200' | 'w342' | 'w500' = 'w342') {
  if (!path) return null;
  return `${IMAGE_BASE}/${size}${path}`;
}

export function backdropUrl(path: string | null, size: 'w780' | 'w1280' = 'w1280') {
  if (!path) return null;
  return `${IMAGE_BASE}/${size}${path}`;
}
