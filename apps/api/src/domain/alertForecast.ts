import type { AirportName } from './airports.js';
import { ashRadius } from './ashExpansion.js';
import { ashCellsAtDay } from './ashLifecycle.js';
import { Cell } from './cell.js';
import type { SimulationStatus } from './simulationStatus.js';

export type AirportPlacement = {
  name: AirportName;
  cell: Cell;
};

export type EruptingAlert = {
  airport: AirportName;
  daysUntilAffected: number;
  affected: boolean;
};

export type PostActivityAlert = {
  airport: AirportName;
  outcome: 'affected' | 'notAffected';
};

export type Alert = EruptingAlert | PostActivityAlert;

export function deriveStatus(currentDay: number, activeDays: number): SimulationStatus {
  if (currentDay <= 0) return 'day0';
  if (currentDay <= activeDays) return 'erupting';
  if (currentDay === activeDays + 1) return 'activityEnded';
  return 'cleared';
}

/**
 * Preventive geometric alerts (RF-03, RN-07, RN-09).
 * Independent of activeDays while erupting; post-end uses real ash / history.
 */
export function forecastAlerts(
  status: SimulationStatus,
  currentDay: number,
  activeDays: number,
  volcano: Cell,
  airports: AirportPlacement[],
  sideLength: number,
): Alert[] {
  if (status === 'day0' || currentDay === 0) {
    return [];
  }

  if (status === 'erupting') {
    const ashKeys = new Set(
      ashCellsAtDay(volcano, sideLength, currentDay, activeDays).map(
        (c) => `${c.row},${c.col}`,
      ),
    );
    return airports.map((a) => {
      const dayAffected = a.cell.manhattan(volcano) + 1;
      return {
        airport: a.name,
        daysUntilAffected: Math.max(0, dayAffected - currentDay),
        affected: ashKeys.has(`${a.cell.row},${a.cell.col}`),
      };
    });
  }

  // activityEnded / cleared — no countdown
  return airports.map((a) => ({
    airport: a.name,
    outcome: wasAffected(a.cell, volcano, activeDays) ? 'affected' : 'notAffected',
  }));
}

/** Cloud reaches airport when radius ≥ manhattan ⇒ day ≥ manhattan + 1 while still expanding. */
function wasAffected(airport: Cell, volcano: Cell, activeDays: number): boolean {
  const distance = airport.manhattan(volcano);
  return distance > 0 && distance <= ashRadius(activeDays);
}
