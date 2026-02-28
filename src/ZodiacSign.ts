/**
 * ZodiacSign — a rich wrapper around sign data.
 *
 * Analogous to fretkit's Mode class: a Mode wraps interval data with
 * methods for transposition and note generation. ZodiacSign wraps sign
 * data with methods for relationship queries.
 *
 * Like Mode('dorian') resolving to a specific interval pattern,
 * ZodiacSign('Aries') resolves to element, modality, rulers, etc.
 */

import { Angle } from './Angle';
import { SignData, SIGNS, signByName, signAtDegree, oppositeSign } from './signs';
import { Element, Modality, Polarity, elementalAffinity } from './elements';

export class ZodiacSign {
  readonly data: SignData;

  constructor(input: string | number | SignData) {
    if (typeof input === 'number') {
      const sign = SIGNS[((input % 12) + 12) % 12];
      if (!sign) throw new Error(`Invalid sign index: ${input}`);
      this.data = sign;
    } else if (typeof input === 'string') {
      const sign = signByName(input);
      if (!sign) throw new Error(`Unknown sign: ${input}`);
      this.data = sign;
    } else {
      this.data = input;
    }
  }

  get index(): number { return this.data.index; }
  get name(): string { return this.data.name; }
  get symbol(): string { return this.data.symbol; }
  get element(): Element { return this.data.element; }
  get modality(): Modality { return this.data.modality; }
  get polarity(): Polarity { return this.data.polarity; }
  get ruler(): string { return this.data.ruler; }
  get modernRuler(): string { return this.data.modernRuler; }

  /** Start degree on ecliptic. */
  get startAngle(): Angle { return new Angle(this.data.startDegree); }

  /** Middle degree of this sign. */
  get midpoint(): Angle { return new Angle(this.data.startDegree + 15); }

  /** The sign directly opposite (180°). Like the tritone in music. */
  get opposite(): ZodiacSign {
    return new ZodiacSign(oppositeSign(this.index));
  }

  /** Signs of the same element (trine relationship). Like notes in the same triad. */
  get triplicity(): ZodiacSign[] {
    return SIGNS
      .filter(s => s.element === this.element)
      .map(s => new ZodiacSign(s));
  }

  /** Signs of the same modality (square/opposition pattern). Like the same scale degree in parallel keys. */
  get quadruplicity(): ZodiacSign[] {
    return SIGNS
      .filter(s => s.modality === this.modality)
      .map(s => new ZodiacSign(s));
  }

  /**
   * Angular distance to another sign (in whole signs, 0–6).
   * Analogous to fretkit's interval class.
   */
  signDistance(other: ZodiacSign): number {
    const diff = Math.abs(this.index - other.index);
    return diff > 6 ? 12 - diff : diff;
  }

  /**
   * Elemental affinity with another sign (0–1).
   * Like consonance rating between two intervals.
   */
  affinity(other: ZodiacSign): number {
    return elementalAffinity(this.element, other.element);
  }

  /** Create from an ecliptic degree. */
  static fromDegree(degree: number): ZodiacSign {
    return new ZodiacSign(signAtDegree(degree));
  }

  toString(): string {
    return `${this.symbol} ${this.name}`;
  }
}
