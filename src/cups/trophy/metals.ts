// What each trophy tier is made of and how strongly it shines: Bronze subtle, Silver soft glow, Gold strong glow and glints, Legend jewels and an aura
import type { CupTier } from '../../types';

export interface Metal {
  /** the metal across (light to dark) */
  stops: [number, string][];
  /** the metal top to bottom */
  vstops: [number, string][];
  /** rim highlight, deep shadow and outline */
  light: string;
  dark: string;
  /** the plinth top to bottom, and its name plate */
  base: [string, string];
  plate: [number, string][];
  /** gems set in it, centre first ([] = none) */
  gems: string[];
  /** halo colour behind it (null: no halo) */
  glow: string | null;
  /** the legend aura's second colour */
  aura: string | null;
  /** sparkles round it (0: none) */
  sparks: number;
  /** a glint sweeps across */
  glint: boolean;
  /** rays turn behind it */
  rays: boolean;
}

const GOLD: [number, string][] = [[0, '#fff4b8'], [0.28, '#ffd54a'], [0.62, '#f2a51c'], [1, '#a85d05']];

export const METALS: Record<CupTier, Metal> = {
  bronze: {
    stops: [[0, '#f6c79a'], [0.3, '#d68a4c'], [0.68, '#a65a26'], [1, '#5f2e10']],
    vstops: [[0, '#f0b47c'], [1, '#7a3d16']],
    light: '#ffe0c2',
    dark: '#4a2208',
    base: ['#4a2e1a', '#1e120a'],
    plate: [[0, '#e7a56e'], [1, '#8a4a1e']],
    gems: [],
    glow: 'rgba(214, 128, 62, 0.28)',
    aura: null,
    sparks: 0,
    glint: false,
    rays: false,
  },
  silver: {
    stops: [[0, '#ffffff'], [0.32, '#e3e9f4'], [0.7, '#a3aec6'], [1, '#5f6985']],
    vstops: [[0, '#f4f7ff'], [1, '#7f8aa6']],
    light: '#ffffff',
    dark: '#3a4462',
    base: ['#36416a', '#141a30'],
    plate: [[0, '#f4f7ff'], [1, '#8f9ab4']],
    gems: ['#3d7bff'],
    glow: 'rgba(190, 216, 255, 0.55)',
    aura: null,
    sparks: 0,
    glint: false,
    rays: false,
  },
  gold: {
    stops: GOLD,
    vstops: [[0, '#ffe680'], [1, '#c77a0a']],
    light: '#fff6cf',
    dark: '#7a3f00',
    base: ['#2a1a0c', '#0c0703'],
    plate: GOLD,
    gems: ['#ff2d55', '#18c977', '#18c977'],
    glow: 'rgba(255, 196, 40, 0.85)',
    aura: null,
    sparks: 4,
    glint: true,
    rays: false,
  },
  legend: {
    stops: [[0, '#fffbe6'], [0.25, '#ffe066'], [0.6, '#ffae1a'], [1, '#b8460a']],
    vstops: [[0, '#fff1a8'], [1, '#d0700a']],
    light: '#ffffff',
    dark: '#6a1f3a',
    base: ['#4b1a7a', '#1a0733'],
    plate: [[0, '#ffe9ff'], [0.5, '#e05cff'], [1, '#6b20b8']],
    gems: ['#ff2d8a', '#29e3ff', '#2bff9a', '#b46bff', '#ffd23a'],
    glow: 'rgba(255, 120, 220, 0.9)',
    aura: 'rgba(150, 70, 255, 0.75)',
    sparks: 7,
    glint: true,
    rays: true,
  },
};

/** sparkle spots (x, y, size, delay); Gold uses the first 4, Legend all */
export const SPARK_SPOTS: [number, number, number, number][] = [
  [22, 18, 5.5, 0],
  [98, 28, 4.5, 1.1],
  [92, 74, 3.6, 2],
  [27, 64, 3.2, 2.7],
  [60, 5, 4.2, 0.6],
  [12, 42, 3, 1.6],
  [108, 50, 3.4, 2.3],
];
