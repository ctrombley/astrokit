/**
 * Dignity — evaluates a planet's strength in a given sign/degree.
 *
 * Analogous to fretkit's harmony.ts getDiatonicChords():
 * just as that function determines whether a chord is diatonic to a key
 * (and thus "at home"), Dignity determines whether a planet is
 * dignified in a sign (and thus "empowered").
 *
 * The dignity system is the "key signature" of astrology:
 *   Rulership  = tonic chord (maximum consonance)
 *   Exaltation = dominant chord (strong resonance)
 *   Triplicity = diatonic chord (belongs to the family)
 *   Term       = passing tone (contextual fit)
 *   Face       = chromatic neighbor (minimal dignity)
 *   Peregrine  = non-diatonic (foreign but not hostile)
 *   Detriment  = borrowed chord (inherently tense)
 *   Fall       = tritone substitution (maximally uncomfortable)
 */

import { PLANETS } from './planets';
import { SIGNS } from './signs';
import { DignityType, DignityScore, DIGNITY_SCORES, TRIPLICITY_RULERS, termRuler, faceRuler } from './dignities';

export interface DignityReport {
  planet: string;
  signIndex: number;
  degree: number;
  dignities: DignityScore[];
  totalScore: number;
  /** Highest dignity achieved. */
  primaryDignity: DignityType;
}

/**
 * Evaluate all essential dignities for a planet at a given ecliptic degree.
 */
export function evaluateDignity(
  planetKey: string,
  eclipticDegree: number,
  isDayChart = true
): DignityReport {
  const planet = PLANETS[planetKey];
  if (!planet) throw new Error(`Unknown planet: ${planetKey}`);

  const normalDeg = ((eclipticDegree % 360) + 360) % 360;
  const signIndex = Math.floor(normalDeg / 30);
  const degInSign = normalDeg % 30;
  const sign = SIGNS[signIndex]!;

  const dignities: DignityScore[] = [];

  // Rulership: planet rules this sign
  if (planet.rulership.includes(signIndex)) {
    dignities.push({ type: 'rulership', score: DIGNITY_SCORES.rulership });
  }

  // Exaltation: planet is exalted in this sign
  if (planet.exaltation === signIndex) {
    dignities.push({ type: 'exaltation', score: DIGNITY_SCORES.exaltation });
  }

  // Triplicity: planet is triplicity ruler for this element
  const tripRulers = TRIPLICITY_RULERS[sign.element];
  if (tripRulers) {
    const activeRuler = isDayChart ? tripRulers.day : tripRulers.night;
    if (activeRuler === planetKey || tripRulers.participating === planetKey) {
      dignities.push({ type: 'triplicity', score: DIGNITY_SCORES.triplicity });
    }
  }

  // Term: planet rules this term/bound
  if (termRuler(signIndex, degInSign) === planetKey) {
    dignities.push({ type: 'term', score: DIGNITY_SCORES.term });
  }

  // Face/Decan: planet rules this face
  if (faceRuler(signIndex, degInSign) === planetKey) {
    dignities.push({ type: 'face', score: DIGNITY_SCORES.face });
  }

  // Detriment: planet is in a sign opposite to one it rules
  if (planet.detriment.includes(signIndex)) {
    dignities.push({ type: 'detriment', score: DIGNITY_SCORES.detriment });
  }

  // Fall: planet is in the sign opposite its exaltation
  if (planet.fall === signIndex) {
    dignities.push({ type: 'fall', score: DIGNITY_SCORES.fall });
  }

  // If no dignities found, planet is peregrine
  if (dignities.length === 0) {
    dignities.push({ type: 'peregrine', score: DIGNITY_SCORES.peregrine });
  }

  const totalScore = dignities.reduce((sum, d) => sum + d.score, 0);

  // Primary dignity: highest positive, or worst negative, or peregrine
  const sorted = [...dignities].sort((a, b) => b.score - a.score);
  const primaryDignity = sorted[0]!.type;

  return {
    planet: planetKey,
    signIndex,
    degree: normalDeg,
    dignities,
    totalScore,
    primaryDignity,
  };
}

/**
 * Find where a planet has maximum dignity (rulership + exaltation).
 * Like finding the "home key" for a musical instrument.
 */
export function strongestPlacement(planetKey: string): { signIndex: number; score: number }[] {
  const results: { signIndex: number; score: number }[] = [];
  for (let signIdx = 0; signIdx < 12; signIdx++) {
    const midDeg = signIdx * 30 + 15;
    const report = evaluateDignity(planetKey, midDeg, true);
    results.push({ signIndex: signIdx, score: report.totalScore });
  }
  return results.sort((a, b) => b.score - a.score);
}

/**
 * Mutual reception: two planets each in the other's rulership sign.
 * Like a key modulation where both keys share common tones.
 */
export function hasMutualReception(
  planet1Key: string,
  sign1Index: number,
  planet2Key: string,
  sign2Index: number
): boolean {
  const p1 = PLANETS[planet1Key];
  const p2 = PLANETS[planet2Key];
  if (!p1 || !p2) return false;
  return p1.rulership.includes(sign2Index) && p2.rulership.includes(sign1Index);
}
