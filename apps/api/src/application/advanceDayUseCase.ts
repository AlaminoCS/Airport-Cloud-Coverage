import type { Simulation } from '../domain/simulation.js';
import type { SimulationStore } from './ports/simulationStore.js';

export class AdvanceDayUseCase {
  constructor(private readonly store: SimulationStore) {}

  execute(id: string): Simulation {
    const simulation = this.store.get(id);
    simulation.advance();
    this.store.save(simulation);
    return simulation;
  }
}
