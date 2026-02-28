/**
 * EclipticPosition — a celestial body placed at a specific ecliptic degree.
 *
 * Analogous to fretkit's StringNote: StringNote binds a Note to a
 * (string, fret) position, giving it physical meaning on the instrument.
 * EclipticPosition binds a CelestialBody to an ecliptic degree, giving
 * it meaning in a chart.
 *
 * Just as a StringNote is "this pitch, on this string, at this fret,"
 * an EclipticPosition is "this planet, at this degree, in this sign."
 */

import { Angle } from './Angle';
import { ZodiacSign } from './ZodiacSign';
import { CelestialBody } from './CelestialBody';
import { Aspect } from './Aspect';
import { evaluateDignity, DignityReport } from './Dignity';
import { decanAtDegree, DecanData } from './decans';

export class EclipticPosition {
  readonly body: CelestialBody;
  readonly longitude: Angle;
  /** Is the body retrograde at this moment? */
  readonly retrograde: boolean;
  /** Daily motion in degrees (negative = retrograde). */
  readonly dailyMotion: number;

  constructor(
    body: CelestialBody | string,
    longitude: Angle | number,
    retrograde = false,
    dailyMotion = 0
  ) {
    this.body = body instanceof CelestialBody ? body : new CelestialBody(body);
    this.longitude = longitude instanceof Angle ? longitude : new Angle(longitude);
    this.retrograde = retrograde;
    this.dailyMotion = dailyMotion;
  }

  /** The zodiac sign this body is in. */
  get sign(): ZodiacSign {
    return ZodiacSign.fromDegree(this.longitude.degrees);
  }

  /** Degree within the sign (0–30). */
  get degreeInSign(): number {
    return this.longitude.degreeInSign;
  }

  /** The decan this body occupies. */
  get decan(): DecanData {
    return decanAtDegree(this.longitude.degrees);
  }

  /** Essential dignity evaluation. */
  dignity(isDayChart = true): DignityReport {
    return evaluateDignity(this.body.key, this.longitude.degrees, isDayChart);
  }

  /**
   * Find the aspect to another position (if any).
   * Like asking "what interval is between these two notes?"
   */
  aspectTo(other: EclipticPosition, majorOnly = false) {
    return Aspect.between(this.longitude, other.longitude, majorOnly);
  }

  /**
   * Angular separation to another position.
   * Like semitone distance between two notes.
   */
  separationTo(other: EclipticPosition): number {
    return this.longitude.shortestArc(other.longitude);
  }

  /**
   * Is this body applying to an aspect with the other?
   * Applying = the faster body is moving toward exact aspect.
   *
   * Like how in music, an approaching resolution creates tension.
   */
  isApplyingTo(other: EclipticPosition): boolean {
    // The faster-moving body applies to the slower
    if (Math.abs(this.dailyMotion) <= Math.abs(other.dailyMotion)) return false;

    // Check if the separation is decreasing
    const sep = this.longitude.shortestArc(other.longitude);
    // Simulate one day forward
    const futureSelf = new Angle(this.longitude.degrees + this.dailyMotion);
    const futureOther = new Angle(other.longitude.degrees + other.dailyMotion);
    const futureSep = futureSelf.shortestArc(futureOther);

    return futureSep < sep;
  }

  /** Format: "☉ Sun 15°23' Aries" */
  toString(): string {
    const signDeg = Math.floor(this.degreeInSign);
    const min = Math.floor((this.degreeInSign - signDeg) * 60);
    const rx = this.retrograde ? ' ℞' : '';
    return `${this.body.symbol} ${this.body.name} ${signDeg}°${String(min).padStart(2, '0')}' ${this.sign.name}${rx}`;
  }

  /** Short format: "☉ 15°♈23'" */
  toShortString(): string {
    const signDeg = Math.floor(this.degreeInSign);
    const min = Math.floor((this.degreeInSign - signDeg) * 60);
    const rx = this.retrograde ? '℞' : '';
    return `${this.body.symbol}${rx} ${signDeg}°${this.sign.symbol}${String(min).padStart(2, '0')}'`;
  }
}
