import { BrowserRouter } from 'react-router-dom';
import { LibraryProvider } from './context/LibraryContext';
import { Header } from './components/layout/Header';
import { AppRouter } from './router/AppRouter';

// Punto de ensamblaje de la app. El equivalente aquí a "montar plugins"
// en main.ts de Vue (router, pinia...): envolvemos todo con los
// providers necesarios, de fuera hacia dentro:
//   BrowserRouter  -> habilita el enrutado (como app.use(router))
//   LibraryProvider -> nuestro "store" global (como app.use(pinia))
//   Header + AppRouter -> el layout fijo + la vista que cambia con la ruta
function App() {
  return (
    <BrowserRouter>
      <LibraryProvider>
        <Header />
        <main>
          <AppRouter />
        </main>
      </LibraryProvider>
    </BrowserRouter>
  );
}

export default App;
