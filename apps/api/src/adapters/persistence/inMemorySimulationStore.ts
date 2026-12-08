import {
  SimulationNotFoundError,
  type SimulationStore,
} from '../../application/ports/simulationStore.js';
import type { Simulation } from '../../domain/simulation.js';

export class InMemorySimulationStore implements SimulationStore {
  private readonly byId = new Map<string, Simulation>();

  save(simulation: Simulation): void {
    this.byId.set(simulation.id, simulation);
  }

  get(id: string): Simulation {
    const found = this.byId.get(id);
    if (!found) {
      throw new SimulationNotFoundError(id);
    }
    return found;
  }

  delete(id: string): void {
    if (!this.byId.has(id)) {
      throw new SimulationNotFoundError(id);
    }
    this.byId.delete(id);
  }
}
