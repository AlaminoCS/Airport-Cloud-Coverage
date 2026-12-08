import { afterEach, describe, expect, it, vi } from 'vitest';
import { ApiError } from './problemDetails';
import { simulationApi } from './simulationApi';

const sample = {
  id: '1',
  sideLength: 40,
  currentDay: 0,
  status: 'day0',
  volcano: { row: 0, col: 0 },
  airports: [],
  ashCells: [],
  alerts: [],
  messages: [],
  controls: { canAdvance: true, canRewind: false, canRestart: true },
};

describe('simulationApi', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('create posts JSON and returns DTO', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        status: 201,
        ok: true,
        headers: { get: () => 'application/json' },
        json: async () => sample,
      }),
    );
    const result = await simulationApi.create(40);
    expect(result.id).toBe('1');
    expect(fetch).toHaveBeenCalledWith(
      '/api/v1/simulations',
      expect.objectContaining({ method: 'POST' }),
    );
  });

  it('get/advance/rewind call the right paths', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      status: 200,
      ok: true,
      headers: { get: () => 'application/json' },
      json: async () => sample,
    });
    vi.stubGlobal('fetch', fetchMock);
    await simulationApi.get('abc');
    await simulationApi.advance('abc');
    await simulationApi.rewind('abc');
    expect(fetchMock).toHaveBeenCalledWith(
      '/api/v1/simulations/abc',
      expect.any(Object),
    );
    expect(fetchMock).toHaveBeenCalledWith(
      '/api/v1/simulations/abc/advance',
      expect.objectContaining({ method: 'POST' }),
    );
    expect(fetchMock).toHaveBeenCalledWith(
      '/api/v1/simulations/abc/rewind',
      expect.objectContaining({ method: 'POST' }),
    );
  });

  it('restart returns on 204', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        status: 204,
        ok: true,
        headers: { get: () => null },
      }),
    );
    await expect(simulationApi.restart('x')).resolves.toBeUndefined();
  });

  it('maps problem+json to ApiError', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        status: 400,
        ok: false,
        headers: { get: () => 'application/problem+json' },
        json: async () => ({
          type: 't',
          title: 'Dados inválidos',
          status: 400,
          detail: 'O lado do mapa deve ser um inteiro entre 20 e 400.',
        }),
      }),
    );
    await expect(simulationApi.create(19)).rejects.toBeInstanceOf(ApiError);
  });
});
