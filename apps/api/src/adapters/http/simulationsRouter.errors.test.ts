import express from 'express';
import request from 'supertest';
import { describe, expect, it, vi } from 'vitest';
import { errorMiddleware } from './errorMiddleware.js';
import { createSimulationsRouter } from './simulationsRouter.js';

function mountWithMocks(overrides: Record<string, { execute: ReturnType<typeof vi.fn> }>) {
  const deps = {
    createSimulation: { execute: vi.fn() },
    getSimulation: { execute: vi.fn() },
    advanceDay: { execute: vi.fn() },
    rewindDay: { execute: vi.fn() },
    restartSimulation: { execute: vi.fn() },
    ...overrides,
  };
  const app = express();
  app.use(express.json());
  app.use('/api/v1/simulations', createSimulationsRouter(deps as never));
  app.use(errorMiddleware);
  return { app, deps };
}

describe('simulationsRouter unexpected errors', () => {
  it('forwards unexpected create errors to middleware', async () => {
    const { app, deps } = mountWithMocks({});
    deps.createSimulation.execute.mockImplementation(() => {
      throw new Error('create boom');
    });
    const spy = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    const response = await request(app).post('/api/v1/simulations').send({});
    expect(response.status).toBe(500);
    spy.mockRestore();
  });

  it('forwards unexpected get/advance/rewind/restart errors', async () => {
    const spy = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    const boom = () => {
      throw new Error('boom');
    };

    {
      const { app, deps } = mountWithMocks({});
      deps.getSimulation.execute.mockImplementation(boom);
      expect((await request(app).get('/api/v1/simulations/x')).status).toBe(500);
    }
    {
      const { app, deps } = mountWithMocks({});
      deps.advanceDay.execute.mockImplementation(boom);
      expect((await request(app).post('/api/v1/simulations/x/advance')).status).toBe(500);
    }
    {
      const { app, deps } = mountWithMocks({});
      deps.rewindDay.execute.mockImplementation(boom);
      expect((await request(app).post('/api/v1/simulations/x/rewind')).status).toBe(500);
    }
    {
      const { app, deps } = mountWithMocks({});
      deps.restartSimulation.execute.mockImplementation(boom);
      expect((await request(app).post('/api/v1/simulations/x/restart')).status).toBe(500);
    }

    spy.mockRestore();
  });
});
