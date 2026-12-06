const CACHE_KEY = 'sweet_home_cache_v4';

export const defaultCategories = [
  {
    id: '1',
    name: 'Hogar',
    slug: 'hogar',
    description: 'Todo para hacer de tu hogar un lugar único y especial.',
    icon: 'Home'
  },
  {
    id: '2',
    name: 'Moda',
    slug: 'moda',
    description: 'Estilos que te hacen brillar cada día.',
    icon: 'Shirt'
  },
  {
    id: '3',
    name: 'Accesorios',
    slug: 'accesorios',
    description: 'Los detalles que complementan tu esencia.',
    icon: 'Watch'
  },
  {
    id: '4',
    name: 'Belleza',
    slug: 'belleza',
    description: 'Cuídate, quiérete y resalta tu belleza natural.',
    icon: 'Sparkles'
  },
  {
    id: '5',
    name: 'Perfumes',
    slug: 'perfumes',
    description: 'Aromas que cuentan tu historia y dejan huella.',
    icon: 'Heart'
  },
  {
    id: '6',
    name: 'Maquillaje',
    slug: 'maquillaje',
    description: 'Colores que realzan tu belleza y tu personalidad.',
    icon: 'Smile'
  },
  {
    id: '7',
    name: 'Cuidado Personal',
    slug: 'cuidado-personal',
    description: 'Productos que miman tu piel y tu cuerpo.',
    icon: 'Shield'
  },
  {
    id: '8',
    name: 'Bienestar Íntimo (+18)',
    slug: 'bienestar-intimo',
    description: 'Bienestar, confianza y momentos para ti. Descúbrelo con libertad y discreción.',
    icon: 'Lock',
    isAdult: true
  },
  {
    id: '9',
    name: 'Novedades y Regalos',
    slug: 'novedades-regalos',
    description: 'Descubre lo nuevo que llega para ti cada semana.',
    icon: 'Gift'
  },
  {
    id: '10',
    name: 'Omnilife y Más',
    slug: 'omnilife-y-mas',
    description: 'Productos que apoyan tu bienestar y tu día a día.',
    icon: 'Activity'
  }
];

/**
 * Reads cached public home snapshot so page reloads render without banner/category flicker.
 */
export function loadHomeCache() {
  try {
    if (typeof window === 'undefined' || !window.sessionStorage) return null;
    const raw = window.sessionStorage.getItem(CACHE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch (_) {
    return null;
  }
}

/**
 * Persists lightweight public home data for instant reload rendering.
 */
export function saveHomeCache(data) {
  try {
    if (typeof window === 'undefined' || !window.sessionStorage || !data) return;
    window.sessionStorage.setItem(CACHE_KEY, JSON.stringify(data));
  } catch (_) {
    // Ignore storage quota or private browsing errors cleanly
  }
}
