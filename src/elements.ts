/**
 * Elements and Modalities — the two classification axes of the zodiac.
 *
 * Like musical intervals having quality (major/minor/perfect) and size,
 * zodiac signs have an element (their "timbre") and modality (their "rhythm").
 *
 * The 4 elements × 3 modalities = 12 signs, just as
 * 7 natural notes × sharps/flats span the 12 semitones.
 */

export type Element = 'fire' | 'earth' | 'air' | 'water';
export type Modality = 'cardinal' | 'fixed' | 'mutable';
export type Polarity = 'positive' | 'negative';

/** Elements in zodiac order (repeating cycle). */
export const ELEMENTS: Element[] = ['fire', 'earth', 'air', 'water'];

/** Modalities in zodiac order (repeating cycle). */
export const MODALITIES: Modality[] = ['cardinal', 'fixed', 'mutable'];

/** Element for sign index 0–11. Pattern: fire, earth, air, water, repeating. */
export function elementForSign(signIndex: number): Element {
  return ELEMENTS[signIndex % 4]!;
}

/** Modality for sign index 0–11. Pattern: cardinal, fixed, mutable, repeating. */
export function modalityForSign(signIndex: number): Modality {
  return MODALITIES[signIndex % 3]!;
}

/** Polarity for sign index. Fire/Air = positive (yang), Earth/Water = negative (yin). */
export function polarityForSign(signIndex: number): Polarity {
  const el = elementForSign(signIndex);
  return el === 'fire' || el === 'air' ? 'positive' : 'negative';
}

/** Signs sharing the same element (trine relationship — 120° apart). */
export function triplicity(element: Element): number[] {
  const base = ELEMENTS.indexOf(element);
  return [base, base + 4, base + 8];
}

/** Signs sharing the same modality (square/opposition pattern — 90° apart). */
export function quadruplicity(modality: Modality): number[] {
  const base = MODALITIES.indexOf(modality);
  return [base, base + 3, base + 6, base + 9];
}

/**
 * Elemental compatibility score (0–1).
 * Same element: 1.0, complementary (fire↔air, earth↔water): 0.75,
 * neutral: 0.5, challenging: 0.25
 */
export function elementalAffinity(a: Element, b: Element): number {
  if (a === b) return 1.0;
  const complements: Record<Element, Element> = {
    fire: 'air',
    air: 'fire',
    earth: 'water',
    water: 'earth',
  };
  if (complements[a] === b) return 0.75;
  // Remaining pairs are challenging (fire↔water, earth↔air)
  const challenging: Record<Element, Element> = {
    fire: 'water',
    water: 'fire',
    earth: 'air',
    air: 'earth',
  };
  if (challenging[a] === b) return 0.25;
  return 0.5;
}
