/**
 * Zodiac Sign data — the 12 divisions of the ecliptic.
 *
 * Analogous to fretkit's modes.ts: just as the 7 church modes define
 * characteristic interval patterns within the octave, the 12 signs
 * define characteristic qualities within the zodiac wheel.
 *
 * The 30° per sign parallels 1 semitone per pitch class: both divide
 * their respective circles into equal, named segments.
 */

import { Element, Modality, Polarity, elementForSign, modalityForSign, polarityForSign } from './elements';

export interface SignData {
  /** Sign index 0–11 (Aries=0 through Pisces=11). */
  index: number;
  /** English name. */
  name: string;
  /** Unicode symbol. */
  symbol: string;
  /** Starting degree on the ecliptic. */
  startDegree: number;
  /** Element (fire/earth/air/water). */
  element: Element;
  /** Modality (cardinal/fixed/mutable). */
  modality: Modality;
  /** Polarity (positive/negative). */
  polarity: Polarity;
  /** Traditional ruler planet key. */
  ruler: string;
  /** Modern ruler planet key (differs for Scorpio, Aquarius, Pisces). */
  modernRuler: string;
  /** Planet key exalted in this sign. */
  exaltation: string | null;
  /** Exaltation degree (traditional). */
  exaltationDegree: number | null;
}

/**
 * The 12 zodiac signs in order.
 *
 * Ruler/exaltation data follows Ptolemaic tradition with modern additions.
 * This is the "scale definition" of astrology.
 */
export const SIGNS: SignData[] = [
  {
    index: 0, name: 'Aries', symbol: '♈', startDegree: 0,
    element: elementForSign(0), modality: modalityForSign(0), polarity: polarityForSign(0),
    ruler: 'mars', modernRuler: 'mars',
    exaltation: 'sun', exaltationDegree: 19,
  },
  {
    index: 1, name: 'Taurus', symbol: '♉', startDegree: 30,
    element: elementForSign(1), modality: modalityForSign(1), polarity: polarityForSign(1),
    ruler: 'venus', modernRuler: 'venus',
    exaltation: 'moon', exaltationDegree: 3,
  },
  {
    index: 2, name: 'Gemini', symbol: '♊', startDegree: 60,
    element: elementForSign(2), modality: modalityForSign(2), polarity: polarityForSign(2),
    ruler: 'mercury', modernRuler: 'mercury',
    exaltation: null, exaltationDegree: null,
  },
  {
    index: 3, name: 'Cancer', symbol: '♋', startDegree: 90,
    element: elementForSign(3), modality: modalityForSign(3), polarity: polarityForSign(3),
    ruler: 'moon', modernRuler: 'moon',
    exaltation: 'jupiter', exaltationDegree: 15,
  },
  {
    index: 4, name: 'Leo', symbol: '♌', startDegree: 120,
    element: elementForSign(4), modality: modalityForSign(4), polarity: polarityForSign(4),
    ruler: 'sun', modernRuler: 'sun',
    exaltation: null, exaltationDegree: null,
  },
  {
    index: 5, name: 'Virgo', symbol: '♍', startDegree: 150,
    element: elementForSign(5), modality: modalityForSign(5), polarity: polarityForSign(5),
    ruler: 'mercury', modernRuler: 'mercury',
    exaltation: 'mercury', exaltationDegree: 15,
  },
  {
    index: 6, name: 'Libra', symbol: '♎', startDegree: 180,
    element: elementForSign(6), modality: modalityForSign(6), polarity: polarityForSign(6),
    ruler: 'venus', modernRuler: 'venus',
    exaltation: 'saturn', exaltationDegree: 21,
  },
  {
    index: 7, name: 'Scorpio', symbol: '♏', startDegree: 210,
    element: elementForSign(7), modality: modalityForSign(7), polarity: polarityForSign(7),
    ruler: 'mars', modernRuler: 'pluto',
    exaltation: null, exaltationDegree: null,
  },
  {
    index: 8, name: 'Sagittarius', symbol: '♐', startDegree: 240,
    element: elementForSign(8), modality: modalityForSign(8), polarity: polarityForSign(8),
    ruler: 'jupiter', modernRuler: 'jupiter',
    exaltation: null, exaltationDegree: null,
  },
  {
    index: 9, name: 'Capricorn', symbol: '♑', startDegree: 270,
    element: elementForSign(9), modality: modalityForSign(9), polarity: polarityForSign(9),
    ruler: 'saturn', modernRuler: 'saturn',
    exaltation: 'mars', exaltationDegree: 28,
  },
  {
    index: 10, name: 'Aquarius', symbol: '♒', startDegree: 300,
    element: elementForSign(10), modality: modalityForSign(10), polarity: polarityForSign(10),
    ruler: 'saturn', modernRuler: 'uranus',
    exaltation: null, exaltationDegree: null,
  },
  {
    index: 11, name: 'Pisces', symbol: '♓', startDegree: 330,
    element: elementForSign(11), modality: modalityForSign(11), polarity: polarityForSign(11),
    ruler: 'jupiter', modernRuler: 'neptune',
    exaltation: 'venus', exaltationDegree: 27,
  },
];

/** Lookup sign by name (case-insensitive). */
export function signByName(name: string): SignData | undefined {
  return SIGNS.find(s => s.name.toLowerCase() === name.toLowerCase());
}

/** Lookup sign by ecliptic degree. */
export function signAtDegree(degree: number): SignData {
  const norm = ((degree % 360) + 360) % 360;
  return SIGNS[Math.floor(norm / 30)]!;
}

/** Sign names in order, for display. */
export const SIGN_NAMES = SIGNS.map(s => s.name);

/** Sign symbols in order. */
export const SIGN_SYMBOLS = SIGNS.map(s => s.symbol);

/** Opposite sign index (6 signs away — the opposition). */
export function oppositeSign(signIndex: number): number {
  return (signIndex + 6) % 12;
}
