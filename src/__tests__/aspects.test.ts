import { describe, it, expect } from 'vitest';
import { Angle } from '../Angle';
import { Aspect } from '../Aspect';
import { findAspect, MAJOR_ASPECTS } from '../aspects';

describe('aspects', () => {
  it('has 5 major (Ptolemaic) aspects', () => {
    expect(MAJOR_ASPECTS.length).toBe(5);
  });

  it('major aspects divide the circle by small integers', () => {
    expect(MAJOR_ASPECTS.find(a => a.name === 'Conjunction')!.angle).toBe(0);
    expect(MAJOR_ASPECTS.find(a => a.name === 'Sextile')!.angle).toBe(60);
    expect(MAJOR_ASPECTS.find(a => a.name === 'Square')!.angle).toBe(90);
    expect(MAJOR_ASPECTS.find(a => a.name === 'Trine')!.angle).toBe(120);
    expect(MAJOR_ASPECTS.find(a => a.name === 'Opposition')!.angle).toBe(180);
  });

  it('finds aspects within orb', () => {
    const result = findAspect(119, true);
    expect(result).not.toBeNull();
    expect(result!.aspect.name).toBe('Trine');
    expect(result!.orb).toBeCloseTo(1);
  });

  it('returns null when no aspect matches', () => {
    expect(findAspect(50, true)).toBeNull();
  });

  it('finds closest aspect when multiple are in orb', () => {
    const result = findAspect(92);
    expect(result!.aspect.name).toBe('Square');
  });
});

describe('Aspect class', () => {
  it('creates from name', () => {
    const trine = new Aspect('Trine');
    expect(trine.angle).toBe(120);
    expect(trine.harmonic).toBe(3);
    expect(trine.isHarmonious).toBe(true);
    expect(trine.isChallenging).toBe(false);
  });

  it('checks if two angles form an aspect', () => {
    const trine = new Aspect('Trine');
    expect(trine.isFormed(new Angle(0), new Angle(120))).toBe(true);
    expect(trine.isFormed(new Angle(0), new Angle(115))).toBe(true);  // within orb
    expect(trine.isFormed(new Angle(0), new Angle(100))).toBe(false); // too far
  });

  it('computes aspect points from a position', () => {
    const square = new Aspect('Square');
    const [ahead, behind] = square.fromPoint(new Angle(0));
    expect(ahead.degrees).toBe(90);
    expect(behind.degrees).toBe(270);
  });

  it('finds aspect between two positions', () => {
    const result = Aspect.between(new Angle(10), new Angle(130));
    expect(result).not.toBeNull();
    expect(result!.aspect.name).toBe('Trine');
  });

  it('finds conjunction across 360°/0° boundary', () => {
    const result = Aspect.between(new Angle(355), new Angle(5));
    expect(result).not.toBeNull();
    expect(result!.aspect.name).toBe('Conjunction');
    expect(result!.orb).toBeCloseTo(10);
  });
});
