import { useEffect, useState } from 'react';
import { searchMulti, TMDBError } from '../api/tmdb';
import type { TMDBSummary } from '../types/movie';
import { useDebounce } from './useDebounce';

type SearchStatus = 'idle' | 'loading' | 'success' | 'error' | 'missing-key';

export function useMovieSearch(query: string) {
  const [results, setResults] = useState<TMDBSummary[]>([]);
  const [status, setStatus] = useState<SearchStatus>('idle');
  const debouncedQuery = useDebounce(query, 400);

  useEffect(() => {
    if (!debouncedQuery.trim()) {
      setResults([]);
      setStatus('idle');
      return;
    }

    let cancelled = false;
    setStatus('loading');

    searchMulti(debouncedQuery)
      .then((data) => {
        if (cancelled) return;
        setResults(data);
        setStatus('success');
      })
      .catch((err) => {
        if (cancelled) return;
        if (err instanceof TMDBError && err.message === 'MISSING_API_KEY') {
          setStatus('missing-key');
        } else {
          setStatus('error');
        }
      });

    return () => {
      cancelled = true;
    };
  }, [debouncedQuery]);

  return { results, status };
}
