import { describe, expect, it } from 'vitest';
import { InMemorySimulationStore } from '../adapters/persistence/inMemorySimulationStore.js';
import { SimulationError } from '../domain/simulation.js';
import type { RandomIntFn } from '../domain/rng.js';
import { AdvanceDayUseCase } from './advanceDayUseCase.js';
import { CreateSimulationUseCase } from './createSimulationUseCase.js';
import { GetSimulationUseCase } from './getSimulationUseCase.js';
import { RestartSimulationUseCase } from './restartSimulationUseCase.js';
import { RewindDayUseCase } from './rewindDayUseCase.js';
import { SimulationNotFoundError } from './ports/simulationStore.js';

function seq(values: number[]): RandomIntFn {
  let i = 0;
  return () => {
    const v = values[i];
    i += 1;
    if (v === undefined) throw new Error(`RNG exhausted at ${i}`);
    return v;
  };
}

describe('simulation use cases (T-22)', () => {
  const rng = () => seq([0, 0, 0, 3, 5, 5, 10, 10, 2]);

  it('create + get round-trip', () => {
    const store = new InMemorySimulationStore();
    const created = new CreateSimulationUseCase(store, rng()).execute(20);
    const got = new GetSimulationUseCase(store).execute(created.id);
    expect(got.id).toBe(created.id);
    expect(got.currentDay).toBe(0);
  });

  it('advance and rewind respect guards', () => {
    const store = new InMemorySimulationStore();
    const sim = new CreateSimulationUseCase(store, rng()).execute(20);
    const advance = new AdvanceDayUseCase(store);
    const rewind = new RewindDayUseCase(store);

    expect(() => rewind.execute(sim.id)).toThrow(SimulationError);

    advance.execute(sim.id);
    expect(store.get(sim.id).currentDay).toBe(1);
    rewind.execute(sim.id);
    expect(store.get(sim.id).currentDay).toBe(0);

    while (store.get(sim.id).controls().canAdvance) {
      advance.execute(sim.id);
    }
    expect(() => advance.execute(sim.id)).toThrow(SimulationError);
  });

  it('restart deletes the session', () => {
    const store = new InMemorySimulationStore();
    const sim = new CreateSimulationUseCase(store, rng()).execute(20);
    new RestartSimulationUseCase(store).execute(sim.id);
    expect(() => new GetSimulationUseCase(store).execute(sim.id)).toThrow(
      SimulationNotFoundError,
    );
  });
});
