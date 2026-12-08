import { ashCellsForDay } from './ashExpansion.js';
import { Cell } from './cell.js';

/**
 * Ash cells for day `d` given volcano lifecycle (RF-05..07, D6).
 * - d < 1: empty
 * - 1 ≤ d ≤ activeDays: expanding (radius = d − 1)
 * - d === activeDays + 1: frozen at last active day
 * - d ≥ activeDays + 2: dissipated
 */
export function ashCellsAtDay(
  volcano: Cell,
  sideLength: number,
  day: number,
  activeDays: number,
): Cell[] {
  if (activeDays < 1) {
    throw new Error('activeDays must be ≥ 1.');
  }
  if (day < 1) {
    return [];
  }
  if (day <= activeDays) {
    return ashCellsForDay(volcano, sideLength, day);
  }
  if (day === activeDays + 1) {
    return ashCellsForDay(volcano, sideLength, activeDays);
  }
  return [];
}
