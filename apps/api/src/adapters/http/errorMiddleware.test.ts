import express from 'express';
import request from 'supertest';
import { describe, expect, it, vi } from 'vitest';
import { errorMiddleware } from './errorMiddleware.js';
import { HttpProblemError } from './problemDetails.js';

describe('errorMiddleware', () => {
  it('serializes HttpProblemError as problem+json', async () => {
    const app = express();
    app.get('/boom-http', (_req, _res, next) => {
      next(new HttpProblemError({ status: 404, detail: 'não achou' }));
    });
    app.use(errorMiddleware);

    const response = await request(app).get('/boom-http');
    expect(response.status).toBe(404);
    expect(response.headers['content-type']).toMatch(/application\/problem\+json/);
    expect(response.body.detail).toBe('não achou');
  });

  it('maps unexpected errors to 500 problem+json', async () => {
    const spy = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    const app = express();
    app.get('/boom', (_req, _res, next) => {
      next(new Error('falha inesperada'));
    });
    app.use(errorMiddleware);

    const response = await request(app).get('/boom');
    expect(response.status).toBe(500);
    expect(response.headers['content-type']).toMatch(/application\/problem\+json/);
    expect(response.body).toMatchObject({
      type: 'https://airport-cloud-coverage/problems/internal',
      title: 'Erro interno',
      status: 500,
    });
    expect(spy).toHaveBeenCalled();
    spy.mockRestore();
  });
});
