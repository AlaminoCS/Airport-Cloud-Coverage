import { describe, expect, it } from 'vitest';
import { buildProblemDetails, HttpProblemError } from './problemDetails.js';

describe('buildProblemDetails', () => {
  it('builds validation problem with PT-BR fields', () => {
    const problem = buildProblemDetails({
      status: 400,
      detail: 'O lado do mapa deve ser um inteiro entre 20 e 400.',
      errors: [{ field: 'sideLength', message: 'Valor inválido.' }],
    });

    expect(problem.type).toContain('/validation');
    expect(problem.title).toBe('Dados inválidos');
    expect(problem.status).toBe(400);
    expect(problem.detail).toMatch(/inteiro entre 20 e 400/);
    expect(problem.errors?.[0]?.field).toBe('sideLength');
  });

  it('builds conflict problem for illegal state transition', () => {
    const problem = buildProblemDetails({
      status: 409,
      detail: 'Não é permitido avançar além do fim da simulação.',
    });

    expect(problem.type).toContain('/conflict');
    expect(problem.title).toBe('Conflito de estado');
    expect(problem.status).toBe(409);
  });

  it('falls back to Erro when status is outside the title map', () => {
    const problem = buildProblemDetails({
      status: 418 as 400,
      detail: 'teapot',
    });
    expect(problem.title).toBe('Erro');
    expect(problem.status).toBe(418);
  });

  it('honors explicit title override', () => {
    const problem = buildProblemDetails({
      status: 404,
      detail: 'z',
      title: 'Título custom',
    });
    expect(problem.title).toBe('Título custom');
  });
});

describe('HttpProblemError', () => {
  it('serializes to ProblemDetails', () => {
    const error = new HttpProblemError({
      status: 400,
      detail: 'Dados inválidos na requisição.',
    });
    expect(error.toProblemDetails().status).toBe(400);
  });
});
