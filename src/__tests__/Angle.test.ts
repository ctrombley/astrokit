import { describe, it, expect } from 'vitest';
import { Angle } from '../Angle';

describe('Angle', () => {
  describe('normalization', () => {
    it('normalizes positive degrees to [0, 360)', () => {
      expect(new Angle(0).degrees).toBe(0);
      expect(new Angle(180).degrees).toBe(180);
      expect(new Angle(359.99).degrees).toBeCloseTo(359.99);
    });

    it('normalizes negative degrees', () => {
      expect(new Angle(-90).degrees).toBe(270);
      expect(new Angle(-360).degrees).toBe(0);
      expect(new Angle(-1).degrees).toBe(359);
    });

    it('normalizes degrees >= 360', () => {
      expect(new Angle(360).degrees).toBe(0);
      expect(new Angle(450).degrees).toBe(90);
      expect(new Angle(720).degrees).toBe(0);
    });
  });

  describe('conversions', () => {
    it('converts to radians', () => {
      expect(new Angle(180).radians).toBeCloseTo(Math.PI);
      expect(new Angle(90).radians).toBeCloseTo(Math.PI / 2);
      expect(new Angle(0).radians).toBe(0);
    });

    it('creates from radians', () => {
      expect(Angle.fromRadians(Math.PI).degrees).toBeCloseTo(180);
      expect(Angle.fromRadians(Math.PI / 2).degrees).toBeCloseTo(90);
    });

    it('converts to DMS', () => {
      const dms = new Angle(45.5).dms;
      expect(dms.degrees).toBe(45);
      expect(dms.minutes).toBe(30);
      expect(dms.seconds).toBe(0);
    });

    it('creates from DMS', () => {
      expect(Angle.fromDMS(45, 30, 0).degrees).toBeCloseTo(45.5);
      expect(Angle.fromDMS(0, 0, 3600).degrees).toBeCloseTo(1);
    });
  });

  describe('zodiac sign mapping', () => {
    it('maps degrees to sign indices (like pitch classes)', () => {
      expect(new Angle(0).signIndex).toBe(0);     // Aries
      expect(new Angle(29).signIndex).toBe(0);     // Still Aries
      expect(new Angle(30).signIndex).toBe(1);     // Taurus
      expect(new Angle(150).signIndex).toBe(5);    // Virgo
      expect(new Angle(330).signIndex).toBe(11);   // Pisces
    });

    it('calculates degree within sign', () => {
      expect(new Angle(0).degreeInSign).toBe(0);
      expect(new Angle(15).degreeInSign).toBe(15);
      expect(new Angle(45).degreeInSign).toBe(15);   // 15° Taurus
      expect(new Angle(330).degreeInSign).toBe(0);    // 0° Pisces
    });
  });

  describe('arithmetic', () => {
    it('adds angles with wrapping', () => {
      expect(new Angle(350).add(20).degrees).toBeCloseTo(10);
      expect(new Angle(90).add(new Angle(90)).degrees).toBe(180);
    });

    it('subtracts angles with wrapping', () => {
      expect(new Angle(10).subtract(20).degrees).toBeCloseTo(350);
      expect(new Angle(180).subtract(90).degrees).toBe(90);
    });

    it('computes shortest arc (like interval class)', () => {
      expect(new Angle(0).shortestArc(new Angle(90))).toBe(90);
      expect(new Angle(0).shortestArc(new Angle(270))).toBe(90);
      expect(new Angle(10).shortestArc(new Angle(350))).toBe(20);
      expect(new Angle(0).shortestArc(new Angle(180))).toBe(180);
    });

    it('computes signed separation', () => {
      expect(new Angle(0).separationTo(new Angle(90))).toBe(90);
      expect(new Angle(0).separationTo(new Angle(270))).toBe(-90);
      expect(new Angle(350).separationTo(new Angle(10))).toBe(20);
    });

    it('computes midpoint', () => {
      expect(new Angle(0).midpoint(new Angle(90)).degrees).toBeCloseTo(45);
      expect(new Angle(350).midpoint(new Angle(10)).degrees).toBeCloseTo(0);
    });
  });

  describe('equality', () => {
    it('checks equality with tolerance', () => {
      expect(new Angle(0).equals(new Angle(0.0001))).toBe(true);
      expect(new Angle(0).equals(new Angle(1))).toBe(false);
      expect(new Angle(359.999).equals(new Angle(0.001), 0.01)).toBe(true);
    });
  });
});
