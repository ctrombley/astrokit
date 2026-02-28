/**
 * CelestialBody — a planet or point with its orbital characteristics.
 *
 * Analogous to fretkit's StringNote: just as StringNote binds a Note
 * to a physical guitar string (giving it a fret position), CelestialBody
 * binds orbital elements to a named entity (giving it a sky position).
 *
 * The "frequency" of a planet is its orbital period — the time it takes
 * to complete one full cycle. Just as musical pitch is fundamentally
 * about frequency ratios, astrological aspects are fundamentally about
 * orbital period ratios (the synodic cycle).
 */

import { PlanetData, PLANETS, synodicPeriod } from './planets';
import { SIGNS, SignData } from './signs';

export class CelestialBody {
  readonly data: PlanetData;

  constructor(input: string | PlanetData) {
    if (typeof input === 'string') {
      const planet = PLANETS[input.toLowerCase()];
      if (!planet) throw new Error(`Unknown body: ${input}`);
      this.data = planet;
    } else {
      this.data = input;
    }
  }

  get key(): string { return this.data.key; }
  get name(): string { return this.data.name; }
  get symbol(): string { return this.data.symbol; }
  get category(): string { return this.data.category; }
  get meanDailyMotion(): number { return this.data.meanDailyMotion; }

  /** Orbital period in Earth years (null for calculated points). */
  get orbitalPeriodYears(): number | null {
    return this.data.elements?.period ?? null;
  }

  /** Orbital period in days. */
  get orbitalPeriodDays(): number | null {
    const years = this.orbitalPeriodYears;
    return years ? years * 365.25 : null;
  }

  /**
   * Orbital "frequency" in cycles per year.
   * Like Hz for sound — how many full orbits per unit time.
   */
  get orbitalFrequency(): number | null {
    const period = this.orbitalPeriodYears;
    return period ? 1 / period : null;
  }

  /** Signs this planet rules. */
  get rulership(): SignData[] {
    return this.data.rulership.map(i => SIGNS[i]!);
  }

  /** Sign where this planet is exalted. */
  get exaltation(): SignData | null {
    return this.data.exaltation !== null ? SIGNS[this.data.exaltation]! : null;
  }

  /** Signs where this planet is in detriment. */
  get detriment(): SignData[] {
    return this.data.detriment.map(i => SIGNS[i]!);
  }

  /** Sign where this planet is in fall. */
  get fall(): SignData | null {
    return this.data.fall !== null ? SIGNS[this.data.fall]! : null;
  }

  /**
   * Synodic period with another body (days).
   *
   * The synodic period is the "beat frequency" of two orbits:
   *   1/P_syn = |1/P1 - 1/P2|
   *
   * This is identical to the acoustic beat formula:
   *   f_beat = |f1 - f2|
   *
   * When two planets have a near-integer ratio of periods (like
   * Jupiter:Saturn ≈ 5:2), their synodic pattern creates resonances
   * analogous to musical consonance from simple frequency ratios.
   */
  synodicPeriodWith(other: CelestialBody): number {
    return synodicPeriod(this.data, other.data);
  }

  /**
   * Period ratio with another body, reduced to simplest approximate form.
   * Like a musical interval expressed as a frequency ratio.
   *
   * Jupiter/Saturn ≈ 2.48 ≈ 5/2 (the "Great Conjunction" cycle)
   * Venus/Earth ≈ 0.615 ≈ 8/13 (creating the Venus pentagram)
   */
  periodRatio(other: CelestialBody): number | null {
    const p1 = this.orbitalPeriodYears;
    const p2 = other.orbitalPeriodYears;
    if (!p1 || !p2) return null;
    return p1 / p2;
  }

  /**
   * Is this a faster-moving body than the other?
   * Faster bodies "apply to" aspects with slower ones.
   */
  isFasterThan(other: CelestialBody): boolean {
    return Math.abs(this.meanDailyMotion) > Math.abs(other.meanDailyMotion);
  }

  toString(): string {
    return `${this.symbol} ${this.name}`;
  }
}
