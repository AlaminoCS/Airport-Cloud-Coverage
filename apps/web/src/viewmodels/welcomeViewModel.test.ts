import { describe, expect, it, vi } from 'vitest';
import { ApiError } from '../infrastructure/api';
import { simulationFixture } from '../test/simulationFixture';
import {
  createWelcomeState,
  submitWelcome,
  validateSideLengthInput,
} from './welcomeViewModel';

const sample = simulationFixture({
  id: '1',
  volcano: { row: 1, col: 1 },
});

describe('welcomeViewModel (RF-01)', () => {
  it('validates side length bounds', () => {
    expect(validateSideLengthInput('40')).toBeNull();
    expect(validateSideLengthInput('')).toMatch(/Informe/);
    expect(validateSideLengthInput('19')).toMatch(/20 e 400/);
    expect(validateSideLengthInput('401')).toMatch(/20 e 400/);
    expect(validateSideLengthInput('40.5')).toMatch(/inteiro/);
  });

  it('returns validation error without calling create', async () => {
    const create = vi.fn();
    const next = await submitWelcome(
      { ...createWelcomeState(), sideLengthInput: '19' },
      create,
    );
    expect(create).not.toHaveBeenCalled();
    expect(next.error).toMatch(/20 e 400/);
  });

  it('maps ApiError to PT-BR message', async () => {
    const create = vi.fn().mockRejectedValue(
      new ApiError({
        type: 't',
        title: 'Dados inválidos',
        status: 400,
        detail: 'O lado do mapa deve ser um inteiro entre 20 e 400.',
      }),
    );
    const next = await submitWelcome(
      { ...createWelcomeState(), sideLengthInput: '20' },
      create,
    );
    expect(next.error).toMatch(/20 e 400/);
    expect(next.simulation).toBeNull();
  });

  it('stores simulation on success', async () => {
    const create = vi.fn().mockResolvedValue(sample);
    const next = await submitWelcome(createWelcomeState(), create);
    expect(next.simulation?.id).toBe('1');
    expect(next.error).toBeNull();
  });

  it('passes E2E activeDays seed and maps generic failures', async () => {
    vi.stubEnv('VITE_E2E', 'true');
    const create = vi.fn().mockResolvedValue(sample);
    await submitWelcome(createWelcomeState(), create);
    expect(create).toHaveBeenCalledWith(40, { activeDays: 5 });

    const failing = vi.fn().mockRejectedValue(new Error('network'));
    const next = await submitWelcome(createWelcomeState(), failing);
    expect(next.error).toMatch(/Não foi possível criar/);
    vi.unstubAllEnvs();
  });
});
