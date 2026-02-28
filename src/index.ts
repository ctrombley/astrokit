/**
 * astrokit — A mathematical library for astrology and astronomy.
 *
 * Inspired by and parallel to fretkit's musical library:
 *
 *   Music (fretkit)          →  Astrology/Astronomy (astrokit)
 *   ─────────────────────────────────────────────────────────────
 *   Note (semitones)         →  Angle (degrees)
 *   Interval                 →  Aspect
 *   Mode/Scale               →  ZodiacSign
 *   Chord                    →  Chart
 *   StringNote               →  EclipticPosition
 *   Sequence (voicing)       →  Chart (positions)
 *   tunings.ts               →  planets.ts
 *   chords.ts                →  aspects.ts
 *   modes.ts                 →  signs.ts
 *   harmony.ts               →  Dignity.ts
 *   overtones.ts             →  HarmonicAspects.ts
 *   derivation.ts            →  lots.ts
 *   coltrane.ts              →  HarmonicAspects (symmetric divisions)
 *   synth.ts                 →  astronomy.ts (physics engine)
 *   getStrings.ts            →  houses.ts
 *
 * Both libraries share the same mathematical foundation:
 *   - Cyclic number systems (mod 12 ↔ mod 360)
 *   - Harmonic divisions of a circle
 *   - Consonance from simple integer ratios
 *   - Lookup tables defining named patterns
 *   - Rich type systems for domain modeling
 */

// Core primitive
export { Angle } from './Angle';

// Data tables (lookup definitions)
export { SIGNS, SIGN_NAMES, SIGN_SYMBOLS, signByName, signAtDegree, oppositeSign } from './signs';
export type { SignData } from './signs';

export { ELEMENTS, MODALITIES, elementForSign, modalityForSign, polarityForSign, triplicity, quadruplicity, elementalAffinity } from './elements';
export type { Element, Modality, Polarity } from './elements';

export { MAJOR_ASPECTS, MINOR_ASPECTS, ALL_ASPECTS, aspectByName, findAspect } from './aspects';
export type { AspectData, AspectNature } from './aspects';

export { PLANETS, PLANET_ORDER, CLASSICAL_PLANETS, synodicPeriod } from './planets';
export type { PlanetData, PlanetCategory, OrbitalElements } from './planets';

export { DIGNITY_SCORES, TRIPLICITY_RULERS, EGYPTIAN_TERMS, termRuler, faceRuler } from './dignities';
export type { DignityType, DignityScore } from './dignities';

export { DECANS, decanAtDegree } from './decans';
export type { DecanData } from './decans';

// Class layer
export { ZodiacSign } from './ZodiacSign';
export { Aspect } from './Aspect';
export { CelestialBody } from './CelestialBody';
export { evaluateDignity, strongestPlacement, hasMutualReception } from './Dignity';
export type { DignityReport } from './Dignity';

// Composition layer
export { EclipticPosition } from './EclipticPosition';
export { Chart } from './Chart';
export type { AspectInfo, ChartBalance } from './Chart';

// Arabic Parts
export { LOTS, calculateLot, calculateAllLots } from './lots';
export type { LotDefinition } from './lots';

// Astronomical computations
export { solveKepler, trueAnomaly, heliocentricLongitude, geocentricLongitude, dailyMotion, isRetrograde, findNextAspect } from './astronomy';

// Time conversions
export { J2000, DAYS_PER_CENTURY, DAYS_PER_YEAR, gregorianToJD, jdToGregorian, julianCenturies, daysFromJ2000, dateToJD, jdToDate, gmst, localSiderealTime } from './julian';

// Precession
export { PRECESSION_RATE, GREAT_YEAR, precessionSinceJ2000, ayanamsa, tropicalToSidereal, siderealToTropical, obliquityOfEcliptic, precessionalAge } from './precession';
export type { AyanamsaSystem } from './precession';

// Harmonic analysis
export { generateHarmonicSeries, harmonicPositions, findHarmonicClusters, harmonicSpectrum, harmonicSpiral } from './HarmonicAspects';
export type { HarmonicPoint } from './HarmonicAspects';

// House systems
export { calculateHouses, calculateAscendant, calculateMC, houseForDegree } from './houses';
export type { HouseSystem } from './houses';
