import { Cell } from './cell.js';

/**
 * Ash radius for day `d` while the volcano is expanding: max(0, d - 1).
 * Dia 0 / Dia 1 → 0; Dia 2 → 1; Dia 3 → 2 (RF-04, RF-05, RN-06).
 */
export function ashRadius(day: number): number {
  return Math.max(0, day - 1);
}

/**
 * Cells covered by ash for a given day while erupting/expanding.
 * Volcano cell is never included. Only orthognal Manhattan rings within bounds.
 */
export function ashCellsForDay(
  volcano: Cell,
  sideLength: number,
  day: number,
): Cell[] {
  const radius = ashRadius(day);
  if (radius === 0) return [];

  const cells: Cell[] = [];
  for (let row = 0; row < sideLength; row += 1) {
    for (let col = 0; col < sideLength; col += 1) {
      const distance = Math.abs(row - volcano.row) + Math.abs(col - volcano.col);
      if (distance > 0 && distance <= radius) {
        cells.push(Cell.create(row, col));
      }
    }
  }
  return cells;
}

export function cellKey(cell: Cell): string {
  return `${cell.row},${cell.col}`;
}
