import { describe, expect, it } from 'vitest';
import { Cell } from '../domain/cell.js';
import { Simulation } from '../domain/simulation.js';
import { toSimulationView } from './simulationView.js';

function makeSim(day = 0, activeDays = 3): Simulation {
  return Simulation.create({
    id: 'view-1',
    sideLength: 20,
    currentDay: day,
    activeDays,
    volcano: Cell.create(0, 0),
    airports: [
      {
        name: 'Aeroporto Internacional de São Paulo-Guarulhos',
        cell: Cell.create(0, 3),
      },
      {
        name: 'Aeroporto de Congonhas',
        cell: Cell.create(5, 5),
      },
      {
        name: 'Aeroporto Internacional do Galeão',
        cell: Cell.create(10, 10),
      },
    ],
  });
}

describe('toSimulationView (RF-08, RN-09)', () => {
  it('day 0 shape without welcome messages or alerts', () => {
    const view = toSimulationView(makeSim(0));
    expect(view.status).toBe('day0');
    expect(view.alerts).toEqual([]);
    expect(view.messages).toEqual([]);
    expect(view.ashCells).toEqual([]);
    expect(view.controls).toEqual({
      canAdvance: true,
      canRewind: false,
      canRestart: true,
    });
  });

  it('never exposes activeDays in JSON', () => {
    const view = toSimulationView(makeSim(1, 5));
    const json = JSON.stringify(view);
    expect(json).not.toContain('activeDays');
    expect(view).not.toHaveProperty('activeDays');
  });

  it('post-end alerts use outcome without daysUntil', () => {
    const view = toSimulationView(makeSim(3, 2)); // activityEnded = activeDays + 1
    expect(view.status).toBe('activityEnded');
    for (const alert of view.alerts) {
      expect(alert).toHaveProperty('outcome');
      expect(alert).not.toHaveProperty('daysUntilAffected');
    }
  });

  it('ashCells is a compact list of cells', () => {
    const view = toSimulationView(makeSim(2, 5));
    expect(Array.isArray(view.ashCells)).toBe(true);
    for (const cell of view.ashCells) {
      expect(cell).toEqual(
        expect.objectContaining({ row: expect.any(Number), col: expect.any(Number) }),
      );
    }
  });
});
