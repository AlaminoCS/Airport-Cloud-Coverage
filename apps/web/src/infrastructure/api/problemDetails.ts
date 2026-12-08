import type { ProblemDetailsDto } from './types';

export class ApiError extends Error {
  readonly status: number;
  readonly problem: ProblemDetailsDto;

  constructor(problem: ProblemDetailsDto) {
    super(messageFromProblem(problem));
    this.name = 'ApiError';
    this.status = problem.status;
    this.problem = problem;
  }
}

export function messageFromProblem(problem: ProblemDetailsDto): string {
  const fieldMessage = problem.errors?.[0]?.message;
  if (fieldMessage) return fieldMessage;
  if (problem.detail) return problem.detail;
  return problem.title || 'Ocorreu um erro ao comunicar com a API.';
}

export function isProblemDetails(value: unknown): value is ProblemDetailsDto {
  if (!value || typeof value !== 'object') return false;
  const v = value as Record<string, unknown>;
  return (
    typeof v.type === 'string' &&
    typeof v.title === 'string' &&
    typeof v.status === 'number' &&
    typeof v.detail === 'string'
  );
}
