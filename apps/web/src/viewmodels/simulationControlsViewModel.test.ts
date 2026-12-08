import { describe, expect, it, vi } from 'vitest';
import type { SimulationDto } from '../infrastructure/api';
import {
  advanceSimulation,
  restartSimulation,
  rewindSimulation,
} from './simulationControlsViewModel';

function sim(overrides: Partial<SimulationDto> = {}): SimulationDto {
  return {
    id: 's1',
    sideLength: 20,
    currentDay: 0,
    status: 'day0',
    volcano: { row: 0, col: 0 },
    airports: [],
    ashCells: [],
    alerts: [],
    messages: [],
    controls: { canAdvance: true, canRewind: false, canRestart: true },
    ...overrides,
  };
}

describe('simulationControlsViewModel', () => {
  it('blocks rewind on day 0 without calling API', async () => {
    const rewind = vi.fn();
    const next = await rewindSimulation(
      { simulation: sim(), loading: false, error: null },
      rewind,
    );
    expect(rewind).not.toHaveBeenCalled();
    expect(next.error).toMatch(/Dia 0/);
  });

  it('advances via API and updates state', async () => {
    const advance = vi.fn().mockResolvedValue(
      sim({
        currentDay: 1,
        status: 'erupting',
        controls: { canAdvance: true, canRewind: true, canRestart: true },
      }),
    );
    const next = await advanceSimulation(
      { simulation: sim(), loading: false, error: null },
      advance,
    );
    expect(advance).toHaveBeenCalledWith('s1');
    expect(next.simulation.currentDay).toBe(1);
    expect(next.error).toBeNull();
  });

  it('restarts via API', async () => {
    const restart = vi.fn().mockResolvedValue(undefined);
    const result = await restartSimulation(
      { simulation: sim(), loading: false, error: null },
      restart,
    );
    expect(restart).toHaveBeenCalledWith('s1');
    expect(result.ok).toBe(true);
  });
});
