import { createServer } from 'node:net';
import { AddressInfo } from 'node:net';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { createApp } from './adapters/http/createApp.js';
import { resolvePort, startServer } from './server.js';

async function freePort(): Promise<number> {
  return new Promise((resolve, reject) => {
    const probe = createServer();
    probe.listen(0, () => {
      const { port } = probe.address() as AddressInfo;
      probe.close((err) => (err ? reject(err) : resolve(port)));
    });
  });
}

describe('resolvePort', () => {
  it('defaults to 3000 when unset or non-numeric', () => {
    expect(resolvePort(undefined)).toBe(3000);
    expect(resolvePort('')).toBe(3000);
    expect(resolvePort('abc')).toBe(3000);
  });

  it('parses numeric PORT', () => {
    expect(resolvePort('4010')).toBe(4010);
  });
});

describe('startServer', () => {
  const servers: Array<ReturnType<typeof startServer>> = [];

  afterEach(async () => {
    await Promise.all(
      servers.splice(0).map(
        (server) =>
          new Promise<void>((resolve, reject) => {
            server.close((err) => (err ? reject(err) : resolve()));
          }),
      ),
    );
  });

  it('listens and logs the requested port', async () => {
    const log = vi.fn();
    const app = createApp();
    const server = startServer({ app, port: 0, log });
    servers.push(server);

    await new Promise<void>((resolve) => server.once('listening', () => resolve()));
    expect(server.address()).toBeTruthy();
    expect(log).toHaveBeenCalledWith('API listening on http://localhost:0');
  });

  it('uses default app, resolvePort, and console.log', async () => {
    const port = await freePort();
    const previous = process.env.PORT;
    process.env.PORT = String(port);
    const logSpy = vi.spyOn(console, 'log').mockImplementation(() => undefined);
    try {
      const server = startServer();
      servers.push(server);
      await new Promise<void>((resolve) => server.once('listening', () => resolve()));
      expect(logSpy).toHaveBeenCalledWith(`API listening on http://localhost:${port}`);
      expect((server.address() as AddressInfo).port).toBe(port);
    } finally {
      logSpy.mockRestore();
      if (previous === undefined) delete process.env.PORT;
      else process.env.PORT = previous;
    }
  });
});
