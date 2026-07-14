import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import type { WatchStatus } from '../types/movie';
import { LibraryCard } from '../components/movies/LibraryCard';
import { EmptyState } from '../components/common/EmptyState';
import { Button } from '../components/common/Button';
import { useLibrary } from '../hooks/useLibrary';
import styles from './LibraryPage.module.css';

type Filter = 'all' | WatchStatus;

const FILTERS: { key: Filter; label: string }[] = [
  { key: 'all', label: 'Todas' },
  { key: 'watched', label: 'Vistas' },
  { key: 'watching', label: 'Viéndolas' },
  { key: 'want-to-watch', label: 'Pendientes' },
];

export function LibraryPage() {
  const { entries, status } = useLibrary();
  const [filter, setFilter] = useState<Filter>('all');

  // useMemo: recalculamos la lista filtrada solo cuando cambian `entries`
  // o `filter`, no en cada render. Es el equivalente a un `computed()` de
  // Vue que depende de un ref reactivo.
  const filtered = useMemo(
    () => (filter === 'all' ? entries : entries.filter((e) => e.status === filter)),
    [entries, filter]
  );

  const sorted = [...filtered].sort(
    (a, b) => new Date(b.addedAt).getTime() - new Date(a.addedAt).getTime()
  );

  return (
    <div className={`container ${styles.page}`}>
      <h1 className={styles.title}>Mi biblioteca</h1>

      <div className={styles.filters}>
        {FILTERS.map((f) => (
          <button
            key={f.key}
            className={`${styles.filterBtn} ${filter === f.key ? styles.filterActive : ''}`}
            onClick={() => setFilter(f.key)}
          >
            {f.label}
          </button>
        ))}
      </div>

      {status === 'loading' && <p className={styles.hint}>Cargando tu biblioteca…</p>}

      {status === 'ready' && sorted.length === 0 && (
        <EmptyState
          title="Todavía no hay nada aquí"
          description="Busca una película o serie y añádela valorándola."
          action={
            <Link to="/buscar">
              <Button>Buscar un título</Button>
            </Link>
          }
        />
      )}

      <div className={styles.grid}>
        {sorted.map((entry) => (
          <LibraryCard key={entry.id} entry={entry} />
        ))}
      </div>
    </div>
  );
}
