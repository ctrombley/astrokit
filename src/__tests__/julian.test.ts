import { describe, it, expect } from 'vitest';
import { gregorianToJD, jdToGregorian, J2000, dateToJD, jdToDate, gmst, julianCenturies } from '../julian';

describe('julian', () => {
  describe('gregorianToJD', () => {
    it('converts J2000.0 epoch correctly', () => {
      // J2000.0 = 2000 January 1, 12:00 TT
      expect(gregorianToJD(2000, 1, 1, 12, 0, 0)).toBeCloseTo(J2000, 1);
    });

    it('converts known dates', () => {
      // 2024 March 20 00:00 UT = JD 2460389.5
      const jd = gregorianToJD(2024, 3, 20, 0, 0, 0);
      expect(jd).toBeCloseTo(2460389.5, 1);
    });

    it('handles dates before March (year adjustment)', () => {
      const jd = gregorianToJD(2000, 2, 29, 0, 0, 0); // leap year
      expect(jd).toBeGreaterThan(J2000 - 60);
    });
  });

  describe('jdToGregorian (inverse)', () => {
    it('round-trips J2000', () => {
      const [y, m, d, h] = jdToGregorian(J2000);
      expect(y).toBe(2000);
      expect(m).toBe(1);
      expect(d).toBe(1);
      expect(h).toBe(12);
    });

    it('round-trips arbitrary dates', () => {
      const jd = gregorianToJD(1985, 7, 4, 15, 30, 0);
      const [y, m, d, h, min] = jdToGregorian(jd);
      expect(y).toBe(1985);
      expect(m).toBe(7);
      expect(d).toBe(4);
      expect(h).toBe(15);
      expect(min).toBe(30);
    });
  });

  describe('Julian centuries', () => {
    it('J2000.0 is at T=0', () => {
      expect(julianCenturies(J2000)).toBe(0);
    });

    it('2100 is approximately T=1', () => {
      const jd = gregorianToJD(2100, 1, 1, 12, 0, 0);
      expect(julianCenturies(jd)).toBeCloseTo(1, 1);
    });
  });

  describe('GMST', () => {
    it('returns a value in [0, 360)', () => {
      const theta = gmst(J2000);
      expect(theta).toBeGreaterThanOrEqual(0);
      expect(theta).toBeLessThan(360);
    });

    it('advances roughly 360° per sidereal day', () => {
      const siderealDay = 0.99726957; // days
      const theta1 = gmst(J2000);
      const theta2 = gmst(J2000 + siderealDay);
      // Should be close to the same value (within a degree)
      expect(Math.abs(theta2 - theta1)).toBeLessThan(2);
    });
  });

  describe('Date conversion', () => {
    it('converts JS Date to JD and back', () => {
      const date = new Date('2000-01-01T12:00:00Z');
      const jd = dateToJD(date);
      expect(jd).toBeCloseTo(J2000, 1);

      const back = jdToDate(jd);
      expect(back.getUTCFullYear()).toBe(2000);
      expect(back.getUTCMonth()).toBe(0);
      expect(back.getUTCDate()).toBe(1);
    });
  });
});
