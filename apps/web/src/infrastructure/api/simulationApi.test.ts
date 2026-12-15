import { afterEach, describe, expect, it, vi } from 'vitest';
import { simulationFixture } from '../../test/simulationFixture';
import { ApiError } from './problemDetails';
import {
  assertSafeSimulationId,
  resolveApiUrl,
  simulationApi,
} from './simulationApi';

const SAMPLE_ID = '550e8400-e29b-41d4-a716-446655440000';
const sample = simulationFixture({ id: SAMPLE_ID });

describe('assertSafeSimulationId', () => {
  it('accepts UUID v4', () => {
    expect(assertSafeSimulationId(SAMPLE_ID)).toBe(SAMPLE_ID);
  });

  it.each([
    '../etc/passwd',
    'abc/../x',
    'id?q=1',
    'id#frag',
    'not-a-uuid',
    '',
    '550e8400-e29b-41d4-a716-446655440000/../admin',
  ])('rejects malicious or invalid id %s', (id) => {
    expect(() => assertSafeSimulationId(id)).toThrow(ApiError);
  });
});

describe('resolveApiUrl', () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it('returns relative path when base URL is empty (same-origin)', () => {
    vi.stubEnv('VITE_API_BASE_URL', '');
    expect(resolveApiUrl('/api/v1/simulations')).toBe('/api/v1/simulations');
  });

  it('builds URL from allowlisted http(s) origin only', () => {
    vi.stubEnv('VITE_API_BASE_URL', 'https://api.example.com/ignored/path');
    expect(resolveApiUrl('/api/v1/simulations')).toBe(
      'https://api.example.com/api/v1/simulations',
    );
  });

  it('rejects non-http schemes', () => {
    vi.stubEnv('VITE_API_BASE_URL', 'javascript:alert(1)');
    expect(() => resolveApiUrl('/api/v1/simulations')).toThrow(ApiError);
  });
});

describe('simulationApi', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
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
    expect(result.id).toBe(SAMPLE_ID);
    expect(fetch).toHaveBeenCalledWith(
      '/api/v1/simulations',
      expect.objectContaining({ method: 'POST' }),
    );
  });

  it('create without sideLength sends empty body object', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      status: 201,
      ok: true,
      headers: { get: () => 'application/json' },
      json: async () => sample,
    });
    vi.stubGlobal('fetch', fetchMock);
    await simulationApi.create();
    expect(fetchMock).toHaveBeenCalledWith(
      '/api/v1/simulations',
      expect.objectContaining({ body: '{}' }),
    );
  });

  it('ok response without content-type returns undefined payload', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        status: 200,
        ok: true,
        headers: { get: () => null },
      }),
    );
    await expect(simulationApi.get(SAMPLE_ID)).resolves.toBeUndefined();
  });

  it('get/advance/rewind encode UUID in fixed paths', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      status: 200,
      ok: true,
      headers: { get: () => 'application/json' },
      json: async () => sample,
    });
    vi.stubGlobal('fetch', fetchMock);
    await simulationApi.get(SAMPLE_ID);
    await simulationApi.advance(SAMPLE_ID);
    await simulationApi.rewind(SAMPLE_ID);
    expect(fetchMock).toHaveBeenCalledWith(
      `/api/v1/simulations/${SAMPLE_ID}`,
      expect.any(Object),
    );
    expect(fetchMock).toHaveBeenCalledWith(
      `/api/v1/simulations/${SAMPLE_ID}/advance`,
      expect.objectContaining({ method: 'POST' }),
    );
    expect(fetchMock).toHaveBeenCalledWith(
      `/api/v1/simulations/${SAMPLE_ID}/rewind`,
      expect.objectContaining({ method: 'POST' }),
    );
  });

  it('rejects traversal ids before fetch', async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal('fetch', fetchMock);
    await expect(simulationApi.get('../admin')).rejects.toBeInstanceOf(ApiError);
    await expect(simulationApi.advance('x?y=1')).rejects.toBeInstanceOf(ApiError);
    expect(fetchMock).not.toHaveBeenCalled();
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
    await expect(simulationApi.restart(SAMPLE_ID)).resolves.toBeUndefined();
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

  it('uses allowlisted absolute URL when VITE_API_BASE_URL is set', async () => {
    vi.stubEnv('VITE_API_BASE_URL', 'https://api.example.com');
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        status: 200,
        ok: true,
        headers: { get: () => 'application/json' },
        json: async () => sample,
      }),
    );
    await simulationApi.get(SAMPLE_ID);
    expect(fetch).toHaveBeenCalledWith(
      `https://api.example.com/api/v1/simulations/${SAMPLE_ID}`,
      expect.any(Object),
    );
  });

  it('rejects invalid path and malformed/invalid base URL', () => {
    expect(() => resolveApiUrl('api/v1/simulations')).toThrow(ApiError);
    vi.stubEnv('VITE_API_BASE_URL', 'not a url');
    expect(() => resolveApiUrl('/api/v1/simulations')).toThrow(ApiError);
  });

  it('maps non-ProblemDetails errors and supports E2E activeDays', async () => {
    vi.stubEnv('VITE_E2E', 'true');
    const fetchMock = vi.fn().mockResolvedValue({
      status: 500,
      ok: false,
      headers: { get: () => 'text/plain' },
      json: async () => ({}),
    });
    vi.stubGlobal('fetch', fetchMock);
    await expect(simulationApi.create(20, { activeDays: 5 })).rejects.toBeInstanceOf(
      ApiError,
    );
    expect(fetchMock).toHaveBeenCalledWith(
      '/api/v1/simulations',
      expect.objectContaining({
        body: JSON.stringify({ sideLength: 20, activeDays: 5 }),
      }),
    );
  });

  it('rejects invalid id on rewind/restart before fetch', async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal('fetch', fetchMock);
    await expect(simulationApi.rewind('bad')).rejects.toBeInstanceOf(ApiError);
    await expect(simulationApi.restart('bad')).rejects.toBeInstanceOf(ApiError);
    expect(fetchMock).not.toHaveBeenCalled();
  });
});
