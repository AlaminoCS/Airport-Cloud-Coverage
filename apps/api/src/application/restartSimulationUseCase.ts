import type { SimulationStore } from './ports/simulationStore.js';

export class RestartSimulationUseCase {
  constructor(private readonly store: SimulationStore) {}

  execute(id: string): void {
    this.store.delete(id);
  }
}
