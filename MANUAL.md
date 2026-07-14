# Manual de CineLog (para alguien que viene de Vue)

Este documento explica **cómo está montada la app y por qué**, traduciendo
cada decisión a su equivalente en Vue 3 / Composition API, que es de donde
vienes. No es documentación de React en general — es la guía de *este*
proyecto concreto.

---

## 1. Mapa mental Vue → React

Antes de tocar código, esta tabla es tu referencia rápida. Vuelve a ella
cada vez que veas algo raro.

| Lo que haces en Vue | Su equivalente en este proyecto (React) |
|---|---|
| `<script setup>` de un componente `.vue` | Una función que devuelve JSX (`function MovieCard() { return <div>...</div> }`) |
| `ref(0)` / `reactive({...})` | `useState(0)` — ver §3 |
| `computed(() => ...)` | `useMemo(() => ..., [deps])` — ver §3 |
| `watch(fuente, cb)` / `watchEffect` | `useEffect(cb, [deps])` — ver §3 |
| `onMounted(() => ...)` | `useEffect(() => ..., [])` (array de deps **vacío**) |
| `onUnmounted(() => ...)` | El `return` de dentro de un `useEffect` (función de "cleanup") |
| Props (`defineProps<{...}>()`) | Argumento de la función del componente, tipado con una `interface` |
| `emit('cambio', valor)` | Una prop que es una función, ej. `onChange: (v: number) => void` |
| `<slot />` | `children` (prop especial que React reserva para "lo de dentro") |
| Pinia (`defineStore`) | Un Context de React + `useReducer` (ver §4) — `LibraryContext` |
| `provide` / `inject` | `createContext` / `useContext` |
| Vue Router (`<router-view>`, `useRoute()`) | React Router (`<Routes>`, `useParams()`) — ver §5 |
| `v-if` | `{condicion && <Componente />}` o un `if` antes del `return` |
| `v-for` | `array.map(item => <Componente key={item.id} />)` |
| `v-model="texto"` | `value={texto} onChange={e => setTexto(e.target.value)}` (ver §3, "componentes controlados") |
| Composable (`useMiCosa.ts`) | Custom hook (`useMiCosa.ts`) — el concepto es *idéntico*, cambia la sintaxis |
| Scoped styles (`<style scoped>`) | CSS Modules (`Componente.module.css`) — ver §6 |

La diferencia de fondo: Vue separa la reactividad "por debajo" (un `ref`
sabe cuándo cambia y avisa a quien lo usa). React **no tiene eso**: un
componente simplemente se vuelve a ejecutar entero de arriba a abajo cada
vez que algo cambia, y `useState`/`useMemo`/`useEffect` son las
herramientas para controlar *qué* se vuelve a calcular y *cuándo*. Es un
modelo mental distinto, no solo una sintaxis distinta — merece la pena
tenerlo en la cabeza mientras lees el resto.

---

## 2. Cómo arranca la app

```
main.tsx  →  App.tsx  →  Header + AppRouter  →  páginas (src/pages)
```

- **`main.tsx`**: el equivalente a tu `main.ts` de Vue
  (`createApp(App).mount('#app')`). Aquí es `createRoot(...).render(<App />)`.
- **`App.tsx`**: monta los "plugins" globales, de fuera hacia dentro:
  ```tsx
  <BrowserRouter>       {/* como app.use(router) */}
    <LibraryProvider>   {/* como app.use(pinia) */}
      <Header />
      <main><AppRouter /></main>
    </LibraryProvider>
  </BrowserRouter>
  ```
- **`src/router/AppRouter.tsx`**: la lista de rutas, igual que tu fichero
  `router/index.ts` de Vue, solo que declarado como JSX en vez de un array
  de objetos.
- **`src/pages/`**: una página por ruta (`HomePage`, `SearchPage`,
  `MovieDetailPage`...). Es tu carpeta `views/` de Vue.
- **`src/components/`**: piezas reutilizables, divididas en `common/`
  (genéricas: botón, loader, estrellas...) y `movies/` (específicas del
  dominio: tarjetas de película).

---

## 3. Los tres hooks que vas a usar todo el rato

### `useState` — como `ref`

```tsx
const [query, setQuery] = useState('');
```

`query` es el valor actual, `setQuery` es la única forma de cambiarlo.
Llamar a `setQuery('algo')` provoca que el componente se vuelva a
ejecutar con el nuevo valor. En Vue harías `const query = ref('')` y
cambiarías `query.value` directamente; aquí **nunca mutas** `query`
a mano, siempre pasas por el setter.

Lo ves en `SearchPage.tsx` ligado a un input, sin `v-model`:

```tsx
<input value={query} onChange={(e) => setQuery(e.target.value)} />
```

Esto se llama **componente controlado**: el valor del input vive en el
estado de React, no en el DOM. El mismo patrón lo verás en `StarRating`
(`components/common/StarRating.tsx`): no guarda su propio estado, recibe
`value` por prop y avisa hacia arriba con `onChange`, exactamente como un
`v-model` "desmontado a mano".

### `useEffect` — como `watch` / `onMounted`

```tsx
useEffect(() => {
  // esto se ejecuta después de renderizar
  return () => {
    // esto se ejecuta antes del SIGUIENTE efecto, o al desmontar
  };
}, [dependencias]);
```

El array de dependencias es la clave:
- `[]` (vacío) → se ejecuta solo una vez, como `onMounted`.
- `[algo]` → se ejecuta al montar y cada vez que `algo` cambia, como
  `watch(algo, cb, { immediate: true })`.
- sin array → se ejecuta en cada render (raro, casi nunca lo quieres).

Ejemplo real en `MovieDetailPage.tsx`: cuando cambias de película (cambia
`tmdbId` en la URL), el efecto se vuelve a disparar y pide los nuevos
datos a TMDB. El `cancelled` que ves ahí es el patrón estándar para
evitar una *race condition*: si pides los datos de la película A y antes
de que responda navegas a la película B, quieres ignorar la respuesta
tardía de A.

### `useMemo` — como `computed`

```tsx
const filtered = useMemo(
  () => (filter === 'all' ? entries : entries.filter((e) => e.status === filter)),
  [entries, filter]
);
```

Solo se recalcula si `entries` o `filter` cambian. Sin `useMemo` también
funcionaría (React ya recalcula todo en cada render), pero para listas
grandes o cálculos algo pesados evita trabajo de más. Lo usamos en
`LibraryPage.tsx` y `RankingsPage.tsx`.

---

## 4. El "Pinia" de esta app: `LibraryContext`

Pinia te da `defineStore` con state/getters/actions y un store global al
que cualquier componente accede con `useMiStore()`. React no trae nada de
eso "de serie" — el patrón equivalente con las piezas nativas es
**Context + `useReducer`**, y es justo lo que hay en
`src/context/LibraryContext.tsx`:

1. **`useReducer`** es el "state" + las "actions" en un solo sitio: un
   `reducer` (función pura que, dado el estado actual y una acción,
   devuelve el nuevo estado) más un `dispatch` para lanzar acciones.
   Míralo como un mini-Vuex/Redux local a este contexto.
2. **`createContext` + `Provider`** es el mecanismo para que ese estado
   esté disponible en toda la app sin pasarlo por props manualmente de
   componente en componente (*prop drilling*) — el `provide`/`inject` de
   Vue, literalmente.
3. **`useLibrary()`** (en `src/hooks/useLibrary.ts`) es un hook de
   conveniencia que envuelve `useContext(LibraryContext)`. Es el
   `useMiStore()` que llamarías en cualquier componente.

Así que en cualquier página puedes hacer:

```tsx
const { entries, upsertEntry, removeEntry } = useLibrary();
```

y es indistinguible, en cómo se usa, de un store de Pinia.

**¿Por qué no una librería tipo Zustand/Redux?** Para el tamaño actual de
la app, Context + `useReducer` es suficiente y son piezas 100% nativas de
React — importa entender bien esto antes de añadir una librería externa
de estado. Si el día de mañana esto crece mucho (muchos stores, mucha
lógica cruzada), Zustand es la migración natural y se parece bastante más
a Pinia en el día a día.

---

## 5. Datos: cómo NO se acoplan los componentes a TMDB

Hay tres capas separadas a propósito, de fuera hacia dentro:

```
TMDB (API externa)
   │
   ▼
src/api/tmdb.ts            ← sabe hablar con TMDB, nada más
   │
   ▼
src/hooks/useMovieSearch.ts ← maneja el estado de "cargando/éxito/error"
   │                           de una búsqueda concreta
   ▼
src/pages/SearchPage.tsx    ← solo pinta lo que el hook le da
```

Esto es exactamente como separarías un composable `useMovieSearch.ts` de
tu capa de API en Vue: la página no sabe qué es un `fetch`, ni una URL de
TMDB, ni un `api_key`. Solo consume `{ results, status }`.

Para tu **biblioteca personal** (lo que tú guardas, no lo que viene de
TMDB) hay una capa extra: `src/services/libraryRepository.ts`, que
implementa el **patrón Repository**. La interfaz `LibraryRepository`
define el contrato (`getAll`, `save`, `remove`); hoy lo cumple una clase
que usa `localStorage`. El día que tengas backend propio, escribes una
`ApiLibraryRepository` que cumpla la misma interfaz (usando `fetch` en
vez de `localStorage`), cambias **una línea** al final del fichero, y
nada más en la app se entera del cambio — ni el Context, ni las páginas.
Es el mismo principio que seguirías si en Vue quisieras poder cambiar de
Pinia-con-localStorage a Pinia-con-API sin tocar los componentes.

---

## 6. Componentes vs. páginas, y los estilos

- **`src/pages/`**: una por ruta, orquestan hooks y componentes. Suelen
  tener bastante lógica.
- **`src/components/`**: reciben datos por props y los pintan. Cuanta
  menos lógica de negocio tengan, mejor se reutilizan.
  - `common/`: agnósticas del dominio (`Button`, `Loader`, `StarRating`,
    `EmptyState`).
  - `movies/`: conocen el dominio "película/serie" (`MovieCard` para
    resultados de TMDB, `LibraryCard` para tus entradas guardadas — son
    dos componentes distintos aunque se parezcan, porque parten de datos
    con forma distinta).

Los estilos usan **CSS Modules** (`Componente.module.css` +
`import styles from './Componente.module.css'`): cada clase se compila a
un nombre único, así que `.title` en un fichero nunca choca con `.title`
en otro. Es el equivalente directo a `<style scoped>` en un `.vue`, solo
que en un fichero aparte en vez de en el mismo archivo del componente.

Los tokens visuales (colores, tipografías, espaciados) están centralizados
en `src/styles/tokens.css` como variables CSS (`--color-gold`,
`--space-4`...). Cambia algo ahí y se propaga a toda la app — como tendrías
variables SCSS o un tema de Element Plus centralizado.

---

## 7. Rutas dinámicas y navegación

`src/router/AppRouter.tsx` declara las rutas con JSX en vez de un array
de configuración:

```tsx
<Route path="/titulo/:mediaType/:tmdbId" element={<MovieDetailPage />} />
```

Dentro de `MovieDetailPage`, `useParams()` lee esos segmentos:

```tsx
const { mediaType, tmdbId } = useParams<{ mediaType: MediaType; tmdbId: string }>();
```

— el equivalente a `useRoute().params` en Vue Router. Para navegar,
`<Link to="/buscar">` sustituye a `<router-link to="...">`, y ambos evitan
recargar la página.

---

## 8. Por dónde seguir aprendiendo con este código

Un orden razonable para familiarizarte, de lo más simple a lo más denso:

1. `components/common/StarRating.tsx` — un componente controlado mínimo.
2. `hooks/useDebounce.ts` — un custom hook de una sola responsabilidad.
3. `pages/SearchPage.tsx` — cómo se combinan estado local + un hook +
   componentes de presentación.
4. `context/LibraryContext.tsx` — el "store global", la pieza más densa
   del proyecto.
5. `hooks/useRecommendations.ts` — un hook que combina el store global
   (`useLibrary`) con la API externa.

Cuando algo no tenga sentido, vuelve a la tabla del §1: casi siempre el
bloqueo es "esto en Vue lo resolvía la reactividad automática, aquí lo
tengo que resolver yo explícitamente con un hook" — y ese es, en el
fondo, todo el salto mental de Vue a React.
