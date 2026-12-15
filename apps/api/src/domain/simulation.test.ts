import { describe, expect, it } from 'vitest';
import { Cell } from './cell.js';
import { Simulation, SimulationError } from './simulation.js';
import type { AirportPlacement } from './alertForecast.js';

const airports: AirportPlacement[] = [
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
];

function makeSim(activeDays = 3, day = 0): Simulation {
  return Simulation.create({
    id: 'sim-1',
    sideLength: 20,
    currentDay: day,
    activeDays,
    volcano: Cell.create(0, 0),
    airports,
  });
}

describe('Simulation (RN-01, RN-02)', () => {
  it('starts at day 0 with rewind blocked and advance allowed', () => {
    const sim = makeSim();
    expect(sim.currentDay).toBe(0);
    expect(sim.status()).toBe('day0');
    expect(sim.controls()).toEqual({
      canAdvance: true,
      canRewind: false,
      canRestart: true,
    });
    expect(sim.messages()).toEqual([]);
    expect(sim.forecast()).toEqual([]);
    expect(sim.ashCells()).toEqual([]);
  });

  it('does not rewind before day 0', () => {
    const sim = makeSim();
    expect(() => sim.rewind()).toThrow(SimulationError);
    expect(() => sim.rewind()).toThrow(/Dia 0/);
  });

  it('advances through status transitions until cleared', () => {
    const sim = makeSim(2);
    sim.advance();
    expect(sim.currentDay).toBe(1);
    expect(sim.status()).toBe('erupting');
    expect(sim.messages()[0]).toMatch(/erupção/i);

    sim.advance(); // day 2 = last active
    expect(sim.status()).toBe('erupting');

    sim.advance(); // day 3 = activityEnded
    expect(sim.status()).toBe('activityEnded');
    expect(sim.messages()[0]).toMatch(/encerrou/i);
    expect(sim.ashCells()).toEqual(sim.ashCells()); // freeze stable

    sim.advance(); // day 4 = cleared
    expect(sim.status()).toBe('cleared');
    expect(sim.messages()[0]).toMatch(/voos estão novamente liberados/);
    expect(sim.ashCells()).toEqual([]);
    expect(sim.controls().canAdvance).toBe(false);
  });

  it('does not advance past cleared', () => {
    const sim = makeSim(1, 3); // maxDay = 3
    expect(sim.status()).toBe('cleared');
    expect(() => sim.advance()).toThrow(SimulationError);
  });

  it('rewind restores previous day', () => {
    const sim = makeSim(3);
    sim.advance();
    sim.advance();
    sim.rewind();
    expect(sim.currentDay).toBe(1);
    expect(sim.controls().canRewind).toBe(true);
  });

  it('keeps activeDays on the entity for domain logic', () => {
    const sim = makeSim(4);
    expect(sim.activeDays).toBe(4);
    expect(sim.maxDay).toBe(6);
  });

  it('rejects activeDays < 1 and currentDay out of bounds', () => {
    expect(() =>
      Simulation.create({
        id: 'bad',
        sideLength: 20,
        currentDay: 0,
        activeDays: 0,
        volcano: Cell.create(0, 0),
        airports,
      }),
    ).toThrow(/activeDays/);

    expect(() =>
      Simulation.create({
        id: 'bad-day',
        sideLength: 20,
        currentDay: 10,
        activeDays: 1,
        volcano: Cell.create(0, 0),
        airports,
      }),
    ).toThrow(/currentDay/);
  });
});
