/**
 * Compute a natal chart, find aspects, detect patterns.
 *
 * Usage: npx tsx examples/natal-chart.ts
 */
import {
  Chart,
  PLANET_ORDER,
} from '../src/index';

// J.S. Bach: March 21, 1685, Eisenach, Germany (50.98°N, 10.32°E)
const birthDate = new Date('1685-03-21T12:00:00Z');
const latitude = 50.98;
const longitude = 10.32;

console.log('=== Natal Chart: J.S. Bach ===\n');
console.log(`Date: ${birthDate.toISOString()}`);
console.log(`Location: ${latitude}°N, ${longitude}°E`);
console.log(`Bodies: ${PLANET_ORDER.join(', ')}\n`);

const chart = Chart.compute(birthDate, latitude, longitude);

// Print full summary
console.log(chart.summary());

// Aspects
console.log('\n=== All Major Aspects ===\n');
const aspects = chart.aspects(true);
for (const a of aspects) {
  const app = a.applying ? 'applying' : 'separating';
  console.log(
    `  ${a.body1.body.symbol} ${a.body1.body.name} ${a.aspect.symbol} ${a.body2.body.name} ${a.body2.body.symbol}  ` +
    `orb ${a.orb.toFixed(2)}° (${app})`
  );
}

// Patterns
const patterns = chart.patterns();
if (patterns.length > 0) {
  console.log('\n=== Aspect Patterns ===\n');
  for (const p of patterns) {
    console.log(`  ${p}`);
  }
} else {
  console.log('\n  No major aspect patterns detected.');
}

// Arabic Parts
const lots = chart.lots();
if (lots.length > 0) {
  console.log('\n=== Arabic Parts ===\n');
  for (const { lot, position } of lots) {
    console.log(`  ${lot.name}: ${position.degrees.toFixed(2)}°`);
  }
}
