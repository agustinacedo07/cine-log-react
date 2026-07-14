import type { LibraryEntry } from '../types/movie';

/**
 * Este es el "contrato" que debe cumplir cualquier forma de guardar tu
 * biblioteca: ahora mismo en el navegador (localStorage), y en el futuro
 * en un backend propio (fetch a tu API).
 *
 * La idea (patrón Repository): el resto de la app (Context, hooks,
 * páginas) SOLO habla con esta interfaz, nunca con localStorage
 * directamente. El día que tengas un backend, escribes una clase nueva
 * (ApiLibraryRepository) que cumpla esta misma interfaz, cambias una
 * línea al final del fichero, y ya está: nada más se entera del cambio.
 */
export interface LibraryRepository {
  getAll(): Promise<LibraryEntry[]>;
  save(entry: LibraryEntry): Promise<LibraryEntry>;
  remove(id: string): Promise<void>;
}

const STORAGE_KEY = 'cinelog:library';

class LocalStorageLibraryRepository implements LibraryRepository {
  private read(): LibraryEntry[] {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    try {
      return JSON.parse(raw) as LibraryEntry[];
    } catch {
      return [];
    }
  }

  private write(entries: LibraryEntry[]): void {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
  }

  async getAll(): Promise<LibraryEntry[]> {
    // Simulamos latencia mínima de red para que el patrón de "loading"
    // que usamos en la UI funcione igual el día que esto sea un fetch real.
    return this.read();
  }

  async save(entry: LibraryEntry): Promise<LibraryEntry> {
    const entries = this.read();
    const index = entries.findIndex((e) => e.id === entry.id);
    if (index >= 0) {
      entries[index] = entry;
    } else {
      entries.push(entry);
    }
    this.write(entries);
    return entry;
  }

  async remove(id: string): Promise<void> {
    const entries = this.read().filter((e) => e.id !== id);
    this.write(entries);
  }
}

/**
 * Ejemplo de cómo sería la versión "backend" (déjala comentada de
 * referencia para cuando la necesites):
 *
 * class ApiLibraryRepository implements LibraryRepository {
 *   private baseUrl = 'https://tu-api.com/api/library';
 *
 *   async getAll() {
 *     const res = await fetch(this.baseUrl);
 *     return res.json();
 *   }
 *   async save(entry: LibraryEntry) {
 *     const res = await fetch(`${this.baseUrl}/${entry.id}`, {
 *       method: 'PUT',
 *       headers: { 'Content-Type': 'application/json' },
 *       body: JSON.stringify(entry),
 *     });
 *     return res.json();
 *   }
 *   async remove(id: string) {
 *     await fetch(`${this.baseUrl}/${id}`, { method: 'DELETE' });
 *   }
 * }
 */

// 👉 Punto único de cambio: el día de mañana sustituyes esta línea por
// `new ApiLibraryRepository()` y toda la app sigue funcionando igual.
export const libraryRepository: LibraryRepository = new LocalStorageLibraryRepository();
