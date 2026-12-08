export type ProblemFieldError = {
  field: string;
  message: string;
};

export type ProblemDetails = {
  type: string;
  title: string;
  status: number;
  detail: string;
  errors?: ProblemFieldError[];
};

const PROBLEM_BASE = 'https://airport-cloud-coverage/problems';

const titlesByStatus: Record<number, string> = {
  400: 'Dados inválidos',
  404: 'Não encontrado',
  409: 'Conflito de estado',
};

export type BuildProblemDetailsInput = {
  status: 400 | 404 | 409;
  detail: string;
  type?: string;
  title?: string;
  errors?: ProblemFieldError[];
};

export function buildProblemDetails(input: BuildProblemDetailsInput): ProblemDetails {
  const typeSuffix =
    input.status === 400 ? 'validation' : input.status === 409 ? 'conflict' : 'not-found';

  const problem: ProblemDetails = {
    type: input.type ?? `${PROBLEM_BASE}/${typeSuffix}`,
    title: input.title ?? titlesByStatus[input.status] ?? 'Erro',
    status: input.status,
    detail: input.detail,
  };

  if (input.errors && input.errors.length > 0) {
    problem.errors = input.errors;
  }

  return problem;
}

export class HttpProblemError extends Error {
  readonly status: 400 | 404 | 409;
  readonly detail: string;
  readonly errors?: ProblemFieldError[];
  readonly type?: string;
  readonly title?: string;

  constructor(input: BuildProblemDetailsInput) {
    super(input.detail);
    this.name = 'HttpProblemError';
    this.status = input.status;
    this.detail = input.detail;
    this.errors = input.errors;
    this.type = input.type;
    this.title = input.title;
  }

  toProblemDetails(): ProblemDetails {
    return buildProblemDetails({
      status: this.status,
      detail: this.detail,
      errors: this.errors,
      type: this.type,
      title: this.title,
    });
  }
}
