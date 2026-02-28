/**
 * Aspect definitions — angular relationships between celestial bodies.
 *
 * THE key parallel to fretkit's intervals:
 *
 *   Music:     Interval = semitone distance between pitches (mod 12)
 *   Astrology: Aspect   = degree distance between bodies (mod 360)
 *
 * Both systems recognize that certain divisions of the circle are
 * consonant/harmonious and others are dissonant/challenging:
 *
 *   Octave (12/1) ↔ Conjunction (360/1)  — identity/unity
 *   Fifth  (12/2≈7) ↔ Opposition (360/2) — maximum tension
 *   Fourth (12/3≈5) ↔ Trine (360/3)      — flowing harmony
 *   Third  (12/4≈4) ↔ Square (360/4)     — dynamic tension
 *   etc.
 *
 * Harmonic number n means the circle is divided into n equal parts.
 * Aspect = 360° / n. This is identical to how overtones divide a string.
 */

export type AspectNature = 'harmonious' | 'challenging' | 'neutral' | 'variable';

export interface AspectData {
  /** English name. */
  name: string;
  /** Unicode symbol. */
  symbol: string;
  /** Exact angle in degrees. */
  angle: number;
  /** Harmonic number: 360 / angle. */
  harmonic: number;
  /** Default orb (tolerance) in degrees. */
  defaultOrb: number;
  /** Nature of the aspect. */
  nature: AspectNature;
  /** Is this a major (Ptolemaic) aspect? */
  major: boolean;
}

/**
 * Major (Ptolemaic) aspects — the "diatonic intervals" of astrology.
 * These 5 aspects are universally recognized, just as P1, M3, P5, P8
 * are the backbone of Western harmony.
 */
export const MAJOR_ASPECTS: AspectData[] = [
  {
    name: 'Conjunction', symbol: '☌', angle: 0,
    harmonic: 1, defaultOrb: 10, nature: 'variable', major: true,
  },
  {
    name: 'Sextile', symbol: '⚹', angle: 60,
    harmonic: 6, defaultOrb: 6, nature: 'harmonious', major: true,
  },
  {
    name: 'Square', symbol: '□', angle: 90,
    harmonic: 4, defaultOrb: 8, nature: 'challenging', major: true,
  },
  {
    name: 'Trine', symbol: '△', angle: 120,
    harmonic: 3, defaultOrb: 8, nature: 'harmonious', major: true,
  },
  {
    name: 'Opposition', symbol: '☍', angle: 180,
    harmonic: 2, defaultOrb: 10, nature: 'challenging', major: true,
  },
];

/**
 * Minor aspects — the "chromatic intervals" of astrology.
 * Less commonly used but add nuance, like augmented 4ths and minor 2nds.
 */
export const MINOR_ASPECTS: AspectData[] = [
  {
    name: 'Semi-sextile', symbol: '⚺', angle: 30,
    harmonic: 12, defaultOrb: 2, nature: 'neutral', major: false,
  },
  {
    name: 'Semi-square', symbol: '∠', angle: 45,
    harmonic: 8, defaultOrb: 2, nature: 'challenging', major: false,
  },
  {
    name: 'Quintile', symbol: 'Q', angle: 72,
    harmonic: 5, defaultOrb: 2, nature: 'harmonious', major: false,
  },
  {
    name: 'Sesquiquadrate', symbol: '⚼', angle: 135,
    harmonic: 8 / 3, defaultOrb: 2, nature: 'challenging', major: false,
  },
  {
    name: 'Biquintile', symbol: 'bQ', angle: 144,
    harmonic: 5 / 2, defaultOrb: 2, nature: 'harmonious', major: false,
  },
  {
    name: 'Quincunx', symbol: '⚻', angle: 150,
    harmonic: 12 / 5, defaultOrb: 3, nature: 'challenging', major: false,
  },
];

/** All aspects, major then minor. */
export const ALL_ASPECTS: AspectData[] = [...MAJOR_ASPECTS, ...MINOR_ASPECTS];

/** Lookup aspect by name (case-insensitive). */
export function aspectByName(name: string): AspectData | undefined {
  return ALL_ASPECTS.find(a => a.name.toLowerCase() === name.toLowerCase());
}

/**
 * Find which aspect (if any) matches a given angular separation.
 * Returns the matching aspect and the orb (deviation from exact), or null.
 */
export function findAspect(
  separation: number,
  majorOnly = false,
  customOrbs?: Partial<Record<string, number>>
): { aspect: AspectData; orb: number } | null {
  const pool = majorOnly ? MAJOR_ASPECTS : ALL_ASPECTS;
  // Normalize to 0–180 (aspects are symmetric)
  const sep = Math.abs(separation);
  const normalSep = sep > 180 ? 360 - sep : sep;

  let best: { aspect: AspectData; orb: number } | null = null;

  for (const aspect of pool) {
    const orb = customOrbs?.[aspect.name] ?? aspect.defaultOrb;
    const deviation = Math.abs(normalSep - aspect.angle);
    if (deviation <= orb) {
      if (!best || deviation < best.orb) {
        best = { aspect, orb: deviation };
      }
    }
  }

  return best;
}
