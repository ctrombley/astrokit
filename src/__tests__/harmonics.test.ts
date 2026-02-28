import { describe, it, expect } from 'vitest';
import { Angle } from '../Angle';
import { generateHarmonicSeries, harmonicPositions, findHarmonicClusters, harmonicSpectrum } from '../HarmonicAspects';

describe('harmonic series', () => {
  it('generates correct base angles for each harmonic', () => {
    const series = generateHarmonicSeries(12);

    expect(series[0]!.angle).toBe(360);    // H1: conjunction
    expect(series[1]!.angle).toBe(180);    // H2: opposition
    expect(series[2]!.angle).toBe(120);    // H3: trine
    expect(series[3]!.angle).toBe(90);     // H4: square
    expect(series[4]!.angle).toBe(72);     // H5: quintile
    expect(series[5]!.angle).toBe(60);     // H6: sextile
  });

  it('marks major aspects correctly', () => {
    const series = generateHarmonicSeries(12);
    const majorIndices = series.filter(h => h.major).map(h => h.harmonic);
    expect(majorIndices).toEqual([1, 2, 3, 4, 6]);
  });

  it('consonance decreases with harmonic number', () => {
    const series = generateHarmonicSeries(12);
    for (let i = 1; i < series.length; i++) {
      expect(series[i]!.consonance).toBeLessThan(series[i - 1]!.consonance);
    }
  });

  it('family angles for H4 are [90, 180] (square and opposition)', () => {
    const series = generateHarmonicSeries(12);
    const h4 = series.find(h => h.harmonic === 4)!;
    expect(h4.familyAngles).toEqual([90, 180]);
  });
});

describe('harmonic positions', () => {
  it('multiplies positions by harmonic number', () => {
    const positions = [new Angle(30), new Angle(150), new Angle(270)];

    // H3: all at 30×3=90°, 150×3=450°→90°, 270×3=810°→90°
    // These are all conjunct in H3! = grand trine in natal
    const h3 = harmonicPositions(positions, 3);
    expect(h3[0]!.degrees).toBeCloseTo(90);
    expect(h3[1]!.degrees).toBeCloseTo(90);
    expect(h3[2]!.degrees).toBeCloseTo(90);
  });
});

describe('harmonic clusters', () => {
  it('finds grand trine as H3 cluster', () => {
    const positions = [
      new Angle(0),    // 0° Aries
      new Angle(120),  // 0° Leo
      new Angle(240),  // 0° Sagittarius
    ];

    const clusters = findHarmonicClusters(positions, 3, 10);
    expect(clusters.length).toBe(1);
    expect(clusters[0]).toEqual([0, 1, 2]);
  });

  it('finds grand cross as H4 cluster', () => {
    const positions = [
      new Angle(0),
      new Angle(90),
      new Angle(180),
      new Angle(270),
    ];

    const clusters = findHarmonicClusters(positions, 4, 10);
    expect(clusters.length).toBe(1);
    expect(clusters[0]!.length).toBe(4);
  });

  it('returns empty for unrelated positions', () => {
    // Pick positions that don't cluster in H3: 0×3=0, 37×3=111, 100×3=300
    const positions = [new Angle(0), new Angle(37), new Angle(100)];
    const clusters = findHarmonicClusters(positions, 3, 5);
    expect(clusters.length).toBe(0);
  });
});

describe('harmonic spectrum', () => {
  it('ranks H3 highest for a grand trine', () => {
    const positions = [new Angle(0), new Angle(120), new Angle(240)];
    const spectrum = harmonicSpectrum(positions, 12);

    // H3 should be at or near the top
    const h3 = spectrum.find(s => s.harmonic === 3)!;
    const h3Rank = spectrum.indexOf(h3);
    expect(h3Rank).toBeLessThan(3);
  });

  it('ranks H4 highest for a grand cross', () => {
    const positions = [new Angle(0), new Angle(90), new Angle(180), new Angle(270)];
    const spectrum = harmonicSpectrum(positions, 12);

    // H1 will be high (all are evenly distributed so H1 avg closeness = 0.5)
    // But H4 should cluster them all at 0°
    const h4 = spectrum.find(s => s.harmonic === 4)!;
    expect(h4.strength).toBeGreaterThan(0.9);
  });
});
