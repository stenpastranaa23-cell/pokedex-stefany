import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useParams } from 'react-router';
import { FiArrowLeft, FiChevronLeft, FiChevronRight, FiVolume2, FiStar, FiChevronDown } from 'react-icons/fi';
import { GiWeight, GiBodyHeight } from 'react-icons/gi';
import { MdCatchingPokemon, MdAutoAwesome } from 'react-icons/md';
import {
  getPokemon, getSpecies, getEvolutionChain, getAbility, artwork, pad, pickLang, cleanText,
  capitalize, pretty, idFromUrl, TOTAL_KANTO,
  type Pokemon, type Species, type ChainLink,
} from '../api';
import { typeInfo, STATS, statColor } from '../types';
import TypeBadge from '../components/TypeBadge';
import NotFound from './NotFound';

const HABITATS: Record<string, string> = {
  cave: 'Cueva', forest: 'Bosque', grassland: 'Pradera', mountain: 'Montaña', rare: 'Raro',
  'rough-terrain': 'Terreno agreste', sea: 'Mar', urban: 'Ciudad', 'waters-edge': 'Orilla del agua',
};

const TRIGGERS: Record<string, string> = { 'level-up': 'Amistad', trade: 'Intercambio', 'use-item': 'Objeto', shed: 'Muda' };
const ITEMS: Record<string, string> = {
  'thunder-stone': 'Piedra Trueno', 'fire-stone': 'Piedra Fuego', 'water-stone': 'Piedra Agua',
  'leaf-stone': 'Piedra Hoja', 'moon-stone': 'Piedra Lunar', 'sun-stone': 'Piedra Solar',
};

interface AbilityView { name: string; hidden: boolean; text: string }
interface EvoStage { id: number; name: string; detail: string }

/** Convierte la cadena evolutiva (árbol) en etapas: [[Bulbasaur], [Ivysaur], [Venusaur]] */
const flattenChain = (link: ChainLink): EvoStage[][] => {
  const stages: EvoStage[][] = [];
  let level: ChainLink[] = [link];
  while (level.length) {
    stages.push(
      level.map((l) => {
        const d = l.evolution_details[0];
        const detail = !d ? '' : d.min_level ? `Nv. ${d.min_level}` : d.item ? (ITEMS[d.item.name] ?? pretty(d.item.name)) : (TRIGGERS[d.trigger.name] ?? pretty(d.trigger.name));
        return { id: idFromUrl(l.species.url), name: l.species.name, detail };
      }),
    );
    level = level.flatMap((l) => l.evolves_to);
  }
  return stages;
};

const Panel = ({ title, icon, children, className = '', delay = 0 }: {
  title: string; icon?: React.ReactNode; children: React.ReactNode; className?: string; delay?: number;
}) => (
  <section className={`glass-card relative overflow-hidden p-5 sm:p-7 animate-fade-up ${className}`} style={{ animationDelay: `${delay}ms` }}>
    <div className="absolute inset-x-0 top-0 h-px" style={{ background: 'linear-gradient(90deg, transparent, var(--c1), transparent)' }} />
    <h2 className="flex items-center gap-2 text-lg font-bold mb-5">
      <span className="grid place-items-center size-8 rounded-xl text-white" style={{ background: 'color-mix(in srgb, var(--c1) 25%, transparent)' }}>
        {icon}
      </span>
      {title}
    </h2>
    {children}
  </section>
);

const Detail = () => {
  const { name = '' } = useParams();
  const [poke, setPoke] = useState<Pokemon | null>(null);
  const [species, setSpecies] = useState<Species | null>(null);
  const [abilities, setAbilities] = useState<AbilityView[]>([]);
  const [evo, setEvo] = useState<EvoStage[][]>([]);
  const [error, setError] = useState(false);
  const [shiny, setShiny] = useState(false);
  const [allMoves, setAllMoves] = useState(false);
  const audio = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    let alive = true;
    setPoke(null); setSpecies(null); setAbilities([]); setEvo([]); setError(false); setShiny(false); setAllMoves(false);
    (async () => {
      try {
        const p = await getPokemon(name);
        if (!alive) return;
        setPoke(p);
        const s = await getSpecies(p.species.url);
        if (!alive) return;
        setSpecies(s);
        const [chain, abs] = await Promise.all([
          getEvolutionChain(s.evolution_chain.url),
          Promise.all(
            p.abilities.map(async (a) => {
              const info = await getAbility(a.ability.url);
              const n = pickLang(info.names);
              const t = pickLang(info.flavor_text_entries);
              return { name: n?.name ?? pretty(a.ability.name), hidden: a.is_hidden, text: t ? cleanText(t.flavor_text) : '' };
            }),
          ),
        ]);
        if (!alive) return;
        setEvo(flattenChain(chain.chain));
        setAbilities(abs);
      } catch {
        if (alive) setError(true);
      }
    })();
    return () => { alive = false; };
  }, [name]);

  const moves = useMemo(() => {
    if (!poke) return [];
    return poke.moves
      .map((m) => {
        const lv = m.version_group_details
          .filter((d) => d.move_learn_method.name === 'level-up')
          .map((d) => d.level_learned_at);
        return { name: pretty(m.move.name), level: lv.length ? Math.min(...lv) : null };
      })
      .sort((a, b) => (a.level ?? 999) - (b.level ?? 999) || a.name.localeCompare(b.name));
  }, [poke]);

  if (error) return <NotFound message={`No encontramos al Pokémon “${name}”.`} />;
  if (!poke) return <DetailSkeleton />;

  const types = poke.types.map((t) => t.type.name);
  const c1 = typeInfo(types[0]).color;
  const c2 = typeInfo(types[1] ?? types[0]).color;
  const displayName = (species && pickLang(species.names)?.name) || capitalize(poke.name);
  const genus = species ? pickLang(species.genera)?.genus : '';
  const flavor = species ? pickLang(species.flavor_text_entries) : undefined;
  const total = poke.stats.reduce((s, x) => s + x.base_stat, 0);
  const img = (shiny ? poke.sprites.other?.['official-artwork']?.front_shiny : null) ?? artwork(poke.id, shiny);
  const prev = poke.id > 1 ? poke.id - 1 : TOTAL_KANTO;
  const next = poke.id < TOTAL_KANTO ? poke.id + 1 : 1;
  const shownMoves = allMoves ? moves : moves.slice(0, 18);

  const playCry = () => {
    if (!poke.cries?.latest) return;
    audio.current?.pause();
    audio.current = new Audio(poke.cries.latest);
    audio.current.volume = 0.4;
    audio.current.play().catch(() => {});
  };

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 py-6 sm:py-10" style={{ '--c1': c1, '--c2': c2 } as React.CSSProperties}>
      {/* Navegación superior */}
      <div className="flex items-center justify-between gap-3 mb-5">
        <Link to="/" className="inline-flex items-center gap-2 text-sm font-semibold text-white/70 hover:text-white transition">
          <FiArrowLeft /> Volver
        </Link>
        <div className="flex gap-2">
          <Link to={`/pokemon/${prev}`} aria-label="Pokémon anterior" className="glass-card rounded-full! size-10 grid place-items-center hover:bg-white/10 transition">
            <FiChevronLeft />
          </Link>
          <Link to={`/pokemon/${next}`} aria-label="Pokémon siguiente" className="glass-card rounded-full! size-10 grid place-items-center hover:bg-white/10 transition">
            <FiChevronRight />
          </Link>
        </div>
      </div>

      {/* HERO */}
      <section
        className="relative overflow-hidden rounded-[2rem] border border-white/15 animate-fade-up"
        style={{
          background: `radial-gradient(circle at 75% 42%, ${c1} 0%, ${c1}00 58%), linear-gradient(135deg, ${c1}bb 0%, ${c2}88 55%, #14112a 100%)`,
          boxShadow: `0 30px 80px -30px ${c1}`,
        }}
      >
        <div className="pokeball-bg w-[26rem] sm:w-[34rem] -right-24 -top-24 sm:-right-20 sm:-top-28" />
        <span className="watermark-number absolute left-4 bottom-0 sm:left-8 select-none">{pad(poke.id).slice(1)}</span>

        <div className="relative grid md:grid-cols-2 items-center gap-4 p-6 sm:p-10">
          <div className="order-2 md:order-1">
            <p className="font-semibold text-white/70">{pad(poke.id)}</p>
            <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight drop-shadow-lg">{displayName}</h1>
            {genus && <p className="mt-1 text-white/75">{genus}</p>}
            <div className="mt-4 flex flex-wrap gap-2">
              {types.map((t) => <TypeBadge key={t} type={t} />)}
              {species?.is_legendary && <span className="rounded-full px-3 py-1.5 text-sm font-semibold bg-amber-400/20 border border-amber-300/40 text-amber-200">Legendario</span>}
              {species?.is_mythical && <span className="rounded-full px-3 py-1.5 text-sm font-semibold bg-pink-400/20 border border-pink-300/40 text-pink-200">Singular</span>}
            </div>
            {flavor && <p className="mt-5 text-white/85 leading-relaxed max-w-md">{cleanText(flavor.flavor_text)}</p>}

            <div className="mt-6 flex flex-wrap gap-2.5">
              <button
                onClick={() => setShiny((s) => !s)}
                className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold border transition cursor-pointer ${
                  shiny ? 'bg-amber-300 text-slate-900 border-amber-200' : 'glass border-white/20 hover:bg-white/15'
                }`}
              >
                <MdAutoAwesome /> {shiny ? 'Shiny activado' : 'Ver shiny'}
              </button>
              {poke.cries?.latest && (
                <button onClick={playCry} className="inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold glass border border-white/20 hover:bg-white/15 transition cursor-pointer">
                  <FiVolume2 /> Escuchar grito
                </button>
              )}
            </div>
          </div>

          <div className="order-1 md:order-2 relative grid place-items-center">
            <div className="absolute size-56 sm:size-72 rounded-full blur-2xl opacity-70" style={{ background: `radial-gradient(circle, #ffffff66, transparent 70%)` }} />
            <img
              key={img}
              src={img}
              alt={displayName}
              className="relative w-56 sm:w-72 lg:w-80 aspect-square object-contain animate-float drop-shadow-[0_25px_35px_rgba(0,0,0,0.5)]"
            />
          </div>
        </div>

        {/* Datos rápidos */}
        <div className="relative grid grid-cols-2 sm:grid-cols-4 gap-px bg-white/10 border-t border-white/10">
          {[
            { icon: <GiBodyHeight />, label: 'Altura', value: `${(poke.height / 10).toFixed(1)} m` },
            { icon: <GiWeight />, label: 'Peso', value: `${(poke.weight / 10).toFixed(1)} kg` },
            { icon: <FiStar />, label: 'Exp. base', value: poke.base_experience ?? '—' },
            { icon: <MdCatchingPokemon />, label: 'Captura', value: species ? `${Math.round((species.capture_rate / 255) * 100)}%` : '…' },
          ].map((d) => (
            <div key={d.label} className="bg-[#0b0a16]/55 backdrop-blur px-4 py-4 sm:py-5 text-center">
              <p className="flex items-center justify-center gap-1.5 text-xs uppercase tracking-wider text-white/55">{d.icon}{d.label}</p>
              <p className="mt-1 text-lg sm:text-xl font-bold">{d.value}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Contenido */}
      <div className="mt-6 grid lg:grid-cols-5 gap-5 sm:gap-6">
        <Panel title="Estadísticas base" icon={<FiStar />} className="lg:col-span-3" delay={100}>
          <ul className="space-y-3.5">
            {poke.stats.map((s, i) => {
              const info = STATS[s.stat.name] ?? { es: pretty(s.stat.name), short: s.stat.name };
              return (
                <li key={s.stat.name} className="grid grid-cols-[6.5rem_2.5rem_1fr] sm:grid-cols-[8rem_3rem_1fr] items-center gap-3">
                  <span className="text-sm text-white/70">{info.es}</span>
                  <span className="font-bold text-right tabular-nums">{s.base_stat}</span>
                  <div className="h-2.5 rounded-full bg-white/10 overflow-hidden">
                    <div
                      className="h-full rounded-full bar-grow"
                      style={{
                        width: `${Math.min(100, (s.base_stat / 180) * 100)}%`,
                        background: `linear-gradient(90deg, ${statColor(s.base_stat)}aa, ${statColor(s.base_stat)})`,
                        boxShadow: `0 0 12px ${statColor(s.base_stat)}88`,
                        animationDelay: `${200 + i * 90}ms`,
                      }}
                    />
                  </div>
                </li>
              );
            })}
          </ul>
          <div className="mt-6 pt-5 border-t border-white/10 flex items-center justify-between">
            <span className="text-white/70">Total</span>
            <span className="text-2xl font-extrabold" style={{ color: c1 }}>{total}</span>
          </div>
        </Panel>

        <Panel title="Habilidades" icon={<MdAutoAwesome />} className="lg:col-span-2" delay={180}>
          <ul className="space-y-3">
            {(abilities.length ? abilities : poke.abilities.map((a) => ({ name: pretty(a.ability.name), hidden: a.is_hidden, text: '' }))).map((a) => (
              <li key={a.name} className="rounded-2xl bg-white/5 border border-white/10 p-4">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-semibold">{a.name}</span>
                  {a.hidden && <span className="text-[11px] uppercase tracking-wider rounded-full px-2 py-0.5 bg-white/10 text-white/70">Oculta</span>}
                </div>
                {a.text ? <p className="mt-1.5 text-sm text-white/65 leading-relaxed">{a.text}</p> : <div className="skeleton h-4 mt-2 rounded" />}
              </li>
            ))}
          </ul>
          {species?.habitat && (
            <p className="mt-4 text-sm text-white/60">Hábitat: <span className="text-white font-semibold">{HABITATS[species.habitat.name] ?? pretty(species.habitat.name)}</span></p>
          )}
        </Panel>

        <Panel title="Línea evolutiva" icon={<MdCatchingPokemon />} className="lg:col-span-5" delay={260}>
          {evo.length === 0 ? (
            <div className="skeleton h-36 rounded-2xl" />
          ) : evo.length === 1 ? (
            <p className="text-white/65">Este Pokémon no evoluciona.</p>
          ) : (
            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-2">
              {evo.map((stage, si) => (
                <div key={si} className="flex flex-col sm:flex-row items-center gap-3 sm:gap-2">
                  {si > 0 && (
                    <div className="flex sm:flex-col items-center gap-1 text-white/50 text-xs font-semibold">
                      <FiChevronDown className="sm:-rotate-90 text-xl" />
                      <span>{stage[0].detail}</span>
                    </div>
                  )}
                  <div className="flex flex-wrap justify-center gap-2">
                    {stage.map((e) => (
                      <Link
                        key={e.id}
                        to={`/pokemon/${e.name}`}
                        className={`group flex flex-col items-center rounded-2xl px-4 py-3 border transition hover:-translate-y-1 ${
                          e.id === poke.id ? 'border-white/40 bg-white/15' : 'border-white/10 bg-white/5 hover:bg-white/10'
                        }`}
                      >
                        <img src={artwork(e.id)} alt={e.name} loading="lazy" className="size-20 sm:size-24 object-contain transition group-hover:scale-110" />
                        <span className="text-xs text-white/50">{pad(e.id)}</span>
                        <span className="font-semibold capitalize">{e.name}</span>
                      </Link>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </Panel>

        <Panel title={`Movimientos (${moves.length})`} icon={<FiChevronRight />} className="lg:col-span-5" delay={340}>
          <div className="grid grid-cols-1 min-[480px]:grid-cols-2 md:grid-cols-3 gap-2.5">
            {shownMoves.map((m) => (
              <div key={m.name} className="flex items-center justify-between gap-2 rounded-xl bg-white/5 border border-white/10 px-3.5 py-2.5 hover:bg-white/10 transition">
                <span className="text-sm font-medium truncate">{m.name}</span>
                <span
                  className="shrink-0 text-[11px] font-bold rounded-full px-2 py-0.5"
                  style={{ background: m.level !== null ? `${c1}40` : 'rgb(255 255 255 / 0.08)', color: m.level !== null ? '#fff' : 'rgb(255 255 255 / 0.55)' }}
                >
                  {m.level !== null ? (m.level === 0 ? 'Evo' : `Nv. ${m.level}`) : 'MT/Tutor'}
                </span>
              </div>
            ))}
          </div>
          {moves.length > 18 && (
            <button
              onClick={() => setAllMoves((v) => !v)}
              className="mt-5 w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-full px-6 py-2.5 text-sm font-semibold border border-white/15 hover:bg-white/10 transition cursor-pointer"
            >
              {allMoves ? 'Mostrar menos' : `Ver los ${moves.length} movimientos`}
              <FiChevronDown className={`transition ${allMoves ? 'rotate-180' : ''}`} />
            </button>
          )}
        </Panel>
      </div>
    </div>
  );
};

const DetailSkeleton = () => (
  <div className="mx-auto max-w-6xl px-4 sm:px-6 py-6 sm:py-10">
    <div className="skeleton h-10 w-28 rounded-full mb-5" />
    <div className="skeleton h-[30rem] rounded-[2rem]" />
    <div className="mt-6 grid lg:grid-cols-5 gap-6">
      <div className="skeleton h-72 rounded-3xl lg:col-span-3" />
      <div className="skeleton h-72 rounded-3xl lg:col-span-2" />
    </div>
  </div>
);

export default Detail;
