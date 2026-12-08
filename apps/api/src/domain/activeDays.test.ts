import { describe, expect, it } from 'vitest';
import {
  ActiveDaysError,
  computeMaxSafe,
  drawActiveDays,
  leavesUncoveredCell,
  maxManhattanToCorners,
} from './activeDays.js';
import { Cell } from './cell.js';

describe('activeDays (RN-10)', () => {
  const volcanoCorner = Cell.create(0, 0);
  const volcanoNearCenter = Cell.create(10, 10);

  it('maxManhattanToCorners hits farthest corner', () => {
    expect(maxManhattanToCorners(volcanoCorner, 20)).toBe(38); // (19,19)
    expect(maxManhattanToCorners(volcanoNearCenter, 20)).toBe(20); // (0,0) or (19,19)
  });

  it('maxSafe = maxManhattan − 1', () => {
    expect(computeMaxSafe(volcanoCorner, 20)).toBe(37);
    expect(computeMaxSafe(volcanoNearCenter, 20)).toBe(19);
  });

  it('drawActiveDays stays in [1, maxSafe]', () => {
    const maxSafe = computeMaxSafe(volcanoCorner, 20);
    expect(drawActiveDays(volcanoCorner, 20, () => 1)).toBe(1);
    expect(drawActiveDays(volcanoCorner, 20, () => maxSafe)).toBe(maxSafe);
    expect(
      drawActiveDays(volcanoCorner, 20, (min, max) => {
        expect(min).toBe(1);
        expect(max).toBe(maxSafe);
        return 5;
      }),
    ).toBe(5);
  });

  it('drawn value leaves at least one non-volcano cell uncovered at max radius', () => {
    const maxSafe = computeMaxSafe(volcanoNearCenter, 40);
    const maxM = maxManhattanToCorners(volcanoNearCenter, 40);
    for (let d = 1; d <= maxSafe; d += 1) {
      expect(leavesUncoveredCell(volcanoNearCenter, 40, d)).toBe(true);
    }
    // Full cover needs radius ≥ maxM ⇒ activeDays ≥ maxM + 1 = maxSafe + 2
    expect(leavesUncoveredCell(volcanoNearCenter, 40, maxM + 1)).toBe(false);
  });

  it('throws when maxSafe < 1', () => {
    const tiny = Cell.create(0, 0);
    expect(() => drawActiveDays(tiny, 1)).toThrow(ActiveDaysError);
  });
});
