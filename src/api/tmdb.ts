import type { Genre, MediaType, TMDBDetails, TMDBSummary } from '../types/movie';

const BASE_URL = 'https://api.themoviedb.org/3';

// La API key se guarda en localStorage (ver SettingsPage) para que puedas
// probar la app sin tener que tocar variables de entorno. Si prefieres usar
// un .env, puedes sustituir esto por import.meta.env.VITE_TMDB_API_KEY.
function getApiKey(): string {
  return localStorage.getItem('cinelog:tmdb_api_key') || '';
}

export class TMDBError extends Error {}

async function tmdbFetch<T>(path: string, params: Record<string, string> = {}): Promise<T> {
  const apiKey = getApiKey();
  if (!apiKey) {
    throw new TMDBError('MISSING_API_KEY');
  }

  const url = new URL(`${BASE_URL}${path}`);
  url.searchParams.set('api_key', apiKey);
  url.searchParams.set('language', 'es-ES');
  Object.entries(params).forEach(([key, value]) => url.searchParams.set(key, value));

  const response = await fetch(url.toString());
  if (!response.ok) {
    throw new TMDBError(`TMDB respondió ${response.status}`);
  }
  return response.json() as Promise<T>;
}

interface SearchResponse {
  results: TMDBSummary[];
  page: number;
  total_pages: number;
}

// Busca películas y series a la vez y las mezcla en una sola lista
export async function searchMulti(query: string): Promise<TMDBSummary[]> {
  if (!query.trim()) return [];
  const data = await tmdbFetch<SearchResponse>('/search/multi', { query });
  return data.results.filter((r) => r.media_type === 'movie' || r.media_type === 'tv');
}

export async function getDetails(mediaType: MediaType, id: number): Promise<TMDBDetails> {
  return tmdbFetch<TMDBDetails>(`/${mediaType}/${id}`, { append_to_response: 'credits' });
}

export async function getGenres(mediaType: MediaType): Promise<Genre[]> {
  const data = await tmdbFetch<{ genres: Genre[] }>(`/genre/${mediaType}/list`);
  return data.genres;
}

// Usado por el motor de recomendaciones: "dame películas/series de estos géneros"
export async function discoverByGenres(
  mediaType: MediaType,
  genreIds: number[]
): Promise<TMDBSummary[]> {
  if (genreIds.length === 0) return [];
  const data = await tmdbFetch<SearchResponse>(`/discover/${mediaType}`, {
    with_genres: genreIds.join(','),
    sort_by: 'popularity.desc',
  });
  return data.results;
}

// Usado en Home como "escaparate": lo más popular de la semana, mezclando
// películas y series.
export async function getTrending(): Promise<TMDBSummary[]> {
  const data = await tmdbFetch<SearchResponse>('/trending/all/week');
  return data.results;
}

export function hasApiKey(): boolean {
  return Boolean(getApiKey());
}

export function saveApiKey(key: string): void {
  localStorage.setItem('cinelog:tmdb_api_key', key.trim());
}
