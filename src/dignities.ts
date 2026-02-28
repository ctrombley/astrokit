/**
 * Essential Dignities — the "key signatures" of astrology.
 *
 * Just as fretkit's harmony.ts maps which chords are diatonic to a key
 * (and which are chromatic/borrowed), the dignity system maps which
 * planets are "at home" in which signs.
 *
 * The scoring system (from Lilly's Christian Astrology):
 *   Rulership:  +5   (like root note of a key — perfectly consonant)
 *   Exaltation: +4   (like the dominant — strong affinity)
 *   Triplicity: +3   (like diatonic chord — belongs to the element)
 *   Term:       +2   (like a passing tone — contextual fit)
 *   Face/Decan: +1   (like a chromatic neighbor — minimal dignity)
 *   Peregrine:   0   (like a non-diatonic tone — no inherent support)
 *   Detriment:  -5   (like a tritone in classical harmony — maximally foreign)
 *   Fall:       -4   (like a chromatic clash — uncomfortable)
 */

export type DignityType = 'rulership' | 'exaltation' | 'triplicity' | 'term' | 'face' | 'peregrine' | 'detriment' | 'fall';

export interface DignityScore {
  type: DignityType;
  score: number;
}

/** Lilly's traditional point values. */
export const DIGNITY_SCORES: Record<DignityType, number> = {
  rulership: 5,
  exaltation: 4,
  triplicity: 3,
  term: 2,
  face: 1,
  peregrine: 0,
  detriment: -5,
  fall: -4,
};

/**
 * Triplicity rulers (Dorothean system).
 * Keyed by element, provides day ruler, night ruler, and participating ruler.
 *
 * Like how a key's parallel major/minor shares some but not all chords,
 * day and night charts share triplicity rulers but with different emphasis.
 */
export const TRIPLICITY_RULERS: Record<string, { day: string; night: string; participating: string }> = {
  fire:  { day: 'sun',     night: 'jupiter', participating: 'saturn' },
  earth: { day: 'venus',   night: 'moon',    participating: 'mars' },
  air:   { day: 'saturn',  night: 'mercury',  participating: 'jupiter' },
  water: { day: 'venus',   night: 'mars',    participating: 'moon' },
};

/**
 * Egyptian terms (bounds) — fine subdivisions of each sign.
 *
 * Each sign is divided into 5 unequal segments, each ruled by a planet.
 * This is like fretkit's scale degree function: within each octave position,
 * certain intervals have different qualities.
 *
 * Format: [endDegree, rulerPlanetKey][]
 * Degrees are within the sign (0–30).
 */
export const EGYPTIAN_TERMS: Record<number, [number, string][]> = {
  // Aries
  0: [[6, 'jupiter'], [12, 'venus'], [20, 'mercury'], [25, 'mars'], [30, 'saturn']],
  // Taurus
  1: [[8, 'venus'], [14, 'mercury'], [22, 'jupiter'], [27, 'saturn'], [30, 'mars']],
  // Gemini
  2: [[6, 'mercury'], [12, 'jupiter'], [17, 'venus'], [24, 'mars'], [30, 'saturn']],
  // Cancer
  3: [[7, 'mars'], [13, 'venus'], [19, 'mercury'], [26, 'jupiter'], [30, 'saturn']],
  // Leo
  4: [[6, 'jupiter'], [11, 'venus'], [18, 'saturn'], [24, 'mercury'], [30, 'mars']],
  // Virgo
  5: [[7, 'mercury'], [17, 'venus'], [21, 'jupiter'], [28, 'mars'], [30, 'saturn']],
  // Libra
  6: [[6, 'saturn'], [14, 'mercury'], [21, 'jupiter'], [28, 'venus'], [30, 'mars']],
  // Scorpio
  7: [[7, 'mars'], [11, 'venus'], [19, 'mercury'], [24, 'jupiter'], [30, 'saturn']],
  // Sagittarius
  8: [[12, 'jupiter'], [17, 'venus'], [21, 'mercury'], [26, 'saturn'], [30, 'mars']],
  // Capricorn
  9: [[7, 'mercury'], [14, 'jupiter'], [22, 'venus'], [26, 'saturn'], [30, 'mars']],
  // Aquarius
  10: [[7, 'mercury'], [13, 'venus'], [20, 'jupiter'], [25, 'mars'], [30, 'saturn']],
  // Pisces
  11: [[12, 'venus'], [16, 'jupiter'], [19, 'mercury'], [28, 'mars'], [30, 'saturn']],
};

/**
 * Find the term ruler for a given sign index and degree within sign.
 */
export function termRuler(signIndex: number, degreeInSign: number): string {
  const terms = EGYPTIAN_TERMS[signIndex];
  if (!terms) return 'unknown';
  for (const [endDeg, ruler] of terms) {
    if (degreeInSign < endDeg) return ruler;
  }
  return terms[terms.length - 1]![1];
}

/**
 * Face (decan) rulers — Chaldean order repeating.
 *
 * Each sign is divided into three 10° faces.
 * Rulers follow the Chaldean order: Mars, Sun, Venus, Mercury, Moon, Saturn, Jupiter.
 * Starting from Mars ruling 0°–10° Aries.
 *
 * This is a perfect mod-7 cycle over 36 faces, like how
 * the circle of fifths is a mod-12 cycle over pitch classes.
 */
const CHALDEAN_ORDER = ['mars', 'sun', 'venus', 'mercury', 'moon', 'saturn', 'jupiter'];

export function faceRuler(signIndex: number, degreeInSign: number): string {
  const decanIndex = Math.floor(degreeInSign / 10);
  const absoluteDecan = signIndex * 3 + decanIndex;
  return CHALDEAN_ORDER[absoluteDecan % 7]!;
}
