import { useMemo, useState } from 'react';
import { LibraryCard } from '../components/movies/LibraryCard';
import { EmptyState } from '../components/common/EmptyState';
import { useLibrary } from '../hooks/useLibrary';
import { useGenres } from '../hooks/useGenres';
import styles from './RankingsPage.module.css';

type SortKey = 'rating' | 'year' | 'title';

export function RankingsPage() {
  const { entries } = useLibrary();
  const { genres, genreName } = useGenres();
  const [sortKey, setSortKey] = useState<SortKey>('rating');
  const [genreFilter, setGenreFilter] = useState<number | 'all'>('all');

  const watched = entries.filter((e) => e.status === 'watched' && e.rating > 0);

  // Solo mostramos en el filtro los géneros que realmente aparecen entre
  // tus títulos vistos, para no listar 19 géneros de TMDB cuando solo has
  // valorado títulos de 4.
  const usedGenreIds = useMemo(() => {
    const ids = new Set<number>();
    watched.forEach((e) => e.genreIds.forEach((id) => ids.add(id)));
    return ids;
  }, [watched]);

  const availableGenres = genres.filter((g) => usedGenreIds.has(g.id));

  const ranked = useMemo(() => {
    const filtered =
      genreFilter === 'all' ? watched : watched.filter((e) => e.genreIds.includes(genreFilter));

    return [...filtered].sort((a, b) => {
      if (sortKey === 'rating') return b.rating - a.rating;
      if (sortKey === 'year') return (b.releaseYear || '0').localeCompare(a.releaseYear || '0');
      return a.title.localeCompare(b.title);
    });
  }, [watched, genreFilter, sortKey]);

  return (
    <div className={`container ${styles.page}`}>
      <h1 className={styles.title}>Rankings</h1>
      <p className={styles.lead}>Tus títulos vistos y valorados, ordenados como prefieras.</p>

      <div className={styles.controls}>
        <div className={styles.control}>
          <label htmlFor="sort">Ordenar por</label>
          <select id="sort" value={sortKey} onChange={(e) => setSortKey(e.target.value as SortKey)}>
            <option value="rating">Mejor valoradas</option>
            <option value="year">Año (recientes primero)</option>
            <option value="title">Título (A-Z)</option>
          </select>
        </div>

        {availableGenres.length > 0 && (
          <div className={styles.control}>
            <label htmlFor="genre">Género</label>
            <select
              id="genre"
              value={genreFilter}
              onChange={(e) => setGenreFilter(e.target.value === 'all' ? 'all' : Number(e.target.value))}
            >
              <option value="all">Todos</option>
              {availableGenres.map((g) => (
                <option key={g.id} value={g.id}>
                  {g.name}
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      {ranked.length === 0 ? (
        <EmptyState
          title="Aún no hay ranking"
          description="Marca títulos como vistos y valóralos para verlos aquí ordenados."
        />
      ) : (
        <ol className={styles.list}>
          {ranked.map((entry, index) => (
            <li key={entry.id} className={styles.item}>
              <span className={styles.rank}>{String(index + 1).padStart(2, '0')}</span>
              <div className={styles.cardWrap}>
                <LibraryCard entry={entry} />
              </div>
              {entry.genreIds.length > 0 && (
                <span className={styles.genreTag}>{genreName(entry.genreIds[0])}</span>
              )}
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}
