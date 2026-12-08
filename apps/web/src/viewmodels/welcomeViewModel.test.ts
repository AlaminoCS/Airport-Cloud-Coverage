import { describe, expect, it, vi } from 'vitest';
import type { SimulationDto } from '../infrastructure/api';
import { ApiError } from '../infrastructure/api';
import {
  createWelcomeState,
  submitWelcome,
  validateSideLengthInput,
} from './welcomeViewModel';

const sample: SimulationDto = {
  id: '1',
  sideLength: 40,
  currentDay: 0,
  status: 'day0',
  volcano: { row: 1, col: 1 },
  airports: [],
  ashCells: [],
  alerts: [],
  messages: [],
  controls: { canAdvance: true, canRewind: false, canRestart: true },
};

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
});
