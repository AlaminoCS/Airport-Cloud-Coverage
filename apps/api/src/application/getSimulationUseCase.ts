import type { Simulation } from '../domain/simulation.js';
import type { SimulationStore } from './ports/simulationStore.js';

export class GetSimulationUseCase {
  constructor(private readonly store: SimulationStore) {}

  execute(id: string): Simulation {
    return this.store.get(id);
  }
}
