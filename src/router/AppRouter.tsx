import { Route, Routes } from 'react-router-dom';
import { HomePage } from '../pages/HomePage';
import { SearchPage } from '../pages/SearchPage';
import { MovieDetailPage } from '../pages/MovieDetailPage';
import { LibraryPage } from '../pages/LibraryPage';
import { RankingsPage } from '../pages/RankingsPage';
import { RecommendationsPage } from '../pages/RecommendationsPage';
import { SettingsPage } from '../pages/SettingsPage';
import { NotFoundPage } from '../pages/NotFoundPage';

// El equivalente a las `routes` de vue-router, pero declarado como JSX en
// vez de un array de objetos. <Routes> mira la URL actual y renderiza la
// primera <Route> cuyo `path` encaje (como <router-view> resolviendo el
// componente activo).
export function AppRouter() {
  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/buscar" element={<SearchPage />} />
      <Route path="/titulo/:mediaType/:tmdbId" element={<MovieDetailPage />} />
      <Route path="/biblioteca" element={<LibraryPage />} />
      <Route path="/rankings" element={<RankingsPage />} />
      <Route path="/recomendaciones" element={<RecommendationsPage />} />
      <Route path="/ajustes" element={<SettingsPage />} />
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}
