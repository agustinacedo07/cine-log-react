import { createContext, useEffect, useMemo, useReducer, type ReactNode } from 'react';
import type { LibraryEntry } from '../types/movie';
import { libraryRepository } from '../services/libraryRepository';

interface LibraryState {
  entries: LibraryEntry[];
  status: 'idle' | 'loading' | 'ready' | 'error';
}

type LibraryAction =
  | { type: 'LOAD_START' }
  | { type: 'LOAD_SUCCESS'; payload: LibraryEntry[] }
  | { type: 'LOAD_ERROR' }
  | { type: 'UPSERT_ENTRY'; payload: LibraryEntry }
  | { type: 'REMOVE_ENTRY'; payload: string };

function libraryReducer(state: LibraryState, action: LibraryAction): LibraryState {
  switch (action.type) {
    case 'LOAD_START':
      return { ...state, status: 'loading' };
    case 'LOAD_SUCCESS':
      return { entries: action.payload, status: 'ready' };
    case 'LOAD_ERROR':
      return { ...state, status: 'error' };
    case 'UPSERT_ENTRY': {
      const exists = state.entries.some((e) => e.id === action.payload.id);
      const entries = exists
        ? state.entries.map((e) => (e.id === action.payload.id ? action.payload : e))
        : [...state.entries, action.payload];
      return { ...state, entries };
    }
    case 'REMOVE_ENTRY':
      return { ...state, entries: state.entries.filter((e) => e.id !== action.payload) };
    default:
      return state;
  }
}

export interface LibraryContextValue {
  entries: LibraryEntry[];
  status: LibraryState['status'];
  upsertEntry: (entry: LibraryEntry) => Promise<void>;
  removeEntry: (id: string) => Promise<void>;
  getEntry: (id: string) => LibraryEntry | undefined;
}

// eslint-disable-next-line react-refresh/only-export-components
export const LibraryContext = createContext<LibraryContextValue | null>(null);

export function LibraryProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(libraryReducer, { entries: [], status: 'idle' });

  // Equivalente a un onMounted(): cargamos la biblioteca una vez al montar
  // el Provider (que envuelve toda la app en App.tsx).
  useEffect(() => {
    let cancelled = false;
    dispatch({ type: 'LOAD_START' });
    libraryRepository
      .getAll()
      .then((entries) => {
        if (!cancelled) dispatch({ type: 'LOAD_SUCCESS', payload: entries });
      })
      .catch(() => {
        if (!cancelled) dispatch({ type: 'LOAD_ERROR' });
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const upsertEntry = async (entry: LibraryEntry) => {
    const saved = await libraryRepository.save(entry);
    dispatch({ type: 'UPSERT_ENTRY', payload: saved });
  };

  const removeEntry = async (id: string) => {
    await libraryRepository.remove(id);
    dispatch({ type: 'REMOVE_ENTRY', payload: id });
  };

  const getEntry = (id: string) => state.entries.find((e) => e.id === id);

  // useMemo evita recrear el objeto de contexto (y por tanto re-renders en
  // cascada) en cada render del Provider si las dependencias no cambian.
  const value = useMemo(
    () => ({ entries: state.entries, status: state.status, upsertEntry, removeEntry, getEntry }),
    [state.entries, state.status]
  );

  return <LibraryContext.Provider value={value}>{children}</LibraryContext.Provider>;
}
