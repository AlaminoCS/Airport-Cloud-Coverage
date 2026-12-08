import cors from 'cors';
import express from 'express';
import { AdvanceDayUseCase } from '../../application/advanceDayUseCase.js';
import { CreateSimulationUseCase } from '../../application/createSimulationUseCase.js';
import { GetSimulationUseCase } from '../../application/getSimulationUseCase.js';
import { RestartSimulationUseCase } from '../../application/restartSimulationUseCase.js';
import { RewindDayUseCase } from '../../application/rewindDayUseCase.js';
import { InMemorySimulationStore } from '../persistence/inMemorySimulationStore.js';
import type { SimulationStore } from '../../application/ports/simulationStore.js';
import { errorMiddleware } from './errorMiddleware.js';
import { HttpProblemError } from './problemDetails.js';
import { createSimulationsRouter } from './simulationsRouter.js';

export type CreateAppDeps = {
  store?: SimulationStore;
};

const DEFAULT_WEB_ORIGIN = 'http://localhost:5173';

export function createApp(deps: CreateAppDeps = {}) {
  const store = deps.store ?? new InMemorySimulationStore();
  const createSimulation = new CreateSimulationUseCase(store);
  const getSimulation = new GetSimulationUseCase(store);
  const advanceDay = new AdvanceDayUseCase(store);
  const rewindDay = new RewindDayUseCase(store);
  const restartSimulation = new RestartSimulationUseCase(store);

  const app = express();
  app.use(
    cors({
      origin: process.env.WEB_ORIGIN?.split(',') ?? [
        DEFAULT_WEB_ORIGIN,
        'http://127.0.0.1:5173',
      ],
    }),
  );
  app.use(express.json());

  app.get('/health', (_req, res) => {
    res.status(200).json({ status: 'ok' });
  });

  // Rota dummy de validação (T-08) — mantida até endpoints de domínio cobrirem o contrato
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

  app.use(
    '/api/v1/simulations',
    createSimulationsRouter({
      createSimulation,
      getSimulation,
      advanceDay,
      rewindDay,
      restartSimulation,
    }),
  );

  app.use(errorMiddleware);
  return app;
}
