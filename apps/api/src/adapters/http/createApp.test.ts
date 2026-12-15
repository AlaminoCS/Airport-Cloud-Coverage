import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { createApp } from './createApp.js';

describe('createApp HTTP', () => {
  const app = createApp();

  it('GET /health returns ok', async () => {
    const response = await request(app).get('/health');
    expect(response.status).toBe(200);
    expect(response.body).toEqual({ status: 'ok' });
  });

  it('validation demo returns 400 problem+json', async () => {
    const response = await request(app)
      .post('/api/v1/_validation-demo')
      .send({ sideLength: 'x' });

    expect(response.status).toBe(400);
    expect(response.headers['content-type']).toMatch(/application\/problem\+json/);
    expect(response.body).toMatchObject({
      type: expect.stringContaining('validation'),
      title: 'Dados inválidos',
      status: 400,
      detail: expect.any(String),
    });
    expect(response.body.errors?.[0]?.field).toBe('sideLength');
  });

  it('validation demo accepts integer sideLength', async () => {
    const response = await request(app)
      .post('/api/v1/_validation-demo')
      .send({ sideLength: 40 });
    expect(response.status).toBe(200);
    expect(response.body).toEqual({ ok: true });
  });

  it('uses WEB_ORIGIN when provided', async () => {
    const previous = process.env.WEB_ORIGIN;
    process.env.WEB_ORIGIN = 'http://example.test,http://other.test';
    try {
      const custom = createApp();
      const response = await request(custom).get('/health');
      expect(response.status).toBe(200);
    } finally {
      if (previous === undefined) {
        delete process.env.WEB_ORIGIN;
      } else {
        process.env.WEB_ORIGIN = previous;
      }
    }
  });
});
