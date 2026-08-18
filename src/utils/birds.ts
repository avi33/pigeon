import { Bird, BirdId } from '../types';

// ── Bird Catalog ──
// Real species, real cruising speeds. Ordered fastest → slowest
// so the picker reads as a speed scale, left to right.

export const BIRDS: Bird[] = [
  {
    id: 'peregrine_falcon',
    name: 'Peregrine Falcon',
    emoji: '🦅',
    baseSpeedKmh: 320,
    tagline: 'The fastest animal alive. Express post.',
  },
  {
    id: 'homing_pigeon',
    name: 'Homing Pigeon',
    emoji: '🕊️',
    baseSpeedKmh: 177,
    tagline: 'The classic. Bred to find its way home.',
  },
  {
    id: 'albatross',
    name: 'Albatross',
    emoji: '🦢',
    baseSpeedKmh: 127,
    tagline: 'Crosses oceans without flapping.',
  },
  {
    id: 'ostrich',
    name: 'Ostrich',
    emoji: '🦤',
    baseSpeedKmh: 70,
    tagline: 'Cannot fly. Runs the whole way. Sincerely.',
  },
  {
    id: 'barn_swallow',
    name: 'Barn Swallow',
    emoji: '🐦',
    baseSpeedKmh: 50,
    tagline: 'In no particular hurry.',
  },
];

export const DEFAULT_BIRD_ID: BirdId = 'homing_pigeon';

/** Look up a bird by id. Falls back to the first bird rather than throwing. */
export function getBird(id: BirdId): Bird {
  return BIRDS.find((b) => b.id === id) ?? BIRDS[0];
}
