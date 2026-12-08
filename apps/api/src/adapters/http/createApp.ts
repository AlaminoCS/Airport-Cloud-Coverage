import express from 'express';
import { errorMiddleware } from './errorMiddleware.js';
import { HttpProblemError } from './problemDetails.js';

export function createApp() {
  const app = express();
  app.use(express.json());

  app.get('/health', (_req, res) => {
    res.status(200).json({ status: 'ok' });
  });

  // Rota dummy de validação (T-08) — será removida/substituída pelos endpoints de domínio
  app.post('/api/v1/_validation-demo', (req, res, next) => {
    const sideLength = req.body?.sideLength;
    if (typeof sideLength !== 'number' || !Number.isInteger(sideLength)) {
      next(
        new HttpProblemError({
          status: 400,
          detail: 'O lado do mapa deve ser um inteiro entre 20 e 400.',
          errors: [
            {
              field: 'sideLength',
              message: 'Informe um número inteiro válido para o lado do mapa.',
            },
          ],
        }),
      );
      return;
    }
    res.status(200).json({ ok: true });
  });

  app.use(errorMiddleware);
  return app;
}
