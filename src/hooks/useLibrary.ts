import { useContext } from 'react';
import { LibraryContext } from '../context/LibraryContext';

// Hook "de conveniencia": en vez de que cada componente escriba
// useContext(LibraryContext) y tenga que lidiar con el null, centralizamos
// aquí el error si alguien lo usa fuera del <LibraryProvider>.
export function useLibrary() {
  const ctx = useContext(LibraryContext);
  if (!ctx) {
    throw new Error('useLibrary debe usarse dentro de <LibraryProvider>');
  }
  return ctx;
}
