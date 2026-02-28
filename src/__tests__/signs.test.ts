import { describe, it, expect } from 'vitest';
import { SIGNS, signByName, signAtDegree, oppositeSign } from '../signs';
import { ZodiacSign } from '../ZodiacSign';

describe('signs', () => {
  it('has exactly 12 signs', () => {
    expect(SIGNS.length).toBe(12);
  });

  it('signs span 360° without gaps', () => {
    for (let i = 0; i < 12; i++) {
      expect(SIGNS[i]!.startDegree).toBe(i * 30);
    }
  });

  it('each sign has correct element cycle (fire, earth, air, water)', () => {
    expect(SIGNS[0]!.element).toBe('fire');      // Aries
    expect(SIGNS[1]!.element).toBe('earth');     // Taurus
    expect(SIGNS[2]!.element).toBe('air');       // Gemini
    expect(SIGNS[3]!.element).toBe('water');     // Cancer
    expect(SIGNS[4]!.element).toBe('fire');      // Leo
  });

  it('each sign has correct modality cycle (cardinal, fixed, mutable)', () => {
    expect(SIGNS[0]!.modality).toBe('cardinal');  // Aries
    expect(SIGNS[1]!.modality).toBe('fixed');     // Taurus
    expect(SIGNS[2]!.modality).toBe('mutable');   // Gemini
    expect(SIGNS[3]!.modality).toBe('cardinal');  // Cancer
  });

  it('looks up signs by name', () => {
    expect(signByName('Aries')!.index).toBe(0);
    expect(signByName('pisces')!.index).toBe(11);
    expect(signByName('invalid')).toBeUndefined();
  });

  it('looks up signs by degree', () => {
    expect(signAtDegree(0).name).toBe('Aries');
    expect(signAtDegree(45).name).toBe('Taurus');
    expect(signAtDegree(359).name).toBe('Pisces');
  });

  it('computes opposite signs (6 apart, like tritones)', () => {
    expect(oppositeSign(0)).toBe(6);   // Aries → Libra
    expect(oppositeSign(3)).toBe(9);   // Cancer → Capricorn
    expect(oppositeSign(11)).toBe(5);  // Pisces → Virgo
  });
});

describe('ZodiacSign', () => {
  it('creates from name', () => {
    const aries = new ZodiacSign('Aries');
    expect(aries.index).toBe(0);
    expect(aries.element).toBe('fire');
    expect(aries.modality).toBe('cardinal');
    expect(aries.ruler).toBe('mars');
  });

  it('creates from index', () => {
    const leo = new ZodiacSign(4);
    expect(leo.name).toBe('Leo');
    expect(leo.element).toBe('fire');
  });

  it('computes opposite', () => {
    expect(new ZodiacSign('Aries').opposite.name).toBe('Libra');
    expect(new ZodiacSign('Cancer').opposite.name).toBe('Capricorn');
  });

  it('computes triplicity (same element = trine)', () => {
    const fireSigns = new ZodiacSign('Aries').triplicity;
    expect(fireSigns.map(s => s.name)).toEqual(['Aries', 'Leo', 'Sagittarius']);
  });

  it('computes sign distance', () => {
    const aries = new ZodiacSign('Aries');
    expect(aries.signDistance(new ZodiacSign('Aries'))).toBe(0);
    expect(aries.signDistance(new ZodiacSign('Cancer'))).toBe(3);  // square
    expect(aries.signDistance(new ZodiacSign('Libra'))).toBe(6);   // opposition
    expect(aries.signDistance(new ZodiacSign('Pisces'))).toBe(1);  // semi-sextile
  });

  it('computes elemental affinity', () => {
    const aries = new ZodiacSign('Aries');
    expect(aries.affinity(new ZodiacSign('Leo'))).toBe(1.0);       // same element
    expect(aries.affinity(new ZodiacSign('Gemini'))).toBe(0.75);   // complementary
    expect(aries.affinity(new ZodiacSign('Cancer'))).toBe(0.25);   // challenging
  });
});
