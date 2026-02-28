/**
 * Harmonic spectrum analysis of a chart.
 *
 * Just as a musical tone is a sum of harmonics (Fourier series),
 * a chart's angular relationships can be decomposed into harmonic
 * components. The strongest harmonics reveal the chart's dominant
 * geometric patterns.
 *
 * Usage: npx tsx examples/harmonic-analysis.ts
 */
import {
  Chart,
  harmonicSpectrum,
  generateHarmonicSeries,
  findHarmonicClusters,
} from '../src/index';

// Compute a chart
const date = new Date('2000-01-01T12:00:00Z');
const chart = Chart.compute(date, 51.5, -0.1); // London

const positions = chart.positions.map(p => p.longitude);

console.log('=== Harmonic Analysis ===\n');
console.log(`Chart date: ${date.toISOString()}`);
console.log(`Positions: ${chart.positions.map(p => `${p.body.symbol} ${p.longitude.degrees.toFixed(1)}°`).join(', ')}\n`);

// Generate harmonic series (like an overtone series)
const series = generateHarmonicSeries(12);
console.log('Harmonic Series (12 harmonics):');
console.log('  H#  Angle   Name                Major  Consonance');
console.log('  ──  ─────   ────                ─────  ──────────');
for (const h of series) {
  const name = (h.name ?? `H${h.harmonic}`).padEnd(20);
  const angle = h.angle.toFixed(2);
  const major = h.major ? '  *  ' : '     ';
  console.log(`  ${String(h.harmonic).padStart(2)}  ${angle.padStart(7)}°  ${name}${major}${h.consonance.toFixed(3)}`);
}

// Run harmonic spectrum
console.log('\n\nHarmonic Spectrum (sorted by strength):');
console.log('  H#  Strength  Clusters');
console.log('  ──  ────────  ────────');
const spectrum = harmonicSpectrum(positions, 12);
for (const s of spectrum) {
  const clusters = findHarmonicClusters(positions, s.harmonic, 10);
  const clusterStr = clusters.length > 0
    ? clusters.map(c => `[${c.map(i => chart.positions[i]?.body.symbol ?? '?').join(',')}]`).join(' ')
    : '-';
  console.log(`  ${String(s.harmonic).padStart(2)}  ${s.strength.toFixed(4).padStart(8)}  ${clusterStr}`);
}
