/**
 * Aspect — an angular relationship between two points.
 *
 * THE direct parallel to fretkit's Interval class:
 *
 *   Interval:  new Interval('P5') → 7 semitones
 *   Aspect:    new Aspect('Trine') → 120°
 *
 *   Note.add(Interval) → new Note
 *   Angle.add(Aspect.angle) → new Angle
 *
 *   findInterval(note1, note2) → Interval
 *   Aspect.between(angle1, angle2) → Aspect
 *
 * Both encode the idea that certain distances on a cyclic number line
 * have special musical/astrological significance.
 */

import { Angle } from './Angle';
import { AspectData, AspectNature, findAspect, ALL_ASPECTS, aspectByName } from './aspects';

export class Aspect {
  readonly data: AspectData;

  constructor(input: string | AspectData) {
    if (typeof input === 'string') {
      const asp = aspectByName(input);
      if (!asp) throw new Error(`Unknown aspect: ${input}`);
      this.data = asp;
    } else {
      this.data = input;
    }
  }

  get name(): string { return this.data.name; }
  get symbol(): string { return this.data.symbol; }
  get angle(): number { return this.data.angle; }
  get harmonic(): number { return this.data.harmonic; }
  get nature(): AspectNature { return this.data.nature; }
  get isMajor(): boolean { return this.data.major; }
  get defaultOrb(): number { return this.data.defaultOrb; }

  /** Is this aspect harmonious? */
  get isHarmonious(): boolean {
    return this.nature === 'harmonious';
  }

  /** Is this aspect challenging? */
  get isChallenging(): boolean {
    return this.nature === 'challenging';
  }

  /**
   * Check if two angles form this aspect (within orb).
   * Like checking if two notes form a specific interval.
   */
  isFormed(angle1: Angle, angle2: Angle, orb?: number): boolean {
    const sep = angle1.shortestArc(angle2);
    return Math.abs(sep - this.angle) <= (orb ?? this.defaultOrb);
  }

  /**
   * Given a starting angle, return the two angles that form this aspect.
   * Like "given C, what notes form a perfect fifth?" → G and F.
   */
  fromPoint(angle: Angle): [Angle, Angle] {
    return [
      angle.add(this.angle),
      angle.subtract(this.angle),
    ];
  }

  /**
   * Find the aspect (if any) between two ecliptic positions.
   * Returns null if no recognized aspect is within orb.
   *
   * Like fretkit's "what interval is between these two notes?"
   */
  static between(
    angle1: Angle,
    angle2: Angle,
    majorOnly = false
  ): { aspect: Aspect; orb: number; applying: boolean } | null {
    const separation = angle1.separationTo(angle2);
    const result = findAspect(separation, majorOnly);
    if (!result) return null;

    return {
      aspect: new Aspect(result.aspect),
      orb: result.orb,
      // Applying = the faster body is approaching exact aspect
      // (simplified: positive separation decreasing)
      applying: Math.abs(separation) > result.aspect.angle,
    };
  }

  /**
   * Get all recognized aspects for a given separation.
   * Sometimes an angle can be within orb of multiple aspects.
   */
  static allAt(separation: number): Aspect[] {
    const normalSep = Math.abs(separation) > 180 ? 360 - Math.abs(separation) : Math.abs(separation);
    return ALL_ASPECTS
      .filter(a => Math.abs(normalSep - a.angle) <= a.defaultOrb)
      .map(a => new Aspect(a));
  }

  toString(): string {
    return `${this.symbol} ${this.name} (${this.angle}°)`;
  }
}
