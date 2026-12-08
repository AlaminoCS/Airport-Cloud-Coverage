import { Router } from 'express';
import type { CreateSimulationUseCase } from '../../application/createSimulationUseCase.js';
import { toSimulationView } from '../../application/simulationView.js';
import { SideLengthError } from '../../domain/sideLength.js';
import { HttpProblemError } from './problemDetails.js';

export type SimulationsRouterDeps = {
  createSimulation: CreateSimulationUseCase;
};

export function createSimulationsRouter(deps: SimulationsRouterDeps): Router {
  const router = Router();

  router.post('/', (req, res, next) => {
    try {
      const sideLength =
        req.body === undefined || req.body === null || Object.keys(req.body).length === 0
          ? undefined
          : req.body.sideLength;
      const simulation = deps.createSimulation.execute(sideLength);
      res.status(201).json(toSimulationView(simulation));
    } catch (err) {
      if (err instanceof SideLengthError) {
        next(
          new HttpProblemError({
            status: 400,
            detail: err.message,
            errors: [
              {
                field: 'sideLength',
                message: err.message,
              },
            ],
          }),
        );
        return;
      }
      next(err);
    }
  });

  return router;
}
