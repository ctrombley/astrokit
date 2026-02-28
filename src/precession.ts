/**
 * Precession of the equinoxes — the slow drift between tropical and sidereal zodiacs.
 *
 * The vernal equinox (0° Aries in the tropical zodiac) drifts backward
 * through the constellations at ~50.29"/year, completing one full cycle
 * in ~25,772 years (the "Great Year" or Platonic Year).
 *
 * This is analogous to the difference between equal temperament and
 * just intonation in music: both are valid tuning systems, both "work,"
 * but they diverge by small amounts (the syntonic comma in music,
 * the ayanamsa in astrology).
 *
 * Tropical zodiac = equal temperament (fixed, mathematically regular)
 * Sidereal zodiac = just intonation (tied to physical reference points)
 *
 * The ayanamsa is the current offset between them — like the comma
 * between a Pythagorean and just major third.
 */

import { Angle } from './Angle';
import { julianCenturies } from './julian';

/** Mean precession rate in arcseconds per Julian year. */
export const PRECESSION_RATE = 50.2882;

/** Approximate length of the precessional cycle in years. */
export const GREAT_YEAR = (360 * 3600) / PRECESSION_RATE; // ~25,772 years

/**
 * General precession in longitude at a given JD.
 * Returns the accumulated precession from J2000.0 in degrees.
 *
 * Uses the IAU 2006 precession model (truncated).
 */
export function precessionSinceJ2000(jd: number): number {
  const T = julianCenturies(jd);
  // IAU 2006 polynomial (arcseconds)
  const psi = 5028.796195 * T
    + 1.1054348 * T * T
    - 0.00007964 * T * T * T;
  return psi / 3600; // convert to degrees
}

/**
 * Ayanamsa — the offset between tropical and sidereal zodiacs.
 *
 * Multiple systems exist. The most common:
 * - Lahiri (Chitrapaksha): most widely used in Vedic astrology
 * - Fagan-Bradley: used in Western sidereal astrology
 * - Raman: B.V. Raman's system
 *
 * Lahiri ayanamsa = precession since the epoch when the two zodiacs aligned.
 * Traditional alignment epoch: ~285 CE (when 0° Aries tropical ≈ star Spica at 0° Libra sidereal).
 */
export type AyanamsaSystem = 'lahiri' | 'fagan-bradley' | 'raman';

/** Reference ayanamsa values at J2000.0 (degrees). */
const AYANAMSA_J2000: Record<AyanamsaSystem, number> = {
  'lahiri': 23.853,       // Lahiri at J2000.0
  'fagan-bradley': 24.736, // Fagan-Bradley at J2000.0
  'raman': 22.375,         // Raman at J2000.0
};

/**
 * Compute ayanamsa at a given JD.
 * This is the angular offset to convert tropical → sidereal.
 */
export function ayanamsa(jd: number, system: AyanamsaSystem = 'lahiri'): number {
  const T = julianCenturies(jd);
  const base = AYANAMSA_J2000[system];
  // Linear approximation: ayanamsa grows by precession rate
  return base + (PRECESSION_RATE / 3600) * T * 100; // T is in centuries
}

/**
 * Convert tropical longitude to sidereal.
 * sidereal = tropical - ayanamsa
 */
export function tropicalToSidereal(
  tropicalLon: Angle,
  jd: number,
  system: AyanamsaSystem = 'lahiri'
): Angle {
  return tropicalLon.subtract(ayanamsa(jd, system));
}

/**
 * Convert sidereal longitude to tropical.
 * tropical = sidereal + ayanamsa
 */
export function siderealToTropical(
  siderealLon: Angle,
  jd: number,
  system: AyanamsaSystem = 'lahiri'
): Angle {
  return siderealLon.add(ayanamsa(jd, system));
}

/**
 * Obliquity of the ecliptic (axial tilt) in degrees.
 * Currently ~23.44° and slowly decreasing.
 *
 * This determines the amplitude of seasonal variation, like how
 * the depth of a vibrato determines the pitch variation range.
 */
export function obliquityOfEcliptic(jd: number): number {
  const T = julianCenturies(jd);
  // IAU 2006 formula (arcseconds from base)
  const eps0 = 84381.406; // arcseconds at J2000.0
  const eps = eps0
    - 46.836769 * T
    - 0.0001831 * T * T
    + 0.00200340 * T * T * T;
  return eps / 3600;
}

/**
 * Precessional age (which constellation the vernal equinox occupies).
 *
 * Returns the sidereal sign index and degree of the vernal point.
 * We are currently in the transition from the Age of Pisces to the Age of Aquarius.
 *
 * Like tracking which key a piece of music is in at a given moment —
 * the precessional cycle is the slowest "modulation" in the cosmos.
 */
export function precessionalAge(jd: number): { signIndex: number; degreeInSign: number; ageName: string } {
  // The vernal equinox's sidereal position = 360° - precession (since it moves backward)
  const totalPrecession = precessionSinceJ2000(jd);
  // At J2000, vernal equinox is at ~5° Pisces (sidereal) in Lahiri
  const basePosition = 360 - 23.853; // ~336.15° = ~6° Pisces
  const currentPosition = ((basePosition - totalPrecession) % 360 + 360) % 360;
  const signIndex = Math.floor(currentPosition / 30);
  const degreeInSign = currentPosition % 30;

  const SIGN_NAMES = [
    'Aries', 'Taurus', 'Gemini', 'Cancer', 'Leo', 'Virgo',
    'Libra', 'Scorpio', 'Sagittarius', 'Capricorn', 'Aquarius', 'Pisces',
  ];

  return {
    signIndex,
    degreeInSign,
    ageName: `Age of ${SIGN_NAMES[signIndex]}`,
  };
}
