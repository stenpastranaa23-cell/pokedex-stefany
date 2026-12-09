// Acceso a la PokéAPI (https://pokeapi.co) con una caché simple en memoria.
const BASE = 'https://pokeapi.co/api/v2';
const cache = new Map<string, Promise<unknown>>();

async function getJson<T>(url: string): Promise<T> {
  if (!cache.has(url)) {
    const p = fetch(url).then((r) => {
      if (!r.ok) throw new Error(`La PokéAPI respondió ${r.status} para ${url}`);
      return r.json();
    });
    p.catch(() => cache.delete(url));
    cache.set(url, p);
  }
  return cache.get(url) as Promise<T>;
}

export const TOTAL_KANTO = 151;

export interface NamedResource { name: string; url: string }

export interface Pokemon {
  id: number;
  name: string;
  height: number;
  weight: number;
  base_experience: number | null;
  types: { slot: number; type: NamedResource }[];
  abilities: { ability: NamedResource; is_hidden: boolean }[];
  stats: { base_stat: number; stat: NamedResource }[];
  moves: {
    move: NamedResource;
    version_group_details: { level_learned_at: number; move_learn_method: NamedResource }[];
  }[];
  sprites: {
    front_default: string | null;
    other?: {
      'official-artwork'?: { front_default: string | null; front_shiny: string | null };
    };
  };
  cries?: { latest?: string | null };
  species: NamedResource;
}

export interface Species {
  genera: { genus: string; language: NamedResource }[];
  flavor_text_entries: { flavor_text: string; language: NamedResource }[];
  names: { name: string; language: NamedResource }[];
  evolution_chain: { url: string };
  capture_rate: number;
  base_happiness: number | null;
  habitat: NamedResource | null;
  is_legendary: boolean;
  is_mythical: boolean;
}

export interface ChainLink {
  species: NamedResource;
  evolves_to: ChainLink[];
  evolution_details: { min_level: number | null; trigger: NamedResource; item: NamedResource | null }[];
}

export interface Ability {
  names: { name: string; language: NamedResource }[];
  flavor_text_entries: { flavor_text: string; language: NamedResource }[];
}

export const getPokemon = (nameOrId: string | number) =>
  getJson<Pokemon>(`${BASE}/pokemon/${String(nameOrId).toLowerCase()}`);

export const getSpecies = (url: string) => getJson<Species>(url);

export const getEvolutionChain = (url: string) => getJson<{ chain: ChainLink }>(url);

export const getAbility = (url: string) => getJson<Ability>(url);

export const getPokemonList = (limit = TOTAL_KANTO) =>
  getJson<{ results: NamedResource[] }>(`${BASE}/pokemon?limit=${limit}`).then((d) =>
    d.results.map((r) => ({ name: r.name, id: idFromUrl(r.url) })),
  );

export const idFromUrl = (url: string) => Number(url.split('/').filter(Boolean).pop());

export const artwork = (id: number, shiny = false) =>
  `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${shiny ? 'shiny/' : ''}${id}.png`;

export const pad = (id: number) => `#${String(id).padStart(4, '0')}`;

export const pickLang = <T extends { language: NamedResource }>(list: T[], langs = ['es', 'en']) => {
  for (const l of langs) {
    const found = list.filter((x) => x.language.name === l);
    if (found.length) return found[found.length - 1];
  }
  return undefined;
};

export const cleanText = (t: string) => t.replace(/[\f\n\r­]+/g, ' ').replace(/\s+/g, ' ').trim();

export const capitalize = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
export const pretty = (s: string) => s.split('-').map(capitalize).join(' ');
