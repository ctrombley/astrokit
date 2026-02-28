# astrokit

[![CI](https://github.com/ctrombley/astrokit/actions/workflows/ci.yml/badge.svg)](https://github.com/ctrombley/astrokit/actions/workflows/ci.yml)
[![npm version](https://img.shields.io/npm/v/@ctrombley/astrokit.svg)](https://www.npmjs.com/package/@ctrombley/astrokit)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

A mathematical library for astrology and astronomy. Zero dependencies, pure TypeScript.

The celestial companion to [fretkit](https://github.com/ctrombley/fretkit) — same mathematical foundations, different domain.

| Music (fretkit) | Astrology (astrokit) |
|---|---|
| Note (semitones) | Angle (degrees) |
| Interval | Aspect |
| Mode/Scale | ZodiacSign |
| Chord | Chart |
| StringNote | EclipticPosition |
| tunings.ts | planets.ts |
| chords.ts | aspects.ts |
| modes.ts | signs.ts |
| overtones.ts | HarmonicAspects.ts |

## Install

```bash
npm i @ctrombley/astrokit
```

## Quick Start

### Angle math (the core primitive)

```ts
import { Angle } from '@ctrombley/astrokit';

const a = new Angle(120);
a.signIndex;        // 3 (Cancer)
a.degreeInSign;     // 0
a.shortestArc(new Angle(240)); // 120 (a trine!)
a.midpoint(new Angle(240));    // Angle(180)
```

### Aspect detection

```ts
import { Aspect, Angle } from '@ctrombley/astrokit';

const result = Aspect.between(new Angle(10), new Angle(130));
result?.aspect.name;  // "Trine"
result?.orb;          // 0 (exact)

const trine = new Aspect('Trine');
trine.harmonic;       // 3
trine.isHarmonious;   // true
```

### Chart computation

```ts
import { Chart } from '@ctrombley/astrokit';

// Compute chart for a date and location
const chart = Chart.compute(
  new Date('2000-01-01T12:00:00Z'),
  51.5,  // latitude (London)
  -0.1   // longitude
);

// Find all aspects
const aspects = chart.aspects(true); // major only

// Element/modality balance
const balance = chart.balance();
balance.dominantElement;  // "earth", "fire", etc.

// Detect patterns (Grand Trine, T-Square, Grand Cross)
const patterns = chart.patterns();

// Full summary
console.log(chart.summary());
```

## API Overview

### Core

- **`Angle`** — The fundamental primitive. Normalized to [0, 360), with DMS conversion, zodiac sign mapping, arithmetic, midpoints, and shortest arc.

### Data Tables

- **`SIGNS`** / **`signByName()`** / **`signAtDegree()`** — 12 zodiac signs with element, modality, ruler
- **`MAJOR_ASPECTS`** / **`MINOR_ASPECTS`** / **`findAspect()`** — Aspect definitions with orbs
- **`PLANETS`** / **`PLANET_ORDER`** — Planetary data with J2000 orbital elements
- **`ELEMENTS`** / **`MODALITIES`** — Elemental and modal classifications
- **`DIGNITY_SCORES`** / **`TRIPLICITY_RULERS`** / **`EGYPTIAN_TERMS`** — Essential dignity tables
- **`DECANS`** / **`decanAtDegree()`** — Decan divisions with Chaldean rulers

### Classes

- **`ZodiacSign`** — Sign with element, modality, ruler, triplicity, affinity
- **`Aspect`** — Aspect with harmonic number, nature, orb checking
- **`CelestialBody`** — Planet with orbital frequency, speed comparisons, period ratios
- **`EclipticPosition`** — A body at a degree, with sign, decan, dignity, applying/separating
- **`Chart`** — Full chart: positions, aspects, balance, patterns, houses, Arabic parts

### Computation

- **`solveKepler()`** / **`trueAnomaly()`** — Kepler's equation solver
- **`geocentricLongitude()`** / **`heliocentricLongitude()`** — Planetary positions
- **`dailyMotion()`** / **`isRetrograde()`** — Motion and retrograde detection
- **`gregorianToJD()`** / **`dateToJD()`** — Julian date conversions
- **`gmst()`** / **`localSiderealTime()`** — Sidereal time
- **`precessionSinceJ2000()`** / **`ayanamsa()`** — Precession and sidereal/tropical conversion

### Harmonic Analysis

- **`generateHarmonicSeries()`** — Like an overtone series: harmonics 1-N with angles and consonance
- **`harmonicSpectrum()`** — Analyze which harmonics dominate a set of positions
- **`findHarmonicClusters()`** — Detect geometric patterns (grand trines, grand crosses)

### House Systems

- **`calculateHouses()`** — Whole-sign, equal, Placidus, Koch, Campanus
- **`calculateAscendant()`** / **`calculateMC()`** — Angular points

## The Music-Astrology Parallel

Both music and astrology are built on the same mathematics: dividing a circle into harmonically related parts.

In music, the octave (2:1 frequency ratio) maps to a circle of 12 semitones. Consonant intervals arise from simple integer ratios: the perfect fifth (3:2) divides the circle into 7+5, the major third (5:4) into 4+8.

In astrology, the ecliptic is a circle of 360 degrees. The major aspects arise from the same harmonic divisions:

| Harmonic | Music | Astrology | Angle |
|---|---|---|---|
| 1 | Unison | Conjunction | 0 |
| 2 | Octave | Opposition | 180 |
| 3 | Perfect fifth | Trine | 120 |
| 4 | Perfect fourth | Square | 90 |
| 6 | Major third | Sextile | 60 |

The synodic period between two planets follows the same beat frequency formula as two close musical pitches:

```
Music:     f_beat = |f1 - f2|
Astronomy: 1/T_syn = |1/T1 - 1/T2|
```

This isn't metaphor — it's the same math.

## Examples

See the [`examples/`](examples/) folder:

- **`natal-chart.ts`** — Compute a natal chart, find aspects, detect patterns
- **`harmonic-analysis.ts`** — Run a harmonic spectrum on a chart
- **`synodic-periods.ts`** — Planet period ratios and beat frequencies

```bash
npx tsx examples/natal-chart.ts
npx tsx examples/synodic-periods.ts
```

## Mathematical Foundations

### Kepler's Equation

Every planetary position requires solving Kepler's equation: `M = E - e sin(E)`, where M is the mean anomaly, E the eccentric anomaly, and e the eccentricity. astrokit uses Newton-Raphson iteration, converging in 3-5 steps for planetary eccentricities.

### Harmonic Divisions

The harmonic number H divides 360 into H equal arcs. The harmonic positions transform (multiply each position by H, mod 360) maps H-fold symmetric patterns to conjunctions, making them detectable by clustering.

### Synodic Periods

For two bodies with periods T1 and T2: `1/T_syn = |1/T1 - 1/T2|`. This is why Jupiter-Saturn conjunctions recur every ~20 years, creating the "Great Conjunction" cycle that has structured astrological time-keeping for millennia.

## Accuracy

Planetary positions use J2000 mean orbital elements, accurate to ~1 degree over several decades. This is sufficient for sign placement, aspect detection, and educational use. For sub-arcminute precision, use VSOP87 or JPL DE ephemerides.

## License

[MIT](LICENSE)
