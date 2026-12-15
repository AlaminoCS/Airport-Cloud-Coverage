import { describe, expect, it } from 'vitest';
import {
  DEFAULT_SIDE_LENGTH,
  parseSideLength,
  SideLengthError,
} from './sideLength.js';

describe('parseSideLength (RN-04)', () => {
  it('defaults to 40 when omitted or null', () => {
    expect(parseSideLength()).toBe(DEFAULT_SIDE_LENGTH);
    expect(parseSideLength(undefined)).toBe(40);
    expect(parseSideLength(null)).toBe(40);
  });

  it('accepts boundaries 20 and 400 and default 40', () => {
    expect(parseSideLength(20)).toBe(20);
    expect(parseSideLength(40)).toBe(40);
    expect(parseSideLength(400)).toBe(400);
  });

  it('rejects 19 and 401', () => {
    expect(() => parseSideLength(19)).toThrow(SideLengthError);
    expect(() => parseSideLength(401)).toThrow(SideLengthError);
    expect(() => parseSideLength(19)).toThrow(
      /inteiro entre 20 e 400/,
    );
  });

  it('rejects non-integers (40.5) and negatives', () => {
    expect(() => parseSideLength(40.5)).toThrow(SideLengthError);
    expect(() => parseSideLength(-1)).toThrow(SideLengthError);
    expect(() => parseSideLength(0)).toThrow(SideLengthError);
  });

  it('rejects invalid string coercion', () => {
    expect(() => parseSideLength('abc')).toThrow(SideLengthError);
    expect(() => parseSideLength('40.5')).toThrow(SideLengthError);
    expect(() => parseSideLength('')).toThrow(SideLengthError);
    expect(() => parseSideLength('  ')).toThrow(SideLengthError);
  });

  it('accepts integer string that coerces cleanly', () => {
    expect(parseSideLength('40')).toBe(40);
    expect(parseSideLength('20')).toBe(20);
  });
});
