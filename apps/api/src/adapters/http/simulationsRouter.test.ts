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

  it('creates when body omits sideLength but has other fields', async () => {
    const response = await request(app)
      .post('/api/v1/simulations')
      .send({ note: 'ignored' });
    expect(response.status).toBe(201);
    expect(response.body.sideLength).toBe(40);
  });

  it('creates with empty body (no JSON)', async () => {
    const response = await request(app).post('/api/v1/simulations');
    expect(response.status).toBe(201);
    expect(response.body.sideLength).toBe(40);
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

describe('POST /api/v1/simulations/:id/advance (RF-05)', () => {
  const app = createApp();

  async function createLong() {
    const created = await request(app)
      .post('/api/v1/simulations')
      .send({ sideLength: 20, activeDays: 5 });
    return created.body.id as string;
  }

  it('day 0→1: erupting, no ash, alerts present', async () => {
    const id = await createLong();
    const response = await request(app).post(`/api/v1/simulations/${id}/advance`);
    expect(response.status).toBe(200);
    expect(response.body.currentDay).toBe(1);
    expect(response.body.status).toBe('erupting');
    expect(response.body.ashCells).toEqual([]);
    expect(response.body.alerts.length).toBe(3);
    expect(JSON.stringify(response.body)).not.toContain('activeDays');
  });

  it('day 0→2: first ashes appear', async () => {
    const id = await createLong();
    await request(app).post(`/api/v1/simulations/${id}/advance`);
    const response = await request(app).post(`/api/v1/simulations/${id}/advance`);
    expect(response.body.currentDay).toBe(2);
    expect(response.body.ashCells.length).toBeGreaterThan(0);
  });

  it('returns 409 when advancing past the last day', async () => {
    const created = await request(app)
      .post('/api/v1/simulations')
      .send({ sideLength: 20, activeDays: 1 });
    const id = created.body.id as string;
    // days 1,2,3 = max
    await request(app).post(`/api/v1/simulations/${id}/advance`);
    await request(app).post(`/api/v1/simulations/${id}/advance`);
    await request(app).post(`/api/v1/simulations/${id}/advance`);
    const blocked = await request(app).post(`/api/v1/simulations/${id}/advance`);
    expect(blocked.status).toBe(409);
    expect(blocked.headers['content-type']).toMatch(/application\/problem\+json/);
  });
});

describe('POST /api/v1/simulations/:id/rewind (RN-01)', () => {
  const app = createApp();

  it('advance then rewind restores previous day', async () => {
    const created = await request(app)
      .post('/api/v1/simulations')
      .send({ sideLength: 20, activeDays: 5 });
    const id = created.body.id as string;
    const day1 = await request(app).post(`/api/v1/simulations/${id}/advance`);
    const day2 = await request(app).post(`/api/v1/simulations/${id}/advance`);
    expect(day2.body.ashCells.length).toBeGreaterThan(0);
    const back = await request(app).post(`/api/v1/simulations/${id}/rewind`);
    expect(back.status).toBe(200);
    expect(back.body.currentDay).toBe(1);
    expect(back.body.ashCells).toEqual(day1.body.ashCells);
    expect(back.body.alerts).toEqual(day1.body.alerts);
  });

  it('returns 409 on day 0', async () => {
    const created = await request(app).post('/api/v1/simulations').send({ sideLength: 20 });
    const response = await request(app).post(
      `/api/v1/simulations/${created.body.id}/rewind`,
    );
    expect(response.status).toBe(409);
  });
});

describe('POST /api/v1/simulations/:id/restart (RN-03)', () => {
  const app = createApp();

  it('removes session and allows a new create', async () => {
    const created = await request(app).post('/api/v1/simulations').send({ sideLength: 20 });
    const id = created.body.id as string;
    const restarted = await request(app).post(`/api/v1/simulations/${id}/restart`);
    expect(restarted.status).toBe(204);
    const missing = await request(app).get(`/api/v1/simulations/${id}`);
    expect(missing.status).toBe(404);
    const again = await request(app).post('/api/v1/simulations').send({ sideLength: 40 });
    expect(again.status).toBe(201);
    expect(again.body.id).not.toBe(id);
  });

  it('returns 404 for unknown id', async () => {
    const response = await request(app).post('/api/v1/simulations/missing-id/restart');
    expect(response.status).toBe(404);
    expect(response.headers['content-type']).toMatch(/application\/problem\+json/);
  });
});

describe('404 on advance/rewind for unknown id', () => {
  const app = createApp();

  it('advance returns 404 problem+json', async () => {
    const response = await request(app).post('/api/v1/simulations/missing-id/advance');
    expect(response.status).toBe(404);
    expect(response.body.title).toBe('Não encontrado');
  });

  it('rewind returns 404 problem+json', async () => {
    const response = await request(app).post('/api/v1/simulations/missing-id/rewind');
    expect(response.status).toBe(404);
    expect(response.body.title).toBe('Não encontrado');
  });
});

describe('short eruption API edge (T-38)', () => {
  const app = createApp();

  it('activeDays=1 reaches cleared without ash covering airports', async () => {
    const created = await request(app)
      .post('/api/v1/simulations')
      .send({ sideLength: 20, activeDays: 1 });
    const id = created.body.id as string;

    const day1 = await request(app).post(`/api/v1/simulations/${id}/advance`);
    expect(day1.body.status).toBe('erupting');
    expect(day1.body.ashCells).toEqual([]);
    expect(day1.body.alerts.length).toBe(3);

    const day2 = await request(app).post(`/api/v1/simulations/${id}/advance`);
    expect(day2.body.status).toBe('activityEnded');
    expect(day2.body.ashCells).toEqual([]);
    expect(day2.body.alerts.every((a: { outcome?: string }) => a.outcome === 'notAffected' || a.outcome === 'affected')).toBe(
      true,
    );

    const day3 = await request(app).post(`/api/v1/simulations/${id}/advance`);
    expect(day3.body.status).toBe('cleared');
    expect(day3.body.messages.join(' ')).toMatch(/voos estão novamente liberados/);
    expect(JSON.stringify(day3.body)).not.toContain('activeDays');
  });
});
