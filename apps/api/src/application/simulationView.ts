import type { SimulationView } from '@airport-cloud-coverage/contracts';
import type { Simulation } from '../domain/simulation.js';

export type { SimulationView };

/**
 * Public DTO — must never include activeDays (RF-08, RN-09).
 */
export function toSimulationView(simulation: Simulation): SimulationView {
  return {
    id: simulation.id,
    sideLength: simulation.sideLength,
    currentDay: simulation.currentDay,
    status: simulation.status(),
    volcano: simulation.volcano.toJSON(),
    airports: simulation.airports.map((a) => ({
      name: a.name,
      row: a.cell.row,
      col: a.cell.col,
    })),
    ashCells: simulation.ashCells().map((c) => c.toJSON()),
    alerts: simulation.forecast(),
    messages: simulation.messages(),
    controls: simulation.controls(),
  };
}
