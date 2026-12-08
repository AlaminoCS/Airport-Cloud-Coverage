import { Cell } from './cell.js';
import { defaultRandomInt, type RandomIntFn } from './rng.js';

export class ActiveDaysError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'ActiveDaysError';
  }
}

/** Greatest Manhattan distance from volcano to any corner of the N×N grid. */
export function maxManhattanToCorners(volcano: Cell, sideLength: number): number {
  const last = sideLength - 1;
  const corners = [
    Cell.create(0, 0),
    Cell.create(0, last),
    Cell.create(last, 0),
    Cell.create(last, last),
  ];
  return Math.max(...corners.map((c) => volcano.manhattan(c)));
}

/**
 * maxSafe = maxManhattan(volcano → corners) − 1 (D7 / RN-10).
 * Ensures max ash radius (activeDays − 1) never covers every non-volcano cell.
 */
export function computeMaxSafe(volcano: Cell, sideLength: number): number {
  return maxManhattanToCorners(volcano, sideLength) - 1;
}

/**
 * Draws activeDays ∈ [1, maxSafe] with injectable RNG (RN-10).
 */
export function drawActiveDays(
  volcano: Cell,
  sideLength: number,
  randomInt: RandomIntFn = defaultRandomInt,
): number {
  const maxSafe = computeMaxSafe(volcano, sideLength);
  if (maxSafe < 1) {
    throw new ActiveDaysError(
      'Não foi possível sortear a duração ativa do vulcão para este mapa.',
    );
  }
  return randomInt(1, maxSafe);
}

/**
 * True if at least one non-volcano cell stays outside the max ash radius
 * for the given activeDays (radius = max(0, activeDays - 1)).
 */
export function leavesUncoveredCell(
  volcano: Cell,
  sideLength: number,
  activeDays: number,
): boolean {
  const radius = Math.max(0, activeDays - 1);
  const maxM = maxManhattanToCorners(volcano, sideLength);
  return maxM > radius;
}
