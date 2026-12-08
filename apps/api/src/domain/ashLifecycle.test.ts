import { describe, expect, it } from 'vitest';
import { ashCellsForDay } from './ashExpansion.js';
import { ashCellsAtDay } from './ashLifecycle.js';
import { Cell } from './cell.js';

function keys(cells: Cell[]): string[] {
  return cells.map((c) => `${c.row},${c.col}`).sort();
}

describe('ashLifecycle (RF-06, RF-07, D6)', () => {
  const volcano = Cell.create(5, 5);
  const n = 20;

  it.each([
    { day: 0, activeDays: 3, expectEmpty: true },
    { day: 1, activeDays: 3, expectEmpty: true },
    { day: 2, activeDays: 3, expectEmpty: false },
    { day: 3, activeDays: 3, expectEmpty: false },
    { day: 4, activeDays: 3, expectEmpty: false }, // freeze
    { day: 5, activeDays: 3, expectEmpty: true }, // cleared
  ])(
    'day=$day activeDays=$activeDays empty=$expectEmpty',
    ({ day, activeDays, expectEmpty }) => {
      const cells = ashCellsAtDay(volcano, n, day, activeDays);
      if (expectEmpty) {
        expect(cells).toEqual([]);
      } else {
        expect(cells.length).toBeGreaterThan(0);
      }
    },
  );

  it('freezes ashes on activeDays + 1 without expanding', () => {
    const activeDays = 4;
    const lastActive = ashCellsAtDay(volcano, n, activeDays, activeDays);
    const frozen = ashCellsAtDay(volcano, n, activeDays + 1, activeDays);
    expect(keys(frozen)).toEqual(keys(lastActive));
    expect(keys(frozen)).toEqual(keys(ashCellsForDay(volcano, n, activeDays)));
    expect(frozen.length).toBeLessThan(
      ashCellsForDay(volcano, n, activeDays + 1).length,
    );
  });

  it('activeDays = 1: day1 empty, day2 frozen empty, day3 cleared', () => {
    const a = 1;
    expect(ashCellsAtDay(volcano, n, 1, a)).toEqual([]);
    expect(ashCellsAtDay(volcano, n, 2, a)).toEqual([]); // freeze of day1 = still empty
    expect(ashCellsAtDay(volcano, n, 3, a)).toEqual([]);
  });

  it('rejects activeDays < 1', () => {
    expect(() => ashCellsAtDay(volcano, n, 1, 0)).toThrow(/≥ 1/);
  });
});
