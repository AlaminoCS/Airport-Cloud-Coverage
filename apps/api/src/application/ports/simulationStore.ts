import type { Simulation } from '../../domain/simulation.js';

export class SimulationNotFoundError extends Error {
  constructor(id: string) {
    super(`Simulação não encontrada: ${id}`);
    this.name = 'SimulationNotFoundError';
  }
}

export interface SimulationStore {
  save(simulation: Simulation): void;
  get(id: string): Simulation;
  delete(id: string): void;
}
