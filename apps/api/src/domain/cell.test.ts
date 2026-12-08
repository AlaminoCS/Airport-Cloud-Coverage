import { describe, expect, it } from 'vitest';
import { Cell, manhattan } from './cell.js';

describe('Cell', () => {
  it('creates immutable cell and compares equality', () => {
    const a = Cell.create(2, 3);
    const b = Cell.create(2, 3);
    const c = Cell.create(2, 4);
    expect(a.equals(b)).toBe(true);
    expect(a.equals(c)).toBe(false);
    expect(a.toJSON()).toEqual({ row: 2, col: 3 });
  });

  it('rejects non-integer and negative coordinates', () => {
    expect(() => Cell.create(1.5, 0)).toThrow(/integers/);
    expect(() => Cell.create(-1, 0)).toThrow(/non-negative/);
  });

  it('computes manhattan distance 0 for same cell', () => {
    const a = Cell.create(5, 5);
    expect(manhattan(a, a)).toBe(0);
  });

  it('computes orthogonal manhattan distance', () => {
    const a = Cell.create(0, 0);
    const b = Cell.create(0, 3);
    expect(manhattan(a, b)).toBe(3);
  });

  it('computes diagonal as manhattan 2', () => {
    const a = Cell.create(0, 0);
    const b = Cell.create(1, 1);
    expect(manhattan(a, b)).toBe(2);
  });

  it('handles extreme corners on a large grid', () => {
    const a = Cell.create(0, 0);
    const b = Cell.create(399, 399);
    expect(manhattan(a, b)).toBe(798);
  });
});
