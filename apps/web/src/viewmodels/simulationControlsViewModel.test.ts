import { describe, expect, it, vi } from 'vitest';
import { simulationFixture } from '../test/simulationFixture';
import {
  advanceSimulation,
  restartSimulation,
  rewindSimulation,
} from './simulationControlsViewModel';

const DEFAULT_ID = 's1';
const sim = (overrides = {}) =>
  simulationFixture({ id: DEFAULT_ID, ...overrides });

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

  it('blocks advance when canAdvance is false', async () => {
    const advance = vi.fn();
    const next = await advanceSimulation(
      {
        simulation: sim({
          controls: { canAdvance: false, canRewind: true, canRestart: true },
        }),
        loading: false,
        error: null,
      },
      advance,
    );
    expect(advance).not.toHaveBeenCalled();
    expect(next.error).toMatch(/avançar/i);
  });

  it('rewinds successfully via API', async () => {
    const rewind = vi.fn().mockResolvedValue(
      sim({
        currentDay: 0,
        controls: { canAdvance: true, canRewind: false, canRestart: true },
      }),
    );
    const next = await rewindSimulation(
      {
        simulation: sim({
          currentDay: 1,
          controls: { canAdvance: true, canRewind: true, canRestart: true },
        }),
        loading: false,
        error: null,
      },
      rewind,
    );
    expect(rewind).toHaveBeenCalledWith('s1');
    expect(next.simulation.currentDay).toBe(0);
    expect(next.error).toBeNull();
  });

  it('maps rewind API failure', async () => {
    const { ApiError } = await import('../infrastructure/api');
    const rewind = vi.fn().mockRejectedValue(
      new ApiError({
        type: 't',
        title: 'Conflito',
        status: 409,
        detail: 'Não é permitido voltar para antes do Dia 0.',
      }),
    );
    const next = await rewindSimulation(
      {
        simulation: sim({
          currentDay: 1,
          controls: { canAdvance: true, canRewind: true, canRestart: true },
        }),
        loading: false,
        error: null,
      },
      rewind,
    );
    expect(next.error).toMatch(/Dia 0/);

    const rewindGeneric = vi.fn().mockRejectedValue(new Error('network'));
    const generic = await rewindSimulation(
      {
        simulation: sim({
          currentDay: 1,
          controls: { canAdvance: true, canRewind: true, canRestart: true },
        }),
        loading: false,
        error: null,
      },
      rewindGeneric,
    );
    expect(generic.error).toMatch(/Falha ao voltar/);
  });

  it('maps advance generic failure and restart failures', async () => {
    const advance = vi.fn().mockRejectedValue(new Error('network'));
    const advanced = await advanceSimulation(
      { simulation: sim(), loading: false, error: null },
      advance,
    );
    expect(advanced.error).toMatch(/Falha ao avançar/);

    const { ApiError } = await import('../infrastructure/api');
    const advanceApi = vi.fn().mockRejectedValue(
      new ApiError({
        type: 't',
        title: 'Conflito',
        status: 409,
        detail: 'Não é permitido avançar além do fim.',
      }),
    );
    const advancedApi = await advanceSimulation(
      { simulation: sim(), loading: false, error: null },
      advanceApi,
    );
    expect(advancedApi.error).toMatch(/avançar além/);

    const blockedRestart = await restartSimulation({
      simulation: sim({
        controls: { canAdvance: true, canRewind: false, canRestart: false },
      }),
      loading: false,
      error: null,
    });
    expect(blockedRestart.ok).toBe(false);

    const restart = vi.fn().mockRejectedValue(new Error('down'));
    const failed = await restartSimulation(
      { simulation: sim(), loading: false, error: null },
      restart,
    );
    expect(failed.ok).toBe(false);
    expect(failed.error).toMatch(/reiniciar/i);

    const restartApi = vi.fn().mockRejectedValue(
      new ApiError({
        type: 't',
        title: 'Erro',
        status: 500,
        detail: 'Falha ao reiniciar a simulação (API).',
      }),
    );
    const failedApi = await restartSimulation(
      { simulation: sim(), loading: false, error: null },
      restartApi,
    );
    expect(failedApi.error).toMatch(/reiniciar a simulação \(API\)/);
  });
});
