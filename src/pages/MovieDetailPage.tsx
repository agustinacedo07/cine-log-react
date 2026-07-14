import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { getDetails } from '../api/tmdb';
import type { MediaType, TMDBDetails, WatchStatus } from '../types/movie';
import { backdropUrl, normalizeMovie, posterUrl } from '../utils/normalize';
import { Loader } from '../components/common/Loader';
import { EmptyState } from '../components/common/EmptyState';
import { StarRating } from '../components/common/StarRating';
import { useLibrary } from '../hooks/useLibrary';
import styles from './MovieDetailPage.module.css';

const STATUS_LABELS: Record<WatchStatus, string> = {
  watched: 'Vista',
  watching: 'Viéndola',
  'want-to-watch': 'Pendiente',
};

export function MovieDetailPage() {
  // useParams lee los segmentos dinámicos de la URL, como
  // useRoute().params en Vue Router.
  const { mediaType, tmdbId } = useParams<{ mediaType: MediaType; tmdbId: string }>();
  const [details, setDetails] = useState<TMDBDetails | null>(null);
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading');
  const { getEntry, upsertEntry } = useLibrary();

  // Efecto que reacciona a cambios en la URL: si el usuario navega de un
  // título a otro, mediaType/tmdbId cambian y este efecto se vuelve a
  // ejecutar. Equivalente a un `watch(() => route.params, …)` en Vue.
  useEffect(() => {
    if (!mediaType || !tmdbId) return;
    let cancelled = false;
    setStatus('loading');
    getDetails(mediaType, Number(tmdbId))
      .then((data) => {
        if (!cancelled) {
          setDetails(data);
          setStatus('ready');
        }
      })
      .catch(() => {
        if (!cancelled) setStatus('error');
      });
    return () => {
      cancelled = true;
    };
  }, [mediaType, tmdbId]);

  if (status === 'loading') return <Loader label="Cargando ficha…" />;
  if (status === 'error' || !details || !mediaType || !tmdbId) {
    return <EmptyState title="No se pudo cargar este título" />;
  }

  const movie = normalizeMovie(details, mediaType);
  const entryId = `${mediaType}-${tmdbId}`;
  const entry = getEntry(entryId);
  const backdrop = backdropUrl(details.backdrop_path);
  const poster = posterUrl(details.poster_path, 'w500');

  // Crea o actualiza la entrada de biblioteca combinando lo que ya había
  // (si existía) con el cambio puntual que llega por parámetro. El patrón
  // es el mismo que un `Object.assign` o spread sobre un objeto reactivo
  // de Vue: partial update, no reemplazo completo.
  function updateEntry(changes: Partial<{ rating: number; status: WatchStatus; notes: string }>) {
    const base = entry ?? {
      id: entryId,
      tmdbId: Number(tmdbId),
      mediaType: mediaType as MediaType,
      title: movie.title,
      posterPath: movie.posterPath,
      releaseYear: movie.releaseYear,
      genreIds: movie.genreIds,
      rating: 0,
      status: 'want-to-watch' as WatchStatus,
      notes: '',
      addedAt: new Date().toISOString(),
      watchedAt: null,
    };

    upsertEntry({
      ...base,
      ...changes,
      watchedAt: changes.status === 'watched' ? new Date().toISOString() : base.watchedAt,
    });
  }

  return (
    <div>
      {backdrop && (
        <div className={styles.backdrop} style={{ backgroundImage: `url(${backdrop})` }}>
          <div className={styles.backdropFade} />
        </div>
      )}

      <div className={`container ${styles.content}`}>
        <div className={styles.posterCol}>
          {poster ? <img src={poster} alt="" className={styles.poster} /> : null}
        </div>

        <div className={styles.info}>
          <h1 className={styles.title}>{movie.title}</h1>
          {details.tagline && <p className={styles.tagline}>{details.tagline}</p>}

          <div className={styles.meta}>
            <span>{movie.releaseYear}</span>
            <span aria-hidden="true">·</span>
            <span>{details.genres.map((g) => g.name).join(', ')}</span>
            {details.runtime ? (
              <>
                <span aria-hidden="true">·</span>
                <span>{details.runtime} min</span>
              </>
            ) : null}
          </div>

          <p className={styles.overview}>{movie.overview}</p>

          <div className={styles.panel}>
            <div className={styles.panelRow}>
              <span className={styles.panelLabel}>Tu valoración</span>
              <StarRating value={entry?.rating ?? 0} onChange={(rating) => updateEntry({ rating })} size="lg" />
            </div>

            <div className={styles.panelRow}>
              <span className={styles.panelLabel}>Estado</span>
              <div className={styles.statusButtons}>
                {(Object.keys(STATUS_LABELS) as WatchStatus[]).map((key) => (
                  <button
                    key={key}
                    type="button"
                    className={`${styles.statusBtn} ${entry?.status === key ? styles.statusActive : ''}`}
                    onClick={() => updateEntry({ status: key })}
                  >
                    {STATUS_LABELS[key]}
                  </button>
                ))}
              </div>
            </div>

            <label className={styles.panelRow}>
              <span className={styles.panelLabel}>Notas</span>
              <textarea
                className={styles.notes}
                rows={3}
                placeholder="Apuntes personales sobre esta película o serie…"
                value={entry?.notes ?? ''}
                onChange={(e) => updateEntry({ notes: e.target.value })}
              />
            </label>
          </div>

          {details.credits?.cast?.length ? (
            <div className={styles.cast}>
              <h2 className={styles.castTitle}>Reparto principal</h2>
              <div className={styles.castList}>
                {details.credits.cast.slice(0, 8).map((actor) => (
                  <span key={actor.id} className={styles.castChip}>
                    {actor.name}
                  </span>
                ))}
              </div>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
