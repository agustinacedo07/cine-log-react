import { useEffect, useState } from 'react';

// Devuelve una versión "retrasada" del valor: útil para no lanzar una
// petición a la API en cada pulsación de tecla del buscador.
export function useDebounce<T>(value: T, delayMs = 400): T {
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    const timeoutId = setTimeout(() => setDebounced(value), delayMs);
    // La función de cleanup se ejecuta antes de la siguiente ejecución del
    // efecto (o al desmontar). Aquí cancela el timeout anterior si el
    // usuario sigue escribiendo.
    return () => clearTimeout(timeoutId);
  }, [value, delayMs]);

  return debounced;
}
