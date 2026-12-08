import { describe, expect, it } from 'vitest';
import { ashCellsForDay, ashRadius, cellKey } from './ashExpansion.js';
import { Cell } from './cell.js';

describe('ashExpansion (RF-04, RF-05, RN-06)', () => {
  const volcano = Cell.create(5, 5);
  const n = 20;

  it('radius is max(0, d - 1)', () => {
    expect(ashRadius(0)).toBe(0);
    expect(ashRadius(1)).toBe(0);
    expect(ashRadius(2)).toBe(1);
    expect(ashRadius(3)).toBe(2);
  });

  it('day 0 and day 1 have no ash', () => {
    expect(ashCellsForDay(volcano, n, 0)).toEqual([]);
    expect(ashCellsForDay(volcano, n, 1)).toEqual([]);
  });

  it('day 2 covers orthogonal neighbors only', () => {
    const cells = ashCellsForDay(volcano, n, 2);
    const keys = new Set(cells.map(cellKey));
    expect(keys.size).toBe(4);
    expect(keys.has('4,5')).toBe(true);
    expect(keys.has('6,5')).toBe(true);
    expect(keys.has('5,4')).toBe(true);
    expect(keys.has('5,6')).toBe(true);
    expect(keys.has('5,5')).toBe(false);
    expect(keys.has('4,4')).toBe(false); // diagonal not covered at r=1
  });

  it('day 3 covers Manhattan ring up to 2', () => {
    const cells = ashCellsForDay(volcano, n, 3);
    const keys = new Set(cells.map(cellKey));
    expect(keys.has('5,5')).toBe(false);
    expect(keys.has('3,5')).toBe(true); // manhattan 2
    expect(keys.has('4,4')).toBe(true); // manhattan 2
    expect(keys.has('7,5')).toBe(true);
    expect(keys.has('5,8')).toBe(false); // manhattan 3
    // ring1=4 + ring2=8 = 12
    expect(cells).toHaveLength(12);
  });

  it('respects map bounds near the edge', () => {
    const corner = Cell.create(0, 0);
    const day2 = ashCellsForDay(corner, n, 2);
    expect(day2.map(cellKey).sort()).toEqual(['0,1', '1,0']);
    const day3 = ashCellsForDay(corner, n, 3);
    const keys = new Set(day3.map(cellKey));
    expect(keys.has('-1,0')).toBe(false);
    expect(keys.has('0,-1')).toBe(false);
    expect(keys.has('2,0')).toBe(true);
    expect(keys.has('0,2')).toBe(true);
    expect(keys.has('1,1')).toBe(true);
  });
});
