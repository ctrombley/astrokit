/**
 * Angle — the fundamental primitive of astrokit.
 *
 * Analogous to fretkit's Note.semitones: all celestial positions and
 * relationships reduce to angles on the ecliptic circle (0–360°).
 *
 * Like semitones in music (mod 12), ecliptic degrees are mod 360.
 * The zodiac's 12 signs of 30° each mirror the 12 semitones perfectly.
 */
export class Angle {
  /** Degrees, always normalized to [0, 360). */
  readonly degrees: number;

  constructor(degrees: number) {
    this.degrees = Angle.normalize(degrees);
  }

  /** Normalize any degree value to [0, 360). */
  static normalize(deg: number): number {
    return ((deg % 360) + 360) % 360;
  }

  /** Create from radians. */
  static fromRadians(rad: number): Angle {
    return new Angle((rad * 180) / Math.PI);
  }

  /** Create from degrees, minutes, seconds. */
  static fromDMS(degrees: number, minutes: number, seconds: number): Angle {
    const sign = degrees < 0 ? -1 : 1;
    return new Angle(
      sign * (Math.abs(degrees) + minutes / 60 + seconds / 3600)
    );
  }

  /** Convert to radians. */
  get radians(): number {
    return (this.degrees * Math.PI) / 180;
  }

  /** Convert to degrees, minutes, seconds. */
  get dms(): { degrees: number; minutes: number; seconds: number } {
    const d = Math.floor(this.degrees);
    const mFloat = (this.degrees - d) * 60;
    const m = Math.floor(mFloat);
    const s = (mFloat - m) * 60;
    return { degrees: d, minutes: m, seconds: Math.round(s * 100) / 100 };
  }

  /** Which zodiac sign index (0–11) this degree falls in. */
  get signIndex(): number {
    return Math.floor(this.degrees / 30);
  }

  /** Degree within the current sign (0–30). */
  get degreeInSign(): number {
    return this.degrees % 30;
  }

  /** Add another angle. */
  add(other: number | Angle): Angle {
    const deg = other instanceof Angle ? other.degrees : other;
    return new Angle(this.degrees + deg);
  }

  /** Subtract another angle. */
  subtract(other: number | Angle): Angle {
    const deg = other instanceof Angle ? other.degrees : other;
    return new Angle(this.degrees - deg);
  }

  /**
   * Shortest arc to another angle (0–180°).
   * Analogous to fretkit's interval class (0–6 semitones).
   */
  shortestArc(other: Angle): number {
    const diff = Math.abs(this.degrees - other.degrees);
    return diff > 180 ? 360 - diff : diff;
  }

  /**
   * Signed angular separation: positive if other is ahead (counter-clockwise),
   * negative if behind. Range: (-180, 180].
   */
  separationTo(other: Angle): number {
    let diff = other.degrees - this.degrees;
    if (diff > 180) diff -= 360;
    if (diff <= -180) diff += 360;
    return diff;
  }

  /** Midpoint between two angles on the circle. */
  midpoint(other: Angle): Angle {
    const sep = this.separationTo(other);
    return new Angle(this.degrees + sep / 2);
  }

  /** Format as "DD°MM'SS"". */
  toString(): string {
    const { degrees, minutes, seconds } = this.dms;
    return `${degrees}°${String(minutes).padStart(2, '0')}'${String(Math.round(seconds)).padStart(2, '0')}"`;
  }

  /** Format with zodiac sign: "15° Aries 23'". */
  toZodiacString(signNames: string[]): string {
    const { minutes } = this.dms;
    const signDeg = Math.floor(this.degreeInSign);
    const sign = signNames[this.signIndex] ?? `Sign${this.signIndex}`;
    return `${signDeg}° ${sign} ${String(minutes).padStart(2, '0')}'`;
  }

  equals(other: Angle, tolerance = 0.001): boolean {
    return this.shortestArc(other) < tolerance;
  }
}
