import type { ErrorRequestHandler } from 'express';
import { HttpProblemError } from './problemDetails.js';

export const errorMiddleware: ErrorRequestHandler = (err, _req, res, _next) => {
  if (err instanceof HttpProblemError) {
    const problem = err.toProblemDetails();
    res.status(problem.status).type('application/problem+json').json(problem);
    return;
  }

  console.error(err);
  res.status(500).type('application/problem+json').json({
    type: 'https://airport-cloud-coverage/problems/internal',
    title: 'Erro interno',
    status: 500,
    detail: 'Ocorreu um erro inesperado ao processar a requisição.',
  });
};
