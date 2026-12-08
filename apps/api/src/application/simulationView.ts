import type { Alert } from '../domain/alertForecast.js';
import type { Simulation } from '../domain/simulation.js';
import type { SimulationStatus } from '../domain/simulationStatus.js';

export type SimulationView = {
  id: string;
  sideLength: number;
  currentDay: number;
  status: SimulationStatus;
  volcano: { row: number; col: number };
  airports: Array<{ name: string; row: number; col: number }>;
  ashCells: Array<{ row: number; col: number }>;
  alerts: Alert[];
  messages: string[];
  controls: {
    canAdvance: boolean;
    canRewind: boolean;
    canRestart: boolean;
  };
};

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
