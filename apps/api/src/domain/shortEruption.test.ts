import { describe, expect, it } from 'vitest';
import { Cell } from './cell.js';
import { Simulation } from './simulation.js';
import type { AirportPlacement } from './alertForecast.js';

/**
 * Spec edge: short eruption — ash freezes/dissipates without hitting airports.
 */
describe('short eruption edge (T-38)', () => {
  const airports: AirportPlacement[] = [
    {
      name: 'Aeroporto Internacional de São Paulo-Guarulhos',
      cell: Cell.create(0, 10),
    },
    {
      name: 'Aeroporto de Congonhas',
      cell: Cell.create(10, 0),
    },
    {
      name: 'Aeroporto Internacional do Galeão',
      cell: Cell.create(15, 15),
    },
  ];

  it('activeDays=1: erupting day1 no ash, then freeze empty, then cleared', () => {
    const sim = Simulation.create({
      id: 'short-1',
      sideLength: 20,
      currentDay: 0,
      activeDays: 1,
      volcano: Cell.create(0, 0),
      airports,
    });

    sim.advance(); // day 1 erupting
    expect(sim.status()).toBe('erupting');
    expect(sim.ashCells()).toEqual([]);
    expect(sim.forecast()).toHaveLength(3);
    expect(sim.messages().join(' ')).toMatch(/erupção/i);

    sim.advance(); // day 2 activityEnded — freeze of day1 = still empty
    expect(sim.status()).toBe('activityEnded');
    expect(sim.ashCells()).toEqual([]);
    for (const alert of sim.forecast()) {
      expect(alert).toHaveProperty('outcome', 'notAffected');
      expect(alert).not.toHaveProperty('daysUntilAffected');
    }
    expect(sim.messages().join(' ')).toMatch(/encerrou/i);

    sim.advance(); // day 3 cleared
    expect(sim.status()).toBe('cleared');
    expect(sim.ashCells()).toEqual([]);
    expect(sim.messages().join(' ')).toMatch(/voos estão novamente liberados/);
    expect(sim.controls().canAdvance).toBe(false);
  });
});
