import { describe, expect, it } from 'vitest';
import { AIRPORT_NAMES } from './airports.js';
import { placeEntities, PlacementError } from './placementPolicy.js';
import type { RandomIntFn } from './rng.js';

describe('placeEntities', () => {
  it('places exclusive cells with manhattan ≥ 3 for N=20', () => {
    const placement = placeEntities(20, sequenceRng([
      // volcano
      0, 0,
      // airports — force far enough
      0, 3,
      5, 5,
      10, 10,
    ]));

    expect(placement.airports).toHaveLength(3);
    const cells = [
      placement.volcano,
      ...placement.airports.map((a) => a.cell),
    ];
    const keys = cells.map((c) => `${c.row},${c.col}`);
    expect(new Set(keys).size).toBe(4);
    for (const airport of placement.airports) {
      expect(airport.cell.manhattan(placement.volcano)).toBeGreaterThanOrEqual(3);
    }
    expect(placement.airports.map((a) => a.name)).toEqual([...AIRPORT_NAMES]);
  });

  it('throws when RNG cannot satisfy constraints', () => {
    const alwaysSame: RandomIntFn = () => 0;
    expect(() => placeEntities(20, alwaysSame, 20)).toThrow(PlacementError);
  });
});

function sequenceRng(values: number[]): RandomIntFn {
  let i = 0;
  return () => {
    const value = values[i % values.length]!;
    i += 1;
    return value;
  };
}
