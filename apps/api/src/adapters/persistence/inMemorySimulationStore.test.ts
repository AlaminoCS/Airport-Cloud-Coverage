import { describe, expect, it } from 'vitest';
import { SimulationNotFoundError } from '../../application/ports/simulationStore.js';
import { Cell } from '../../domain/cell.js';
import { Simulation } from '../../domain/simulation.js';
import { InMemorySimulationStore } from './inMemorySimulationStore.js';

function sample(id = 's1'): Simulation {
  return Simulation.create({
    id,
    sideLength: 20,
    currentDay: 0,
    activeDays: 2,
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

describe('InMemorySimulationStore (T-21)', () => {
  it('get after save returns the same instance', () => {
    const store = new InMemorySimulationStore();
    const sim = sample();
    store.save(sim);
    expect(store.get(sim.id)).toBe(sim);
  });

  it('get missing id throws SimulationNotFoundError', () => {
    const store = new InMemorySimulationStore();
    expect(() => store.get('missing')).toThrow(SimulationNotFoundError);
    expect(() => store.get('missing')).toThrow(/não encontrada/);
  });

  it('delete removes and subsequent get fails', () => {
    const store = new InMemorySimulationStore();
    const sim = sample('del');
    store.save(sim);
    store.delete('del');
    expect(() => store.get('del')).toThrow(SimulationNotFoundError);
  });

  it('delete missing throws', () => {
    const store = new InMemorySimulationStore();
    expect(() => store.delete('x')).toThrow(SimulationNotFoundError);
  });
});
