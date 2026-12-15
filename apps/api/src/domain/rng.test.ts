import { describe, expect, it } from 'vitest';
import { defaultRandomInt } from './rng.js';

describe('defaultRandomInt', () => {
  it('returns integers within inclusive bounds', () => {
    for (let i = 0; i < 40; i += 1) {
      const value = defaultRandomInt(2, 5);
      expect(Number.isInteger(value)).toBe(true);
      expect(value).toBeGreaterThanOrEqual(2);
      expect(value).toBeLessThanOrEqual(5);
    }
  });
});
