/**
 * Synodic periods and beat frequencies between planets.
 *
 * In music, when two frequencies are close, you hear a "beat"
 * at the difference frequency. In astronomy, two planets with
 * different orbital periods create a "synodic period" — the time
 * between successive conjunctions.
 *
 * The formula is identical:
 *   Music:     f_beat = |f1 - f2|
 *   Astronomy: 1/T_syn = |1/T1 - 1/T2|
 *
 * Usage: npx tsx examples/synodic-periods.ts
 */
import {
  PLANETS,
  PLANET_ORDER,
  CelestialBody,
  synodicPeriod,
} from '../src/index';

console.log('=== Planet Orbital Periods ===\n');
console.log('  Body        Period (yr)  Frequency (1/yr)');
console.log('  ────        ───────────  ────────────────');

const bodies = PLANET_ORDER
  .map(key => new CelestialBody(key))
  .filter(b => b.orbitalPeriodYears !== null);

for (const body of bodies) {
  const period = body.orbitalPeriodYears!;
  const freq = body.orbitalFrequency!;
  console.log(
    `  ${(body.symbol + ' ' + body.name).padEnd(14)}${period.toFixed(4).padStart(11)}  ${freq.toFixed(6).padStart(16)}`
  );
}

console.log('\n\n=== Synodic Periods (Beat Frequencies) ===\n');
console.log('  Pair                     Synodic (yr)  Synodic (days)');
console.log('  ────                     ────────────  ──────────────');

const outerPlanets = ['mars', 'jupiter', 'saturn', 'uranus', 'neptune', 'pluto'];

for (let i = 0; i < outerPlanets.length; i++) {
  for (let j = i + 1; j < outerPlanets.length; j++) {
    const key1 = outerPlanets[i]!;
    const key2 = outerPlanets[j]!;
    const p1 = PLANETS[key1];
    const p2 = PLANETS[key2];
    if (!p1 || !p2) continue;

    const synDays = synodicPeriod(p1, p2);
    const synYears = synDays / 365.25;
    const name = `${p1.symbol} ${p1.name}–${p2.symbol} ${p2.name}`;
    console.log(
      `  ${name.padEnd(27)}${synYears.toFixed(2).padStart(12)}  ${synDays.toFixed(1).padStart(14)}`
    );
  }
}

console.log('\n\n=== Period Ratios (Harmonic Intervals) ===\n');
console.log('In music, simple ratios (2:1, 3:2, 4:3) produce consonance.');
console.log('The same ratios appear between planetary orbits:\n');

const pairs: [string, string][] = [
  ['jupiter', 'saturn'],
  ['saturn', 'uranus'],
  ['uranus', 'neptune'],
  ['mars', 'jupiter'],
];

for (const [k1, k2] of pairs) {
  const b1 = new CelestialBody(k1);
  const b2 = new CelestialBody(k2);
  const ratio = b1.periodRatio(b2);
  if (ratio === null) continue;

  // Find closest simple fraction
  let bestNum = 1, bestDen = 1, bestErr = Infinity;
  for (let n = 1; n <= 12; n++) {
    for (let d = 1; d <= 12; d++) {
      const err = Math.abs(n / d - ratio);
      if (err < bestErr) {
        bestErr = err;
        bestNum = n;
        bestDen = d;
      }
    }
  }

  console.log(
    `  ${b1.symbol} ${b1.name}/${b2.symbol} ${b2.name}: ` +
    `${ratio.toFixed(4)} ≈ ${bestNum}:${bestDen} ` +
    `(error ${(bestErr * 100).toFixed(2)}%)`
  );
}
