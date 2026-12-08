import { describe, expect, it } from 'vitest';

describe('health placeholder', () => {
  it('reports ok payload shape', () => {
    const payload = { status: 'ok' as const };
    expect(payload.status).toBe('ok');
  });
});
