/**
 * Arabic Parts (Lots) — calculated sensitive points in a chart.
 *
 * Analogous to fretkit's derivation.ts: just as interval chains generate
 * new tones from a root (e.g., stacking fifths to derive the chromatic scale),
 * Lots derive new chart points from the positions of existing bodies.
 *
 * The formula: Lot = Ascendant + Planet_A - Planet_B
 *
 * This is additive on the ecliptic circle (mod 360°), exactly like
 * interval arithmetic is additive on the chromatic circle (mod 12).
 *
 * The most famous: Part of Fortune = ASC + Moon - Sun (day chart)
 *                                  = ASC + Sun - Moon (night chart)
 */

import { Angle } from './Angle';

export interface LotDefinition {
  name: string;
  /** The body whose longitude is added. */
  addBody: string;
  /** The body whose longitude is subtracted. */
  subtractBody: string;
  /** Reverse formula for night charts? */
  reverseAtNight: boolean;
  /** Brief description. */
  description: string;
}

/**
 * Classical Arabic Parts — the "derived scales" of astrology.
 *
 * Each Lot creates a new sensitive point from the relationship
 * between two planets, anchored to the Ascendant.
 *
 * Like how fretkit can derive the Pythagorean scale from stacking
 * perfect fifths, these derive chart points from stacking planet positions.
 */
export const LOTS: LotDefinition[] = [
  {
    name: 'Part of Fortune',
    addBody: 'moon', subtractBody: 'sun', reverseAtNight: true,
    description: 'Material well-being, physical body, worldly luck',
  },
  {
    name: 'Part of Spirit',
    addBody: 'sun', subtractBody: 'moon', reverseAtNight: true,
    description: 'Soul purpose, will, spiritual direction',
  },
  {
    name: 'Part of Eros',
    addBody: 'venus', subtractBody: 'mars', reverseAtNight: true,
    description: 'Love, desire, attraction',
  },
  {
    name: 'Part of Victory',
    addBody: 'jupiter', subtractBody: 'mars', reverseAtNight: false,
    description: 'Success, triumph, achievement',
  },
  {
    name: 'Part of Nemesis',
    addBody: 'saturn', subtractBody: 'mars', reverseAtNight: false,
    description: 'Hidden enemies, obstacles, karma',
  },
  {
    name: 'Part of Courage',
    addBody: 'mars', subtractBody: 'mercury', reverseAtNight: true,
    description: 'Boldness, initiative, assertiveness',
  },
  {
    name: 'Part of Commerce',
    addBody: 'mercury', subtractBody: 'venus', reverseAtNight: true,
    description: 'Trade, communication in business',
  },
];

/**
 * Calculate a Lot from planet positions.
 *
 * Formula: Lot = Ascendant + addBody - subtractBody
 * For night charts with reverseAtNight: swap add/subtract bodies.
 *
 * The arithmetic is pure mod-360° addition and subtraction,
 * identical to how fretkit does interval arithmetic in mod-12.
 */
export function calculateLot(
  lot: LotDefinition,
  ascendant: Angle,
  bodyPositions: Record<string, Angle>,
  isDayChart: boolean
): Angle {
  let addKey = lot.addBody;
  let subKey = lot.subtractBody;

  // Reverse for night charts if specified
  if (!isDayChart && lot.reverseAtNight) {
    [addKey, subKey] = [subKey, addKey];
  }

  const addPos = bodyPositions[addKey];
  const subPos = bodyPositions[subKey];

  if (!addPos || !subPos) {
    throw new Error(`Missing positions for lot calculation: need ${addKey} and ${subKey}`);
  }

  // Lot = ASC + add - sub (mod 360)
  return new Angle(ascendant.degrees + addPos.degrees - subPos.degrees);
}

/**
 * Calculate all classical Lots for a chart.
 */
export function calculateAllLots(
  ascendant: Angle,
  bodyPositions: Record<string, Angle>,
  isDayChart: boolean
): { lot: LotDefinition; position: Angle }[] {
  return LOTS.map(lot => ({
    lot,
    position: calculateLot(lot, ascendant, bodyPositions, isDayChart),
  }));
}
