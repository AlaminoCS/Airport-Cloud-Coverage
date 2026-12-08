import { randomUUID } from 'node:crypto';
import { drawActiveDays } from './activeDays.js';
import { placeEntities } from './placementPolicy.js';
import { defaultRandomInt, type RandomIntFn } from './rng.js';
import { parseSideLength } from './sideLength.js';
import { Simulation } from './simulation.js';

/**
 * Creates a Day-0 simulation with placement and hidden activeDays (RF-02).
 */
export function createSimulation(
  sideLengthInput: unknown = undefined,
  randomInt: RandomIntFn = defaultRandomInt,
  id: string = randomUUID(),
): Simulation {
  const sideLength = parseSideLength(sideLengthInput);
  const placement = placeEntities(sideLength, randomInt);
  const activeDays = drawActiveDays(placement.volcano, sideLength, randomInt);
  return Simulation.fromPlacement(id, sideLength, placement, activeDays);
}
