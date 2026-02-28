/**
 * Chart — a complete astrological chart (natal, transit, synastry, etc.).
 *
 * THE composition parallel to fretkit's Chord class:
 *
 *   Chord = a collection of Notes forming a harmonic unit
 *   Chart = a collection of EclipticPositions forming an astrological unit
 *
 * Just as fretkit's Chord class provides:
 *   - notes: the pitch content
 *   - invert(): rearrange notes
 *   - quality detection from interval content
 *
 * Chart provides:
 *   - positions: the planet placements
 *   - aspects(): all angular relationships
 *   - element/modality balance from sign distribution
 *
 * A Chart is also like a Sequence (chord voicing on guitar):
 * specific bodies at specific positions, scored for various qualities.
 */

import { Angle } from './Angle';
import { Aspect } from './Aspect';
import { EclipticPosition } from './EclipticPosition';
import { Element, Modality, ELEMENTS, MODALITIES } from './elements';
import { HouseSystem, calculateHouses, calculateAscendant, calculateMC, houseForDegree } from './houses';
import { calculateAllLots, LotDefinition } from './lots';
import { geocentricLongitude, dailyMotion, isRetrograde } from './astronomy';
import { PLANET_ORDER } from './planets';
import { dateToJD } from './julian';

export interface AspectInfo {
  body1: EclipticPosition;
  body2: EclipticPosition;
  aspect: Aspect;
  orb: number;
  applying: boolean;
}

export interface ChartBalance {
  elements: Record<Element, number>;
  modalities: Record<Modality, number>;
  /** Dominant element (most planets). */
  dominantElement: Element;
  /** Dominant modality. */
  dominantModality: Modality;
}

export class Chart {
  readonly positions: EclipticPosition[];
  readonly houseCusps: Angle[] | null;
  readonly ascendant: Angle | null;
  readonly mc: Angle | null;
  readonly isDayChart: boolean;

  constructor(
    positions: EclipticPosition[],
    options: {
      houseCusps?: Angle[];
      ascendant?: Angle;
      mc?: Angle;
      isDayChart?: boolean;
    } = {}
  ) {
    this.positions = positions;
    this.houseCusps = options.houseCusps ?? null;
    this.ascendant = options.ascendant ?? null;
    this.mc = options.mc ?? null;
    this.isDayChart = options.isDayChart ?? true;
  }

  /**
   * Compute a chart for a given date/time and location.
   *
   * Like fretkit's getStrings(frets, tuning) which generates
   * all notes on a fretboard from parameters.
   */
  static compute(
    date: Date,
    latitude: number,
    longitude: number,
    planetKeys: string[] = PLANET_ORDER,
    houseSystem: HouseSystem = 'whole-sign'
  ): Chart {
    const jd = dateToJD(date);

    // Calculate planetary positions
    const positions: EclipticPosition[] = planetKeys.map(key => {
      const lon = geocentricLongitude(key, jd);
      const dm = dailyMotion(key, jd);
      const rx = isRetrograde(key, jd);
      return new EclipticPosition(key, lon, rx, dm);
    });

    // Calculate angles
    let asc: Angle | undefined;
    let mc: Angle | undefined;
    let cusps: Angle[] | undefined;

    try {
      asc = calculateAscendant(jd, latitude, longitude);
      mc = calculateMC(jd, longitude);
      cusps = calculateHouses(houseSystem, asc, mc, latitude);
    } catch {
      // House calculation may fail for extreme latitudes
    }

    // Determine day/night: Sun above horizon = day chart
    const sunPos = positions.find(p => p.body.key === 'sun');
    const isDayChart = sunPos
      ? (cusps ? houseForDegree(sunPos.longitude, cusps) <= 6 : true)
      : true;

    return new Chart(positions, {
      houseCusps: cusps,
      ascendant: asc,
      mc,
      isDayChart,
    });
  }

  /** Find a specific body's position. */
  getBody(key: string): EclipticPosition | undefined {
    return this.positions.find(p => p.body.key === key);
  }

  /**
   * All aspects between bodies in the chart.
   *
   * Like fretkit analyzing all intervals within a chord to determine
   * its quality (major, minor, diminished, etc.).
   */
  aspects(majorOnly = false): AspectInfo[] {
    const result: AspectInfo[] = [];

    for (let i = 0; i < this.positions.length; i++) {
      for (let j = i + 1; j < this.positions.length; j++) {
        const p1 = this.positions[i]!;
        const p2 = this.positions[j]!;
        const asp = Aspect.between(p1.longitude, p2.longitude, majorOnly);
        if (asp) {
          result.push({
            body1: p1,
            body2: p2,
            aspect: asp.aspect,
            orb: asp.orb,
            applying: p1.isApplyingTo(p2),
          });
        }
      }
    }

    // Sort by tightness of orb (like sorting voicings by ergonomic score)
    return result.sort((a, b) => a.orb - b.orb);
  }

  /**
   * Element and modality balance.
   *
   * Like fretkit's analysis of which pitch classes are present in a voicing.
   * The element balance reveals the chart's "timbre," and the modality
   * balance reveals its "rhythm."
   */
  balance(): ChartBalance {
    const elements: Record<Element, number> = { fire: 0, earth: 0, air: 0, water: 0 };
    const modalities: Record<Modality, number> = { cardinal: 0, fixed: 0, mutable: 0 };

    for (const pos of this.positions) {
      elements[pos.sign.element]++;
      modalities[pos.sign.modality]++;
    }

    const dominantElement = ELEMENTS.reduce((a, b) => elements[a] >= elements[b] ? a : b);
    const dominantModality = MODALITIES.reduce((a, b) => modalities[a] >= modalities[b] ? a : b);

    return { elements, modalities, dominantElement, dominantModality };
  }

  /**
   * Chart shape / aspect pattern detection.
   *
   * Like fretkit detecting chord quality from interval content,
   * this detects geometric patterns from aspect content.
   */
  patterns(): string[] {
    const found: string[] = [];
    const aspectList = this.aspects(true);

    // Grand Trine: 3 bodies all trine each other
    for (let i = 0; i < this.positions.length; i++) {
      for (let j = i + 1; j < this.positions.length; j++) {
        for (let k = j + 1; k < this.positions.length; k++) {
          const p0 = this.positions[i]!;
          const p1 = this.positions[j]!;
          const p2 = this.positions[k]!;
          const arcs = [
            p0.longitude.shortestArc(p1.longitude),
            p1.longitude.shortestArc(p2.longitude),
            p0.longitude.shortestArc(p2.longitude),
          ];
          if (arcs.every(a => Math.abs(a - 120) < 10)) {
            found.push(`Grand Trine: ${[p0, p1, p2].map(pp => pp.body.symbol).join('-')}`);
          }
        }
      }
    }

    // T-Square: two bodies in opposition, both square a third
    for (const asp of aspectList) {
      if (asp.aspect.name === 'Opposition') {
        for (const other of this.positions) {
          if (other === asp.body1 || other === asp.body2) continue;
          const sq1 = Math.abs(other.longitude.shortestArc(asp.body1.longitude) - 90);
          const sq2 = Math.abs(other.longitude.shortestArc(asp.body2.longitude) - 90);
          if (sq1 < 8 && sq2 < 8) {
            found.push(`T-Square: ${asp.body1.body.symbol}-${asp.body2.body.symbol} opp, ${other.body.symbol} apex`);
          }
        }
      }
    }

    // Grand Cross: 4 bodies in two oppositions, all square each other
    for (let i = 0; i < this.positions.length; i++) {
      for (let j = i + 1; j < this.positions.length; j++) {
        for (let k = j + 1; k < this.positions.length; k++) {
          for (let l = k + 1; l < this.positions.length; l++) {
            const p = [this.positions[i]!, this.positions[j]!, this.positions[k]!, this.positions[l]!] as const;
            const arcs: number[] = [];
            for (const pa of p) {
              for (const pb of p) {
                if (pa !== pb && p.indexOf(pa) < p.indexOf(pb)) {
                  arcs.push(pa.longitude.shortestArc(pb.longitude));
                }
              }
            }
            // Grand Cross has 2 oppositions (≈180°) and 4 squares (≈90°)
            const oppositions = arcs.filter(a => Math.abs(a - 180) < 10).length;
            const squares = arcs.filter(a => Math.abs(a - 90) < 10).length;
            if (oppositions >= 2 && squares >= 4) {
              found.push(`Grand Cross: ${p.map(pp => pp.body.symbol).join('-')}`);
            }
          }
        }
      }
    }

    return found;
  }

  /**
   * Arabic Parts for this chart.
   */
  lots(): { lot: LotDefinition; position: Angle }[] {
    if (!this.ascendant) return [];
    const bodyMap: Record<string, Angle> = {};
    for (const pos of this.positions) {
      bodyMap[pos.body.key] = pos.longitude;
    }
    return calculateAllLots(this.ascendant, bodyMap, this.isDayChart);
  }

  /**
   * Which house does a body occupy? (1–12)
   */
  houseOf(bodyKey: string): number | null {
    if (!this.houseCusps) return null;
    const pos = this.getBody(bodyKey);
    if (!pos) return null;
    return houseForDegree(pos.longitude, this.houseCusps);
  }

  /**
   * Summary string — like fretkit's chord name detection.
   */
  summary(): string {
    const lines: string[] = [];

    // Positions
    for (const pos of this.positions) {
      const house = this.houseCusps ? ` (H${houseForDegree(pos.longitude, this.houseCusps)})` : '';
      lines.push(`  ${pos.toString()}${house}`);
    }

    // Balance
    const bal = this.balance();
    lines.push(`\n  Elements: ${ELEMENTS.map(e => `${e}=${bal.elements[e]}`).join(' ')}`);
    lines.push(`  Modalities: ${MODALITIES.map(m => `${m}=${bal.modalities[m]}`).join(' ')}`);

    // Aspects
    const asps = this.aspects(true);
    if (asps.length > 0) {
      lines.push('\n  Aspects:');
      for (const a of asps.slice(0, 10)) {
        const app = a.applying ? 'applying' : 'separating';
        lines.push(`    ${a.body1.body.symbol}${a.aspect.symbol}${a.body2.body.symbol} (${a.orb.toFixed(1)}° ${app})`);
      }
    }

    // Patterns
    const pats = this.patterns();
    if (pats.length > 0) {
      lines.push('\n  Patterns:');
      for (const p of pats) {
        lines.push(`    ${p}`);
      }
    }

    return lines.join('\n');
  }
}
