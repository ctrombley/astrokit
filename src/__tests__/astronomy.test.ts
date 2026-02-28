import { describe, it, expect } from 'vitest';
import { solveKepler, trueAnomaly, geocentricLongitude } from '../astronomy';
import { PLANETS, synodicPeriod } from '../planets';
import { CelestialBody } from '../CelestialBody';
import { J2000 } from '../julian';

describe('Kepler solver', () => {
  it('solves circular orbit (e=0) trivially: E = M', () => {
    expect(solveKepler(90, 0)).toBeCloseTo(90, 5);
    expect(solveKepler(180, 0)).toBeCloseTo(180, 5);
    expect(solveKepler(0, 0)).toBeCloseTo(0, 5);
  });

  it('solves low-eccentricity orbit (Earth-like)', () => {
    // For e ≈ 0.0167, E should be close to M (within ~1°)
    const E = solveKepler(90, 0.0167);
    expect(Math.abs(E - 90)).toBeLessThan(2);
  });

  it('solves moderate eccentricity (Mars-like, e≈0.09)', () => {
    const E = solveKepler(180, 0.09);
    expect(E).toBeCloseTo(180, 0);
  });

  it('solves high eccentricity (Pluto-like, e≈0.25)', () => {
    const E = solveKepler(90, 0.25);
    // E should be somewhat larger than M for e > 0 when M < 180
    expect(E).toBeGreaterThan(90);
    expect(E).toBeLessThan(120);
  });

  it('handles M = 0 exactly', () => {
    expect(solveKepler(0, 0.5)).toBeCloseTo(0, 5);
  });
});

describe('true anomaly', () => {
  it('equals E when e = 0 (circular orbit)', () => {
    expect(trueAnomaly(90, 0)).toBeCloseTo(90, 5);
    expect(trueAnomaly(0, 0)).toBeCloseTo(0, 5);
  });

  it('is greater than E for 0 < E < 180 and e > 0', () => {
    const nu = trueAnomaly(90, 0.1);
    expect(nu).toBeGreaterThan(90);
  });
});

describe('geocentric longitude', () => {
  it('returns a value in [0, 360)', () => {
    const lon = geocentricLongitude('sun', J2000);
    expect(lon.degrees).toBeGreaterThanOrEqual(0);
    expect(lon.degrees).toBeLessThan(360);
  });

  it('Sun position at J2000 is near Capricorn/Sagittarius boundary', () => {
    // At J2000 (Jan 1, 2000), Sun is at ~280° (Capricorn)
    const sunLon = geocentricLongitude('sun', J2000);
    expect(sunLon.degrees).toBeGreaterThan(260);
    expect(sunLon.degrees).toBeLessThan(300);
  });

  it('planets have different longitudes', () => {
    const sun = geocentricLongitude('sun', J2000);
    const jupiter = geocentricLongitude('jupiter', J2000);
    // They shouldn't be at the same degree (extremely unlikely)
    expect(sun.shortestArc(jupiter)).toBeGreaterThan(1);
  });
});

describe('synodic periods', () => {
  it('Jupiter-Saturn synodic period is approximately 20 years', () => {
    const period = synodicPeriod(PLANETS['jupiter']!, PLANETS['saturn']!);
    const years = period / 365.25;
    expect(years).toBeCloseTo(19.86, 0);
  });

  it('Mars synodic period (with Earth) is approximately 780 days', () => {
    const period = synodicPeriod(PLANETS['sun']!, PLANETS['mars']!);
    expect(period).toBeGreaterThan(700);
    expect(period).toBeLessThan(850);
  });

  it('Venus synodic period is approximately 584 days', () => {
    const period = synodicPeriod(PLANETS['sun']!, PLANETS['venus']!);
    expect(period).toBeGreaterThan(550);
    expect(period).toBeLessThan(620);
  });
});

describe('CelestialBody', () => {
  it('creates from key', () => {
    const jupiter = new CelestialBody('jupiter');
    expect(jupiter.name).toBe('Jupiter');
    expect(jupiter.symbol).toBe('♃');
    expect(jupiter.category).toBe('social');
  });

  it('computes orbital frequency', () => {
    const earth = new CelestialBody('sun');
    expect(earth.orbitalFrequency).toBeCloseTo(1, 1);

    const jupiter = new CelestialBody('jupiter');
    expect(jupiter.orbitalFrequency).toBeCloseTo(1 / 11.86, 2);
  });

  it('determines speed ordering', () => {
    const moon = new CelestialBody('moon');
    const saturn = new CelestialBody('saturn');
    expect(moon.isFasterThan(saturn)).toBe(true);
    expect(saturn.isFasterThan(moon)).toBe(false);
  });

  it('computes period ratios', () => {
    const jupiter = new CelestialBody('jupiter');
    const saturn = new CelestialBody('saturn');
    const ratio = jupiter.periodRatio(saturn);
    // Jupiter/Saturn ≈ 0.403 (or Saturn/Jupiter ≈ 2.48)
    expect(ratio).toBeGreaterThan(0.35);
    expect(ratio).toBeLessThan(0.45);
  });
});
