// Nombre en español y color de cada tipo Pokémon.
export const TYPES: Record<string, { es: string; color: string }> = {
  normal: { es: 'Normal', color: '#a8a77a' },
  fire: { es: 'Fuego', color: '#f2803a' },
  water: { es: 'Agua', color: '#4f8fef' },
  electric: { es: 'Eléctrico', color: '#f5c82e' },
  grass: { es: 'Planta', color: '#5fbf4a' },
  ice: { es: 'Hielo', color: '#74d3d0' },
  fighting: { es: 'Lucha', color: '#d0463a' },
  poison: { es: 'Veneno', color: '#a855c7' },
  ground: { es: 'Tierra', color: '#d9b25a' },
  flying: { es: 'Volador', color: '#9a8ef2' },
  psychic: { es: 'Psíquico', color: '#f45f88' },
  bug: { es: 'Bicho', color: '#a6b91a' },
  rock: { es: 'Roca', color: '#b8a038' },
  ghost: { es: 'Fantasma', color: '#7462a3' },
  dragon: { es: 'Dragón', color: '#6f35fc' },
  dark: { es: 'Siniestro', color: '#705746' },
  steel: { es: 'Acero', color: '#8fa3b8' },
  fairy: { es: 'Hada', color: '#e88fc5' },
};

export const typeInfo = (t: string) => TYPES[t] ?? { es: t, color: '#94a3b8' };

export const STATS: Record<string, { es: string; short: string }> = {
  hp: { es: 'Salud', short: 'PS' },
  attack: { es: 'Ataque', short: 'ATK' },
  defense: { es: 'Defensa', short: 'DEF' },
  'special-attack': { es: 'At. Especial', short: 'SpA' },
  'special-defense': { es: 'Def. Especial', short: 'SpD' },
  speed: { es: 'Velocidad', short: 'VEL' },
};

export const statColor = (v: number) =>
  v < 50 ? '#f87171' : v < 80 ? '#fbbf24' : v < 110 ? '#4ade80' : '#22d3ee';
