import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router';
import { FiSearch } from 'react-icons/fi';
import { artwork, getPokemon, getPokemonList, pad, capitalize } from '../api';
import { typeInfo } from '../types';
import TypeBadge from '../components/TypeBadge';

const PAGE = 24;

const PokeCard = ({ id, name, index }: { id: number; name: string; index: number }) => {
  const [types, setTypes] = useState<string[]>([]);
  useEffect(() => {
    getPokemon(id).then((p) => setTypes(p.types.map((t) => t.type.name))).catch(() => {});
  }, [id]);
  const color = types[0] ? typeInfo(types[0]).color : '#7c6cf2';

  return (
    <Link
      to={`/pokemon/${name}`}
      className="group glass-card relative overflow-hidden p-4 sm:p-5 flex flex-col items-center text-center transition duration-300 hover:-translate-y-1.5 hover:border-white/25 animate-fade-up"
      style={{ animationDelay: `${(index % PAGE) * 30}ms` }}
    >
      <div
        className="absolute -top-16 left-1/2 -translate-x-1/2 size-48 rounded-full blur-3xl opacity-40 group-hover:opacity-70 transition"
        style={{ background: color }}
      />
      <span className="self-end text-xs font-semibold text-white/50">{pad(id)}</span>
      <img
        src={artwork(id)}
        alt={name}
        loading="lazy"
        className="relative size-24 sm:size-28 object-contain drop-shadow-[0_10px_20px_rgba(0,0,0,0.45)] transition duration-500 group-hover:scale-110"
      />
      <h3 className="relative mt-2 font-bold capitalize">{capitalize(name)}</h3>
      <div className="relative mt-2 flex flex-wrap justify-center gap-1.5 min-h-6">
        {types.map((t) => (
          <TypeBadge key={t} type={t} size="sm" />
        ))}
      </div>
    </Link>
  );
};

const Home = () => {
  const [list, setList] = useState<{ id: number; name: string }[]>([]);
  const [error, setError] = useState('');
  const [query, setQuery] = useState('');
  const [visible, setVisible] = useState(PAGE);

  useEffect(() => {
    getPokemonList().then(setList).catch((e) => setError(e.message));
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase().replace('#', '');
    if (!q) return list;
    return list.filter((p) => p.name.includes(q) || String(p.id) === String(Number(q)));
  }, [list, query]);

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 py-8 sm:py-12">
      <section className="text-center mb-8 sm:mb-12 animate-fade-up">
        <p className="text-sm uppercase tracking-[0.3em] text-white/50 mb-3">React · PokéAPI</p>
        <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight">
          Explora la <span className="text-gradient">Pokédex</span>
        </h1>
        <p className="mt-4 text-white/60 max-w-xl mx-auto">
          Los 151 Pokémon originales. Elige uno para ver su ficha completa: estadísticas, habilidades,
          evoluciones y movimientos.
        </p>
        <label className="glass-card mt-8 mx-auto max-w-md flex items-center gap-3 px-5 py-3.5 rounded-full! focus-within:border-white/30 transition">
          <FiSearch className="text-white/60 text-lg shrink-0" />
          <input
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setVisible(PAGE);
            }}
            placeholder="Busca por nombre o número…"
            className="w-full bg-transparent outline-none placeholder:text-white/40"
          />
        </label>
      </section>

      {error && <p className="text-center text-red-300">{error}</p>}

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-3 sm:gap-5">
        {list.length === 0 && !error
          ? Array.from({ length: 12 }, (_, i) => <div key={i} className="skeleton rounded-3xl h-52" />)
          : filtered.slice(0, visible).map((p, i) => <PokeCard key={p.id} {...p} index={i} />)}
      </div>

      {list.length > 0 && filtered.length === 0 && (
        <p className="text-center text-white/60 mt-10">Ningún Pokémon coincide con “{query}”.</p>
      )}

      {visible < filtered.length && (
        <div className="text-center mt-10">
          <button
            onClick={() => setVisible((v) => v + PAGE)}
            className="glass-card px-8 py-3 rounded-full! font-semibold hover:border-white/30 hover:bg-white/10 transition cursor-pointer"
          >
            Ver más Pokémon
          </button>
        </div>
      )}
    </div>
  );
};

export default Home;
