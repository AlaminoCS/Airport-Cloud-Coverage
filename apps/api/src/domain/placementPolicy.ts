import { AIRPORT_NAMES, type AirportName } from './airports.js';
import { Cell } from './cell.js';
import { defaultRandomInt, type RandomIntFn } from './rng.js';

export type Placement = {
  volcano: Cell;
  airports: Array<{ name: AirportName; cell: Cell }>;
};

export class PlacementError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'PlacementError';
  }
}

const MIN_MANHATTAN = 3;
const DEFAULT_ATTEMPTS = 10_000;

export function placeEntities(
  sideLength: number,
  randomInt: RandomIntFn = defaultRandomInt,
  maxAttempts: number = DEFAULT_ATTEMPTS,
): Placement {
  if (!Number.isInteger(sideLength) || sideLength < 1) {
    throw new PlacementError('sideLength must be a positive integer.');
  }

  for (let attempt = 0; attempt < maxAttempts; attempt += 1) {
    const volcano = randomCell(sideLength, randomInt);
    const airports: Placement['airports'] = [];
    const occupied = new Set<string>([key(volcano)]);
    let failed = false;

    for (const name of AIRPORT_NAMES) {
      let placed: Cell | null = null;
      for (let inner = 0; inner < maxAttempts; inner += 1) {
        const candidate = randomCell(sideLength, randomInt);
        const id = key(candidate);
        if (occupied.has(id)) continue;
        if (candidate.manhattan(volcano) < MIN_MANHATTAN) continue;
        placed = candidate;
        occupied.add(id);
        break;
      }
      if (!placed) {
        failed = true;
        break;
      }
      airports.push({ name, cell: placed });
    }

    if (!failed && airports.length === AIRPORT_NAMES.length) {
      return { volcano, airports };
    }
  }

  throw new PlacementError(
    'Não foi possível posicionar aeroportos e vulcão respeitando as restrições.',
  );
}

function randomCell(sideLength: number, randomInt: RandomIntFn): Cell {
  return Cell.create(randomInt(0, sideLength - 1), randomInt(0, sideLength - 1));
}

function key(cell: Cell): string {
  return `${cell.row},${cell.col}`;
}
