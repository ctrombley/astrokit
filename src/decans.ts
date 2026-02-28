/**
 * Decans — 10° subdivisions of the zodiac (36 total).
 *
 * Three decans per sign, each with a planetary ruler.
 * The decan system adds granularity within signs, much like how
 * fretkit's scale degrees add context within an octave.
 *
 * Two systems are provided:
 * 1. Chaldean (traditional): rulers cycle through the Chaldean order
 * 2. Triplicity (modern): rulers follow the element's sign rulers
 */

import { SIGNS } from './signs';
import { faceRuler } from './dignities';

export interface DecanData {
  /** Absolute decan index (0–35). */
  index: number;
  /** Parent sign index (0–11). */
  signIndex: number;
  /** Decan within sign (0, 1, or 2). */
  decanInSign: number;
  /** Start degree on ecliptic. */
  startDegree: number;
  /** End degree on ecliptic. */
  endDegree: number;
  /** Chaldean (face) ruler. */
  chaldeanRuler: string;
  /** Triplicity-based ruler (the sign ruler of the same-element sign). */
  triplicityRuler: string;
}

/**
 * Generate all 36 decans.
 *
 * Triplicity rulers: for each sign, the three decans are ruled by
 * the three signs of the same element, in order.
 * E.g., Aries (fire) decans: Aries ruler (Mars), Leo ruler (Sun), Sag ruler (Jupiter).
 */
function generateDecans(): DecanData[] {
  const decans: DecanData[] = [];

  for (let signIdx = 0; signIdx < 12; signIdx++) {
    const sign = SIGNS[signIdx]!;
    // Find the 3 signs of the same element (triplicity)
    const triplicitySignIndices: number[] = [];
    for (let s = 0; s < 12; s++) {
      if (SIGNS[s]!.element === sign.element) {
        triplicitySignIndices.push(s);
      }
    }
    // Rotate so current sign is first
    const selfPos = triplicitySignIndices.indexOf(signIdx);
    const rotated = [
      ...triplicitySignIndices.slice(selfPos),
      ...triplicitySignIndices.slice(0, selfPos),
    ];

    for (let d = 0; d < 3; d++) {
      const absIndex = signIdx * 3 + d;
      const startDeg = signIdx * 30 + d * 10;
      decans.push({
        index: absIndex,
        signIndex: signIdx,
        decanInSign: d,
        startDegree: startDeg,
        endDegree: startDeg + 10,
        chaldeanRuler: faceRuler(signIdx, d * 10),
        triplicityRuler: SIGNS[rotated[d]!]!.ruler,
      });
    }
  }

  return decans;
}

export const DECANS: DecanData[] = generateDecans();

/** Get the decan for an ecliptic degree. */
export function decanAtDegree(degree: number): DecanData {
  const norm = ((degree % 360) + 360) % 360;
  return DECANS[Math.floor(norm / 10)]!;
}
