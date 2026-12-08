import { Router } from 'express';
import type { AdvanceDayUseCase } from '../../application/advanceDayUseCase.js';
import type { CreateSimulationUseCase } from '../../application/createSimulationUseCase.js';
import type { GetSimulationUseCase } from '../../application/getSimulationUseCase.js';
import type { RestartSimulationUseCase } from '../../application/restartSimulationUseCase.js';
import type { RewindDayUseCase } from '../../application/rewindDayUseCase.js';
import { SimulationNotFoundError } from '../../application/ports/simulationStore.js';
import { toSimulationView } from '../../application/simulationView.js';
import { SideLengthError } from '../../domain/sideLength.js';
import { SimulationError } from '../../domain/simulation.js';
import { HttpProblemError } from './problemDetails.js';

export type SimulationsRouterDeps = {
  createSimulation: CreateSimulationUseCase;
  getSimulation: GetSimulationUseCase;
  advanceDay: AdvanceDayUseCase;
  rewindDay: RewindDayUseCase;
  restartSimulation: RestartSimulationUseCase;
};

export function createSimulationsRouter(deps: SimulationsRouterDeps): Router {
  const router = Router();

  router.post('/', (req, res, next) => {
    try {
      const body = req.body ?? {};
      const sideLength =
        Object.keys(body).length === 0 || body.sideLength === undefined
          ? undefined
          : body.sideLength;

      const testOptions =
        process.env.NODE_ENV === 'test' && typeof body.activeDays === 'number'
          ? { activeDays: body.activeDays }
          : {};

      const simulation = deps.createSimulation.execute(sideLength, testOptions);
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

  router.get('/:id', (req, res, next) => {
    try {
      const simulation = deps.getSimulation.execute(req.params.id);
      res.status(200).json(toSimulationView(simulation));
    } catch (err) {
      if (err instanceof SimulationNotFoundError) {
        next(
          new HttpProblemError({
            status: 404,
            detail: err.message,
          }),
        );
        return;
      }
      next(err);
    }
  });

  router.post('/:id/advance', (req, res, next) => {
    try {
      const simulation = deps.advanceDay.execute(req.params.id);
      res.status(200).json(toSimulationView(simulation));
    } catch (err) {
      if (err instanceof SimulationNotFoundError) {
        next(
          new HttpProblemError({
            status: 404,
            detail: err.message,
          }),
        );
        return;
      }
      if (err instanceof SimulationError) {
        next(
          new HttpProblemError({
            status: 409,
            detail: err.message,
          }),
        );
        return;
      }
      next(err);
    }
  });

  router.post('/:id/rewind', (req, res, next) => {
    try {
      const simulation = deps.rewindDay.execute(req.params.id);
      res.status(200).json(toSimulationView(simulation));
    } catch (err) {
      if (err instanceof SimulationNotFoundError) {
        next(
          new HttpProblemError({
            status: 404,
            detail: err.message,
          }),
        );
        return;
      }
      if (err instanceof SimulationError) {
        next(
          new HttpProblemError({
            status: 409,
            detail: err.message,
          }),
        );
        return;
      }
      next(err);
    }
  });

  router.post('/:id/restart', (req, res, next) => {
    try {
      deps.restartSimulation.execute(req.params.id);
      res.status(204).send();
    } catch (err) {
      if (err instanceof SimulationNotFoundError) {
        next(
          new HttpProblemError({
            status: 404,
            detail: err.message,
          }),
        );
        return;
      }
      next(err);
    }
  });

  return router;
}
