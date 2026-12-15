import { describe, expect, it } from 'vitest';
import {
  ApiError,
  isProblemDetails,
  messageFromProblem,
} from './problemDetails';

describe('problemDetails parser (T-30)', () => {
  it('prefers field error message in PT-BR', () => {
    expect(
      messageFromProblem({
        type: 'https://example/validation',
        title: 'Dados inválidos',
        status: 400,
        detail: 'O lado do mapa deve ser um inteiro entre 20 e 400.',
        errors: [
          {
            field: 'sideLength',
            message: 'Informe um número inteiro válido para o lado do mapa.',
          },
        ],
      }),
    ).toBe('Informe um número inteiro válido para o lado do mapa.');
  });

  it('falls back to detail then title then default', () => {
    expect(
      messageFromProblem({
        type: 't',
        title: 'Não encontrado',
        status: 404,
        detail: 'Simulação não encontrada: x',
      }),
    ).toBe('Simulação não encontrada: x');
    expect(
      messageFromProblem({
        type: 't',
        title: 'Erro genérico',
        status: 500,
        detail: '',
      }),
    ).toBe('Erro genérico');
    expect(
      messageFromProblem({
        type: 't',
        title: '',
        status: 500,
        detail: '',
      }),
    ).toMatch(/comunicar com a API/);
  });

  it('ApiError exposes status and message', () => {
    const err = new ApiError({
      type: 't',
      title: 'Conflito',
      status: 409,
      detail: 'Não é permitido voltar para antes do Dia 0.',
    });
    expect(err.status).toBe(409);
    expect(err.message).toMatch(/Dia 0/);
  });

  it('isProblemDetails validates shape', () => {
    expect(isProblemDetails({ type: 'a', title: 'b', status: 400, detail: 'c' })).toBe(
      true,
    );
    expect(isProblemDetails({ status: 400 })).toBe(false);
  });
});
