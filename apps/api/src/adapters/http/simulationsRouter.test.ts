import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { createApp } from './createApp.js';

describe('POST /api/v1/simulations (RF-01, RN-04)', () => {
  const app = createApp();

  it('creates with default sideLength 40', async () => {
    const response = await request(app).post('/api/v1/simulations').send({});
    expect(response.status).toBe(201);
    expect(response.body.sideLength).toBe(40);
    expect(response.body.currentDay).toBe(0);
    expect(response.body.status).toBe('day0');
    expect(response.body.id).toEqual(expect.any(String));
    expect(JSON.stringify(response.body)).not.toContain('activeDays');
  });

  it('creates with explicit sideLength 20', async () => {
    const response = await request(app)
      .post('/api/v1/simulations')
      .send({ sideLength: 20 });
    expect(response.status).toBe(201);
    expect(response.body.sideLength).toBe(20);
  });

  it('rejects N=19 with 400 problem+json', async () => {
    const response = await request(app)
      .post('/api/v1/simulations')
      .send({ sideLength: 19 });
    expect(response.status).toBe(400);
    expect(response.headers['content-type']).toMatch(/application\/problem\+json/);
    expect(response.body.detail).toMatch(/20 e 400/);
    expect(response.body.errors?.[0]?.field).toBe('sideLength');
  });

  it('rejects N=401 with 400 problem+json', async () => {
    const response = await request(app)
      .post('/api/v1/simulations')
      .send({ sideLength: 401 });
    expect(response.status).toBe(400);
    expect(response.body.status).toBe(400);
  });
});

describe('GET /api/v1/simulations/:id (T-25)', () => {
  const app = createApp();

  it('returns day0 state after create', async () => {
    const created = await request(app).post('/api/v1/simulations').send({ sideLength: 20 });
    const response = await request(app).get(`/api/v1/simulations/${created.body.id}`);
    expect(response.status).toBe(200);
    expect(response.body.id).toBe(created.body.id);
    expect(response.body.currentDay).toBe(0);
    expect(response.body.status).toBe('day0');
  });

  it('returns 404 problem+json for unknown id', async () => {
    const response = await request(app).get('/api/v1/simulations/missing-id');
    expect(response.status).toBe(404);
    expect(response.headers['content-type']).toMatch(/application\/problem\+json/);
    expect(response.body.title).toBe('Não encontrado');
  });
});
