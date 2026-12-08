import { describe, expect, it } from 'vitest';
import { createSimulation } from './createSimulation.js';
import type { RandomIntFn } from './rng.js';

/** Deterministic sequence of inclusive randomInt answers. */
function seq(values: number[]): RandomIntFn {
  let i = 0;
  return () => {
    const v = values[i];
    i += 1;
    if (v === undefined) throw new Error(`RNG exhausted at call ${i}`);
    return v;
  };
}

describe('createSimulation (RF-02)', () => {
  it('creates Day 0 with id, placement and three airports', () => {
    // volcano (0,0); airports (0,3),(5,5),(10,10); then activeDays draw → 1
    const rng = seq([0, 0, 0, 3, 5, 5, 10, 10, 1]);
    const sim = createSimulation(20, rng, { id: 'fixed-id' });
    expect(sim.id).toBe('fixed-id');
    expect(sim.sideLength).toBe(20);
    expect(sim.currentDay).toBe(0);
    expect(sim.status()).toBe('day0');
    expect(sim.airports).toHaveLength(3);
    expect(sim.volcano.row).toBe(0);
    expect(sim.activeDays).toBe(1);
    expect(sim.controls().canRewind).toBe(false);
  });

  it('defaults sideLength to 40', () => {
    const rng = seq([
      1, 1, 1, 5, 8, 8, 15, 15, 2,
    ]);
    const sim = createSimulation(undefined, rng, { id: 'd40' });
    expect(sim.sideLength).toBe(40);
  });

  it('domain film: Day 0 → cleared with fixed RNG', () => {
    const rng = seq([0, 0, 0, 3, 5, 5, 10, 10, 2]);
    const sim = createSimulation(20, rng, { id: 'film' });
    expect(sim.activeDays).toBe(2);
    while (sim.controls().canAdvance) {
      sim.advance();
    }
    expect(sim.status()).toBe('cleared');
    expect(sim.currentDay).toBe(sim.activeDays + 2);
    expect(sim.ashCells()).toEqual([]);
    expect(sim.messages().join(' ')).toMatch(/voos estão novamente liberados/);
  });
});
