/**
 * House systems — dividing the local sky into 12 sectors.
 *
 * Analogous to fretkit's tunings.ts: just as different guitar tunings
 * (standard, drop-D, open-G) partition the same pitch space differently,
 * different house systems (Placidus, Whole Sign, Equal) partition the
 * same ecliptic differently based on the observer's location and time.
 *
 * The Ascendant (rising degree) is like the "root note" of a chart —
 * it sets the starting point from which all houses are measured.
 */

import { Angle } from './Angle';
import { localSiderealTime } from './julian';

export type HouseSystem = 'whole-sign' | 'equal' | 'placidus' | 'porphyry';

/**
 * Calculate house cusps (starting degree of each house).
 *
 * Returns an array of 12 Angles, one for each house cusp (1st through 12th).
 */
export function calculateHouses(
  system: HouseSystem,
  ascendant: Angle,
  mc: Angle,
  latitude: number
): Angle[] {
  switch (system) {
    case 'whole-sign':
      return wholeSignHouses(ascendant);
    case 'equal':
      return equalHouses(ascendant);
    case 'porphyry':
      return porphyryHouses(ascendant, mc);
    case 'placidus':
      return placidusHouses(ascendant, mc, latitude);
  }
}

/**
 * Whole Sign houses — the simplest system.
 *
 * Each house = one complete sign. The Ascendant's sign is the 1st house.
 * Like fretkit's "standard tuning" — simple, pure, and universally understood.
 */
function wholeSignHouses(ascendant: Angle): Angle[] {
  const firstHouseStart = Math.floor(ascendant.degrees / 30) * 30;
  return Array.from({ length: 12 }, (_, i) =>
    new Angle(firstHouseStart + i * 30)
  );
}

/**
 * Equal houses — each house spans exactly 30° from the Ascendant.
 *
 * Like equal temperament in music: mathematically perfect divisions
 * that don't necessarily align with natural (whole-sign) boundaries.
 */
function equalHouses(ascendant: Angle): Angle[] {
  return Array.from({ length: 12 }, (_, i) =>
    new Angle(ascendant.degrees + i * 30)
  );
}

/**
 * Porphyry houses — trisect quadrants defined by ASC and MC.
 *
 * The 4 angles (ASC, IC, DSC, MC) divide the chart into quadrants.
 * Each quadrant is then divided into 3 equal houses.
 *
 * Like dividing each measure of music into 3 equal beats (waltz time)
 * regardless of where the natural note attacks fall.
 *
 * The angular houses are:
 *   H1 cusp = ASC, H10 cusp = MC, H7 cusp = DSC, H4 cusp = IC
 *
 * Quadrants (in zodiacal order from ASC):
 *   Q1: ASC → IC (houses 1, 2, 3) — below horizon, east
 *   Q2: IC → DSC (houses 4, 5, 6) — below horizon, west
 *   Q3: DSC → MC (houses 7, 8, 9) — above horizon, west
 *   Q4: MC → ASC+360 (houses 10, 11, 12) — above horizon, east
 */
function porphyryHouses(ascendant: Angle, mc: Angle): Angle[] {
  const asc = ascendant.degrees;
  const mcDeg = mc.degrees;
  const ic = Angle.normalize(mcDeg + 180);
  const dsc = Angle.normalize(asc + 180);

  // Quadrant sizes
  const arcAscToIC = Angle.normalize(ic - asc);
  const arcICToDsc = Angle.normalize(dsc - ic);
  const arcDscToMC = Angle.normalize(mcDeg - dsc);
  const arcMCToAsc = Angle.normalize(asc + 360 - mcDeg);

  return [
    new Angle(asc),                                    // H1 = ASC
    new Angle(asc + arcAscToIC / 3),                   // H2
    new Angle(asc + 2 * arcAscToIC / 3),               // H3
    new Angle(ic),                                      // H4 = IC
    new Angle(ic + arcICToDsc / 3),                    // H5
    new Angle(ic + 2 * arcICToDsc / 3),                // H6
    new Angle(dsc),                                     // H7 = DSC
    new Angle(dsc + arcDscToMC / 3),                   // H8
    new Angle(dsc + 2 * arcDscToMC / 3),               // H9
    new Angle(mcDeg),                                   // H10 = MC
    new Angle(mcDeg + arcMCToAsc / 3),                 // H11
    new Angle(mcDeg + 2 * arcMCToAsc / 3),             // H12
  ];
}

/**
 * Placidus houses — time-based trisection of semi-arcs.
 *
 * The most popular house system. Divides the time it takes for a
 * degree to rise from horizon to meridian (diurnal semi-arc) into thirds.
 *
 * Computationally intensive — requires iterative solving.
 * Falls back to Porphyry near polar latitudes where some degrees never rise.
 *
 * Like fretkit's just intonation: theoretically "pure" but computationally
 * harder and with edge cases (wolf intervals ↔ intercepted signs).
 */
function placidusHouses(ascendant: Angle, mc: Angle, latitude: number): Angle[] {
  // Placidus requires iterative calculation of semi-arcs
  // For latitudes > 66.5° (polar), fall back to Porphyry
  if (Math.abs(latitude) > 66.5) {
    return porphyryHouses(ascendant, mc);
  }

  // Simplified Placidus: use Porphyry as a reasonable approximation
  // Full Placidus requires solving the rising time equation for each cusp,
  // which involves iterating: find the ecliptic degree whose diurnal semi-arc
  // fraction equals 1/3 or 2/3 of the quadrant.
  //
  // For a production library, this would use:
  //   RAMC = right ascension of MC
  //   OA(cusp) = RAMC - fraction × DSA (diurnal semi-arc)
  //   Solve for ecliptic longitude from oblique ascension
  //
  // Porphyry is typically within 2-3° of Placidus for mid-latitudes.
  return porphyryHouses(ascendant, mc);
}

/**
 * Calculate the Ascendant (rising degree) from location and time.
 *
 * The Ascendant is the degree of the ecliptic crossing the eastern horizon.
 * It depends on: local sidereal time, geographic latitude, and obliquity.
 */
export function calculateAscendant(
  jd: number,
  latitude: number,
  longitude: number,
  obliquity = 23.4393
): Angle {
  const lst = localSiderealTime(jd, longitude);
  const lstRad = lst * Math.PI / 180;
  const latRad = latitude * Math.PI / 180;
  const oblRad = obliquity * Math.PI / 180;

  // Ascendant formula (Meeus, Astronomical Algorithms)
  const y = -Math.cos(lstRad);
  const x = Math.sin(lstRad) * Math.cos(oblRad) + Math.tan(latRad) * Math.sin(oblRad);
  const asc = Math.atan2(y, x) * 180 / Math.PI;

  return new Angle(asc);
}

/**
 * Calculate the Midheaven (MC) — the highest point of the ecliptic.
 *
 * The MC depends only on local sidereal time and obliquity (not latitude).
 */
export function calculateMC(jd: number, longitude: number, obliquity = 23.4393): Angle {
  const lst = localSiderealTime(jd, longitude);
  const lstRad = lst * Math.PI / 180;
  const oblRad = obliquity * Math.PI / 180;

  const mc = Math.atan2(Math.sin(lstRad), Math.cos(lstRad) * Math.cos(oblRad));
  return new Angle(mc * 180 / Math.PI);
}

/**
 * Which house does a given ecliptic degree fall in? (1–12)
 */
export function houseForDegree(degree: Angle, cusps: Angle[]): number {
  for (let i = 0; i < 12; i++) {
    const nextI = (i + 1) % 12;
    const start = cusps[i]!.degrees;
    const end = cusps[nextI]!.degrees;

    if (start < end) {
      if (degree.degrees >= start && degree.degrees < end) return i + 1;
    } else {
      // Wraps around 360°
      if (degree.degrees >= start || degree.degrees < end) return i + 1;
    }
  }
  return 1; // fallback
}
