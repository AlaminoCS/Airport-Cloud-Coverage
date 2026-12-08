import { createSimulation } from '../domain/createSimulation.js';
import type { RandomIntFn } from '../domain/rng.js';
import type { Simulation } from '../domain/simulation.js';
import type { SimulationStore } from './ports/simulationStore.js';

export class CreateSimulationUseCase {
  constructor(
    private readonly store: SimulationStore,
    private readonly randomInt?: RandomIntFn,
  ) {}

  execute(sideLength?: unknown): Simulation {
    const simulation = createSimulation(sideLength, this.randomInt);
    this.store.save(simulation);
    return simulation;
  }
}
