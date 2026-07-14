// Tipos que representan lo que devuelve la API de TMDB (The Movie Database)
export interface Genre {
  id: number;
  name: string;
}

export type MediaType = 'movie' | 'tv';

// Resultado "resumido" tal y como llega de /search o /discover
export interface TMDBSummary {
  id: number;
  title?: string; // películas
  name?: string; // series
  poster_path: string | null;
  backdrop_path: string | null;
  overview: string;
  release_date?: string;
  first_air_date?: string;
  vote_average: number;
  genre_ids: number[];
  media_type?: MediaType;
}

export interface CastMember {
  id: number;
  name: string;
  character: string;
  profile_path: string | null;
}

// Resultado "completo" tal y como llega de /movie/{id} o /tv/{id}
export interface TMDBDetails extends TMDBSummary {
  genres: Genre[];
  runtime?: number; // películas
  episode_run_time?: number[]; // series
  tagline?: string;
  credits?: { cast: CastMember[] };
}

// --- Modelo propio de la app (lo que nosotros guardamos) ---

export type WatchStatus = 'watched' | 'watching' | 'want-to-watch';

export interface LibraryEntry {
  id: string; // `${mediaType}-${tmdbId}`
  tmdbId: number;
  mediaType: MediaType;
  title: string;
  posterPath: string | null;
  releaseYear: string;
  genreIds: number[];
  rating: number; // 0 (sin valorar) a 5, con medios puntos
  status: WatchStatus;
  notes: string;
  addedAt: string; // ISO date
  watchedAt: string | null;
}

// Forma normalizada que usamos en toda la UI, venga de "summary" o "details"
export interface NormalizedMovie {
  tmdbId: number;
  mediaType: MediaType;
  title: string;
  posterPath: string | null;
  backdropPath: string | null;
  overview: string;
  releaseYear: string;
  voteAverage: number;
  genreIds: number[];
}
