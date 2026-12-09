import { Routes, Route, Link, useLocation } from 'react-router';
import { useEffect } from 'react';
import Home from './pages/Home';
import Detail from './pages/Detail';
import NotFound from './pages/NotFound';

const App = () => {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [pathname]);

  return (
    <div className="min-h-dvh flex flex-col">
      <header className="sticky top-0 z-30 glass border-b border-white/10">
        <nav className="mx-auto max-w-6xl px-4 sm:px-6 h-16 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2.5 group">
            <span className="pokeball-icon group-hover:rotate-180 transition-transform duration-700" />
            <span className="text-xl font-extrabold tracking-tight">
              Poké<span className="text-gradient">dex</span>
            </span>
          </Link>
          <span className="text-xs sm:text-sm text-white/60">Kanto · 151 Pokémon</span>
        </nav>
      </header>

      <main className="flex-1">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/pokemon/:name" element={<Detail />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>

      <footer className="py-6 text-center text-xs text-white/50">
        Diseño de Stefany · Datos de{' '}
        <a href="https://pokeapi.co" target="_blank" rel="noreferrer" className="underline hover:text-white">
          PokéAPI
        </a>{' '}
        · React + Vite + Tailwind
      </footer>
    </div>
  );
};

export default App;
