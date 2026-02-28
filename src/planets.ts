/**
 * Planet data — celestial bodies with orbital elements.
 *
 * Analogous to fretkit's tunings.ts: just as tunings define the
 * physical strings of a guitar (open note frequencies), planets define
 * the physical bodies whose positions we compute.
 *
 * Orbital elements are J2000.0 epoch (JD 2451545.0 = 2000-01-01 12:00 TT).
 * These are low-accuracy mean elements sufficient for ~1° precision
 * over several decades. For sub-arcminute precision, use VSOP87 or JPL DE.
 *
 * The mathematical beauty: each planet's position is determined by
 * 6 Keplerian elements — an ellipse in 3D space fully specified by:
 *   a  = semi-major axis (AU)
 *   e  = eccentricity (0=circle, 1=parabola)
 *   i  = inclination to ecliptic (degrees)
 *   Ω  = longitude of ascending node (degrees)
 *   ω  = argument of perihelion (degrees)
 *   M₀ = mean anomaly at epoch (degrees)
 *
 * Plus the period T (years) from which we derive daily motion.
 */

export type PlanetCategory = 'luminary' | 'personal' | 'social' | 'transpersonal' | 'point';

export interface OrbitalElements {
  /** Semi-major axis in AU. */
  a: number;
  /** Eccentricity. */
  e: number;
  /** Inclination to ecliptic in degrees. */
  i: number;
  /** Longitude of ascending node in degrees. */
  omega: number;
  /** Argument of perihelion in degrees. */
  w: number;
  /** Mean anomaly at J2000.0 in degrees. */
  M0: number;
  /** Orbital period in Julian years. */
  period: number;
}

export interface PlanetData {
  /** Internal key. */
  key: string;
  /** Display name. */
  name: string;
  /** Unicode symbol. */
  symbol: string;
  /** Category for interpretation. */
  category: PlanetCategory;
  /** Mean daily motion in degrees/day. */
  meanDailyMotion: number;
  /** Orbital elements (null for calculated points like nodes). */
  elements: OrbitalElements | null;
  /** Signs of dignity — rulership (sign indices). */
  rulership: number[];
  /** Sign index of exaltation, or null. */
  exaltation: number | null;
  /** Signs of detriment (opposite rulership). */
  detriment: number[];
  /** Sign index of fall (opposite exaltation), or null. */
  fall: number | null;
}

/**
 * Planet registry.
 *
 * Like fretkit's chord registry maps names to interval patterns,
 * this maps planet keys to orbital + dignity data.
 */
export const PLANETS: Record<string, PlanetData> = {
  sun: {
    key: 'sun', name: 'Sun', symbol: '☉', category: 'luminary',
    meanDailyMotion: 0.9856474,
    elements: {
      a: 1.00000261, e: 0.01671123, i: 0.00005,
      omega: -11.26064, w: 102.93768, M0: 357.52911,
      period: 1.0000174,
    },
    rulership: [4], exaltation: 0, detriment: [10], fall: 6,
  },
  moon: {
    key: 'moon', name: 'Moon', symbol: '☽', category: 'luminary',
    meanDailyMotion: 13.1763904,
    elements: {
      a: 0.00257184, e: 0.0549006, i: 5.1454,
      omega: 125.08, w: 318.15, M0: 134.96,
      period: 0.0748013,
    },
    rulership: [3], exaltation: 1, detriment: [9], fall: 7,
  },
  mercury: {
    key: 'mercury', name: 'Mercury', symbol: '☿', category: 'personal',
    meanDailyMotion: 4.0923344,
    elements: {
      a: 0.38709927, e: 0.20563593, i: 7.00497,
      omega: 48.33167, w: 29.12478, M0: 174.79564,
      period: 0.2408467,
    },
    rulership: [2, 5], exaltation: 5, detriment: [8, 11], fall: 11,
  },
  venus: {
    key: 'venus', name: 'Venus', symbol: '♀', category: 'personal',
    meanDailyMotion: 1.6021302,
    elements: {
      a: 0.72333566, e: 0.00677672, i: 3.39467,
      omega: 76.68069, w: 54.85229, M0: 50.41615,
      period: 0.6151970,
    },
    rulership: [1, 6], exaltation: 11, detriment: [7, 0], fall: 5,
  },
  mars: {
    key: 'mars', name: 'Mars', symbol: '♂', category: 'personal',
    meanDailyMotion: 0.5240208,
    elements: {
      a: 1.52371034, e: 0.09339410, i: 1.84969,
      omega: 49.55954, w: 286.50168, M0: 19.39220,
      period: 1.8808158,
    },
    rulership: [0, 7], exaltation: 9, detriment: [6, 1], fall: 3,
  },
  jupiter: {
    key: 'jupiter', name: 'Jupiter', symbol: '♃', category: 'social',
    meanDailyMotion: 0.0831294,
    elements: {
      a: 5.20288700, e: 0.04838624, i: 1.30327,
      omega: 100.55615, w: 273.86706, M0: 20.02032,
      period: 11.862615,
    },
    rulership: [8, 11], exaltation: 3, detriment: [2, 5], fall: 9,
  },
  saturn: {
    key: 'saturn', name: 'Saturn', symbol: '♄', category: 'social',
    meanDailyMotion: 0.0334979,
    elements: {
      a: 9.53667594, e: 0.05386179, i: 2.48599,
      omega: 113.71504, w: 339.39153, M0: 317.02011,
      period: 29.447498,
    },
    rulership: [9, 10], exaltation: 6, detriment: [3, 4], fall: 0,
  },
  uranus: {
    key: 'uranus', name: 'Uranus', symbol: '♅', category: 'transpersonal',
    meanDailyMotion: 0.0117260,
    elements: {
      a: 19.18916464, e: 0.04725744, i: 0.77264,
      omega: 74.01693, w: 96.99887, M0: 142.23864,
      period: 84.016846,
    },
    rulership: [10], exaltation: 7, detriment: [4], fall: 1,
  },
  neptune: {
    key: 'neptune', name: 'Neptune', symbol: '♆', category: 'transpersonal',
    meanDailyMotion: 0.0059816,
    elements: {
      a: 30.06992276, e: 0.00859048, i: 1.76917,
      omega: 131.72169, w: 276.04598, M0: 256.22807,
      period: 164.79132,
    },
    rulership: [11], exaltation: 3, detriment: [5], fall: 9,
  },
  pluto: {
    key: 'pluto', name: 'Pluto', symbol: '♇', category: 'transpersonal',
    meanDailyMotion: 0.0039780,
    elements: {
      a: 39.48211675, e: 0.24882730, i: 17.14001,
      omega: 110.30347, w: 113.76329, M0: 14.53458,
      period: 247.92065,
    },
    rulership: [7], exaltation: 0, detriment: [1], fall: 6,
  },
  northNode: {
    key: 'northNode', name: 'North Node', symbol: '☊', category: 'point',
    meanDailyMotion: -0.0529539,
    elements: null,
    rulership: [], exaltation: null, detriment: [], fall: null,
  },
  southNode: {
    key: 'southNode', name: 'South Node', symbol: '☋', category: 'point',
    meanDailyMotion: -0.0529539,
    elements: null,
    rulership: [], exaltation: null, detriment: [], fall: null,
  },
};

/** Planet keys in traditional order (Chaldean order by speed). */
export const PLANET_ORDER: string[] = [
  'moon', 'mercury', 'venus', 'sun', 'mars', 'jupiter', 'saturn',
  'uranus', 'neptune', 'pluto',
];

/** Classical planets only (visible to naked eye). */
export const CLASSICAL_PLANETS: string[] = [
  'sun', 'moon', 'mercury', 'venus', 'mars', 'jupiter', 'saturn',
];

/**
 * Synodic period between two planets (days).
 *
 * This is the beat frequency of two orbits:
 *   1/P_synodic = |1/P1 - 1/P2|
 *
 * Perfectly analogous to acoustic beat frequency:
 *   f_beat = |f1 - f2|
 */
export function synodicPeriod(planet1: PlanetData, planet2: PlanetData): number {
  if (!planet1.elements || !planet2.elements) return Infinity;
  const p1 = planet1.elements.period * 365.25;
  const p2 = planet2.elements.period * 365.25;
  return Math.abs(1 / (1 / p1 - 1 / p2));
}
