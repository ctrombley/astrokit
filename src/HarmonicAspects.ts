/**
 * Harmonic Aspects — dividing the circle by integers.
 *
 * THE deepest parallel between music and astrology:
 *
 * In music (fretkit's overtones.ts):
 *   Harmonic n divides a vibrating string into n equal parts.
 *   Frequency = n × fundamental.
 *   The intervals produced are: octave (2), fifth (3), fourth (4),
 *   major third (5), minor third (6), etc.
 *
 * In astrology:
 *   Harmonic n divides the zodiac circle into n equal arcs.
 *   Aspect angle = 360° / n.
 *   The aspects produced are: opposition (2), trine (3), square (4),
 *   quintile (5), sextile (6), septile (7), etc.
 *
 * The consonance hierarchy is the same in both:
 *   Lower harmonics (2, 3) = most consonant/powerful
 *   Higher harmonics (7, 11) = subtler, more specialized
 *
 * This module generates harmonic aspect series, just as fretkit's
 * overtones.ts generates harmonic frequency series.
 */

import { Angle } from './Angle';

export interface HarmonicPoint {
  /** Harmonic number (1, 2, 3, ...). */
  harmonic: number;
  /** Aspect angle = 360° / harmonic. */
  angle: number;
  /** All angles in this harmonic family (360°/n × k for k=1..n-1). */
  familyAngles: number[];
  /** Conventional name (if one exists). */
  name: string | null;
  /** Is this a major (Ptolemaic) aspect? */
  major: boolean;
  /**
   * Consonance rating (0–1).
   * Lower harmonics = more consonant, following the same
   * inverse relationship as the overtone series.
   */
  consonance: number;
}

/** Named aspects by their harmonic number. */
const HARMONIC_NAMES: Record<number, string> = {
  1: 'Conjunction',
  2: 'Opposition',
  3: 'Trine',
  4: 'Square',
  5: 'Quintile',
  6: 'Sextile',
  7: 'Septile',
  8: 'Semi-square',
  9: 'Novile',
  10: 'Decile',
  12: 'Semi-sextile',
};

/** Which harmonics produce major (Ptolemaic) aspects. */
const MAJOR_HARMONICS = new Set([1, 2, 3, 4, 6]);

/**
 * Generate the harmonic aspect series up to a given harmonic number.
 *
 * Like fretkit's generateHarmonics(): produces a series of overtones
 * with decreasing amplitude/significance.
 */
export function generateHarmonicSeries(maxHarmonic = 12): HarmonicPoint[] {
  const series: HarmonicPoint[] = [];

  for (let n = 1; n <= maxHarmonic; n++) {
    const baseAngle = 360 / n;
    const familyAngles: number[] = [];

    // All multiples of the base angle that produce distinct aspects (< 180°)
    for (let k = 1; k < n; k++) {
      const angle = baseAngle * k;
      if (angle <= 180) {
        familyAngles.push(Math.round(angle * 1000) / 1000);
      }
    }

    series.push({
      harmonic: n,
      angle: baseAngle,
      familyAngles,
      name: HARMONIC_NAMES[n] ?? null,
      major: MAJOR_HARMONICS.has(n),
      // Consonance decreases with harmonic number (like overtone amplitude ~ 1/n)
      consonance: 1 / n,
    });
  }

  return series;
}

/**
 * Project a set of positions onto a harmonic dial.
 *
 * In harmonic n, multiply all longitudes by n and reduce mod 360°.
 * Conjunctions in the harmonic chart = nth-harmonic aspects in the natal.
 *
 * This is directly analogous to fretkit's Coltrane module:
 * dividing the circle into symmetric groups and finding which
 * notes/planets fall on the same axis.
 *
 * Example: Harmonic 4 (square)
 *   Natal positions: Sun 10°, Mars 100°, Saturn 190°, Moon 280°
 *   Harmonic 4: Sun 40°, Mars 400°→40°, Saturn 760°→40°, Moon 1120°→40°
 *   All conjunct in H4 → they form a grand cross in the natal chart!
 */
export function harmonicPositions(positions: Angle[], harmonic: number): Angle[] {
  return positions.map(p => new Angle(p.degrees * harmonic));
}

/**
 * Find clusters in a harmonic chart (groups within orb of conjunction).
 *
 * Returns arrays of indices that form harmonic groups.
 * Like fretkit's voicing search finding notes that form chords.
 */
export function findHarmonicClusters(
  positions: Angle[],
  harmonic: number,
  orb = 10
): number[][] {
  const hPositions = harmonicPositions(positions, harmonic);
  const clusters: number[][] = [];
  const used = new Set<number>();

  for (let i = 0; i < hPositions.length; i++) {
    if (used.has(i)) continue;
    const cluster = [i];
    used.add(i);

    for (let j = i + 1; j < hPositions.length; j++) {
      if (used.has(j)) continue;
      if (hPositions[i]!.shortestArc(hPositions[j]!) <= orb) {
        cluster.push(j);
        used.add(j);
      }
    }

    if (cluster.length > 1) {
      clusters.push(cluster);
    }
  }

  return clusters;
}

/**
 * Harmonic strength of a position set — how strongly an aspect pattern appears.
 *
 * For each harmonic, compute how closely the positions cluster.
 * Returns harmonics ranked by strength (tightest clustering first).
 *
 * Like fretkit scoring chord voicings — which harmonic "sounds" most clearly?
 */
export function harmonicSpectrum(
  positions: Angle[],
  maxHarmonic = 12
): { harmonic: number; strength: number; clusterCount: number }[] {
  const results: { harmonic: number; strength: number; clusterCount: number }[] = [];

  for (let n = 1; n <= maxHarmonic; n++) {
    const hPos = harmonicPositions(positions, n);

    // Strength = average tightness of clusters (inverse of average spread)
    let totalCloseness = 0;
    let pairs = 0;
    for (let i = 0; i < hPos.length; i++) {
      for (let j = i + 1; j < hPos.length; j++) {
        const arc = hPos[i]!.shortestArc(hPos[j]!);
        // Closeness: 1.0 at conjunction, 0.0 at 180°
        totalCloseness += 1 - arc / 180;
        pairs++;
      }
    }

    const avgCloseness = pairs > 0 ? totalCloseness / pairs : 0;
    const clusters = findHarmonicClusters(positions, n);

    results.push({
      harmonic: n,
      strength: avgCloseness,
      clusterCount: clusters.length,
    });
  }

  return results.sort((a, b) => b.strength - a.strength);
}

/**
 * Generate a "harmonic spiral" visualization of aspects.
 *
 * Directly inspired by fretkit's overtone spiral (Archimedean spiral projection):
 * - Each harmonic n is at radius = baseR + growth × n
 * - Angle = aspect angle (the angular relationship itself)
 * - Nodes at each aspect point
 *
 * This creates a visual map where:
 * - Inner rings = powerful (low harmonic) aspects
 * - Outer rings = subtle (high harmonic) aspects
 * - Radial alignment = aspects that share the same angle
 */
export function harmonicSpiral(
  maxHarmonic = 12,
  baseRadius = 50,
  growthRate = 30
): { harmonic: number; angle: number; x: number; y: number; name: string | null }[] {
  const points: { harmonic: number; angle: number; x: number; y: number; name: string | null }[] = [];

  for (let n = 1; n <= maxHarmonic; n++) {
    const r = baseRadius + growthRate * n;
    const baseAngle = 360 / n;

    for (let k = 0; k < n; k++) {
      const angle = baseAngle * k;
      const rad = (angle - 90) * Math.PI / 180; // -90 to start from top
      points.push({
        harmonic: n,
        angle,
        x: r * Math.cos(rad),
        y: r * Math.sin(rad),
        name: k === 0 ? (HARMONIC_NAMES[n] ?? null) : null,
      });
    }
  }

  return points;
}
