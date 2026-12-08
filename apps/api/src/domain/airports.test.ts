import { describe, expect, it } from 'vitest';
import { AIRPORT_NAMES, isAirportName } from './airports.js';

describe('AIRPORT_NAMES', () => {
  it('has exactly three unique names matching the spec', () => {
    expect(AIRPORT_NAMES).toHaveLength(3);
    expect(new Set(AIRPORT_NAMES).size).toBe(3);
    expect(AIRPORT_NAMES).toEqual([
      'Aeroporto Internacional de São Paulo-Guarulhos',
      'Aeroporto de Congonhas',
      'Aeroporto Internacional do Galeão',
    ]);
  });

  it('type-guards known airport names', () => {
    expect(isAirportName('Aeroporto de Congonhas')).toBe(true);
    expect(isAirportName('Outro')).toBe(false);
  });
});
