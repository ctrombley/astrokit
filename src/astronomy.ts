/**
 * Orbital mechanics — the physics engine of astrokit.
 *
 * Analogous to fretkit's synth.ts: just as the synth converts abstract
 * pitch values into physical waveforms via frequency calculations,
 * this module converts abstract orbital elements into physical sky
 * positions via Kepler's equation.
 *
 * The core algorithm (solving Kepler's equation M = E - e·sin(E))
 * is a beautiful piece of celestial mechanics from 1609.
 * Newton-Raphson iteration converges in 3-5 steps for planetary orbits.
 *
 * Accuracy: ~1° for inner planets, ~0.5° for outer planets over ±50 years
 * from J2000.0. Sufficient for aspect detection but not ephemeris-grade.
 */

import { Angle } from './Angle';
import { PlanetData, PLANETS } from './planets';
import { DAYS_PER_YEAR, daysFromJ2000 } from './julian';

/** Degrees to radians. */
const DEG2RAD = Math.PI / 180;
/** Radians to degrees. */
const RAD2DEG = 180 / Math.PI;

/**
 * Solve Kepler's equation: M = E - e·sin(E)
 *
 * Given mean anomaly M and eccentricity e, find eccentric anomaly E.
 * Uses Newton-Raphson iteration.
 *
 * This is the heart of orbital mechanics, analogous to how
 * the FFT is the heart of audio synthesis — it bridges the
 * abstract (mean motion) and the physical (actual position).
 */
export function solveKepler(M_deg: number, e: number, tolerance = 1e-8, maxIter = 30): number {
  const M = M_deg * DEG2RAD;
  // Initial guess: E₀ = M + e·sin(M) for low eccentricity
  let E = M + e * Math.sin(M);

  for (let i = 0; i < maxIter; i++) {
    const dE = (E - e * Math.sin(E) - M) / (1 - e * Math.cos(E));
    E -= dE;
    if (Math.abs(dE) < tolerance) break;
  }

  return E * RAD2DEG;
}

/**
 * True anomaly from eccentric anomaly.
 *
 * The true anomaly ν is the actual angle of the body from perihelion,
 * as seen from the focus of the ellipse. It "speeds up" near perihelion
 * and "slows down" near aphelion — Kepler's second law.
 *
 * Like how a vibrato oscillates faster at some points in the cycle,
 * orbital motion is non-uniform even though the mean anomaly ticks steadily.
 */
export function trueAnomaly(E_deg: number, e: number): number {
  const E = E_deg * DEG2RAD;
  const cosE = Math.cos(E);
  const sinE = Math.sin(E);
  const nu = Math.atan2(
    Math.sqrt(1 - e * e) * sinE,
    cosE - e
  );
  return nu * RAD2DEG;
}

/**
 * Heliocentric ecliptic longitude from orbital elements at a given JD.
 *
 * This is the "pitch" of a planet — its position on the 360° ecliptic circle.
 */
export function heliocentricLongitude(planet: PlanetData, jd: number): Angle {
  if (!planet.elements) throw new Error(`No orbital elements for ${planet.name}`);

  const { e, i, omega, w, M0, period } = planet.elements;
  const daysSinceEpoch = daysFromJ2000(jd);
  const periodDays = period * DAYS_PER_YEAR;

  // Mean anomaly at time t
  const M = Angle.normalize(M0 + (360 / periodDays) * daysSinceEpoch);

  // Solve Kepler's equation for eccentric anomaly
  const E = solveKepler(M, e);

  // True anomaly
  const nu = trueAnomaly(E, e);

  // Argument of latitude = true anomaly + argument of perihelion
  const u = (nu + w) * DEG2RAD;

  // Heliocentric ecliptic longitude (simplified, ignoring inclination correction
  // for planets near the ecliptic plane)
  const iRad = i * DEG2RAD;
  const omegaRad = omega * DEG2RAD;

  // Full 3D → ecliptic projection
  const x = Math.cos(u) * Math.cos(omegaRad) - Math.sin(u) * Math.sin(omegaRad) * Math.cos(iRad);
  const y = Math.cos(u) * Math.sin(omegaRad) + Math.sin(u) * Math.cos(omegaRad) * Math.cos(iRad);

  const lon = Math.atan2(y, x) * RAD2DEG;
  return new Angle(lon);
}

/**
 * Geocentric ecliptic longitude (approximate).
 *
 * For planets, this is the heliocentric longitude corrected for Earth's position.
 * For the Sun, it's Earth's heliocentric longitude + 180°.
 *
 * This parallels fretkit's concert pitch vs. transposed pitch:
 * heliocentric = "concert" (true position from Sun),
 * geocentric = "transposed" (apparent position from Earth).
 */
export function geocentricLongitude(planetKey: string, jd: number): Angle {
  const planet = PLANETS[planetKey];
  if (!planet) throw new Error(`Unknown planet: ${planetKey}`);

  const earth = PLANETS['sun']!; // Earth's orbit ≈ Sun's apparent orbit

  if (planetKey === 'sun') {
    // Sun's geocentric longitude = Earth's helio longitude + 180°
    return heliocentricLongitude(earth, jd).add(180);
  }

  if (planetKey === 'moon') {
    // Simplified lunar longitude (Brown's lunar theory terms omitted for brevity)
    return approximateMoonLongitude(jd);
  }

  if (!planet.elements) {
    // Calculated points (nodes): use mean node position
    return approximateNodeLongitude(planetKey, jd);
  }

  // For other planets: geocentric ≈ heliocentric + correction
  const helioP = heliocentricLongitude(planet, jd);
  const helioE = heliocentricLongitude(earth, jd);

  // Simplified geocentric correction (ignoring parallax for outer planets)
  // Inner planets need the full parallax calculation
  const rP = planet.elements.a; // approximate distance
  const rE = earth.elements!.a;

  if (rP < rE) {
    // Inner planet: full parallax needed
    const lP = helioP.radians;
    const lE = helioE.radians;
    const x = rP * Math.cos(lP) - rE * Math.cos(lE);
    const y = rP * Math.sin(lP) - rE * Math.sin(lE);
    return new Angle(Math.atan2(y, x) * RAD2DEG);
  }

  // Outer planet: simplified correction
  const lP = helioP.radians;
  const lE = helioE.radians;
  const x = rP * Math.cos(lP) - rE * Math.cos(lE);
  const y = rP * Math.sin(lP) - rE * Math.sin(lE);
  return new Angle(Math.atan2(y, x) * RAD2DEG);
}

/**
 * Simplified Moon longitude (low-accuracy, ~2° error).
 *
 * The Moon's motion is famously complex — the "three body problem"
 * between Earth, Moon, and Sun creates hundreds of periodic terms.
 * This uses only the main terms.
 */
function approximateMoonLongitude(jd: number): Angle {
  const d = daysFromJ2000(jd);

  // Mean longitude
  const L0 = 218.3165 + 13.176396 * d;
  // Mean anomaly of Moon
  const Mm = 134.9634 + 13.064993 * d;
  // Mean anomaly of Sun
  const Ms = 357.5291 + 0.985600 * d;
  // Mean elongation
  const D = 297.8502 + 12.190749 * d;
  // Mean argument of latitude
  const F = 93.2720 + 13.229350 * d;

  const MmRad = Mm * DEG2RAD;
  const MsRad = Ms * DEG2RAD;
  const DRad = D * DEG2RAD;
  const FRad = F * DEG2RAD;

  // Principal perturbation terms
  let lon = L0;
  lon += 6.289 * Math.sin(MmRad);           // Equation of center
  lon += 1.274 * Math.sin(2 * DRad - MmRad); // Evection
  lon += 0.658 * Math.sin(2 * DRad);         // Variation
  lon -= 0.186 * Math.sin(MsRad);            // Annual equation
  lon -= 0.114 * Math.sin(2 * FRad);         // Reduction to ecliptic

  return new Angle(lon);
}

/**
 * Approximate lunar node longitude (mean node).
 * The nodes regress (move backwards) through the zodiac in ~18.6 years.
 */
function approximateNodeLongitude(nodeKey: string, jd: number): Angle {
  const d = daysFromJ2000(jd);
  // Mean longitude of ascending node
  let omega = 125.04452 - 0.0529539 * d;
  if (nodeKey === 'southNode') {
    omega += 180;
  }
  return new Angle(omega);
}

/**
 * Daily motion of a planet at a given JD (degrees/day).
 * Negative = retrograde.
 *
 * Computed by finite difference: position(t+0.5) - position(t-0.5).
 *
 * Retrograde motion is when the daily motion reverses sign.
 * It's a geocentric illusion caused by Earth "lapping" (or being lapped by)
 * another planet — like the Doppler shift of a passing car.
 */
export function dailyMotion(planetKey: string, jd: number): number {
  const pos1 = geocentricLongitude(planetKey, jd - 0.5);
  const pos2 = geocentricLongitude(planetKey, jd + 0.5);
  return pos1.separationTo(pos2);
}

/**
 * Is a planet in retrograde at the given JD?
 */
export function isRetrograde(planetKey: string, jd: number): boolean {
  return dailyMotion(planetKey, jd) < 0;
}

/**
 * Find the next exact aspect between two planets after the given JD.
 * Uses bisection search (like binary search for the zero-crossing).
 *
 * Analogous to fretkit's voicing search: systematically narrowing
 * the search space to find the exact match.
 */
export function findNextAspect(
  planet1Key: string,
  planet2Key: string,
  targetAngle: number,
  startJD: number,
  maxSearchDays = 365 * 2,
  precision = 0.001
): number | null {
  const step = 1; // 1-day steps for initial scan

  let prevSep = Infinity;
  for (let d = 0; d < maxSearchDays; d += step) {
    const jd = startJD + d;
    const pos1 = geocentricLongitude(planet1Key, jd);
    const pos2 = geocentricLongitude(planet2Key, jd);
    const sep = pos1.shortestArc(pos2);
    const diff = sep - targetAngle;

    // Check for sign change in (sep - target) → aspect occurred between steps
    const prevDiff = prevSep - targetAngle;
    if (d > 0 && prevDiff * diff < 0) {
      // Bisect to find exact moment
      let lo = jd - step;
      let hi = jd;
      while (hi - lo > precision / 24) { // precision in days
        const mid = (lo + hi) / 2;
        const p1 = geocentricLongitude(planet1Key, mid);
        const p2 = geocentricLongitude(planet2Key, mid);
        const midDiff = p1.shortestArc(p2) - targetAngle;
        if (prevDiff * midDiff > 0) {
          lo = mid;
        } else {
          hi = mid;
        }
      }
      return (lo + hi) / 2;
    }
    prevSep = sep;
  }

  return null;
}
