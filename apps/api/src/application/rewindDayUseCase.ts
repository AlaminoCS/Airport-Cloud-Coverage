import type { Simulation } from '../domain/simulation.js';
import type { SimulationStore } from './ports/simulationStore.js';

export class RewindDayUseCase {
  constructor(private readonly store: SimulationStore) {}

  execute(id: string): Simulation {
    const simulation = this.store.get(id);
    simulation.rewind();
    this.store.save(simulation);
    return simulation;
  }
}
