import type { Express } from 'express';
import type { Server } from 'node:http';
import { createApp } from './adapters/http/createApp.js';

export function resolvePort(envPort: string | undefined = process.env.PORT): number {
  return Number(envPort) || 3000;
}

export type StartServerOptions = {
  app?: Express;
  port?: number;
  log?: (message: string) => void;
};

export function startServer(options: StartServerOptions = {}): Server {
  const app = options.app ?? createApp();
  const port = options.port ?? resolvePort();
  const log = options.log ?? console.log;

  return app.listen(port, () => {
    log(`API listening on http://localhost:${port}`);
  });
}
