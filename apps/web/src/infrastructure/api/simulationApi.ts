import { ApiError, isProblemDetails } from './problemDetails';
import type { SimulationDto } from './types';

/** Fixed API paths — never accept free-form path from callers. */
const PATH_SIMULATIONS = '/api/v1/simulations';

const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

function invalidIdError(): ApiError {
  return new ApiError({
    type: 'about:blank',
    title: 'Dados inválidos',
    status: 400,
    detail: 'Identificador de simulação inválido.',
  });
}

/**
 * Reject path traversal / injection; require UUID shape.
 * Returns the validated id (caller must encodeURIComponent when building URL).
 */
export function assertSafeSimulationId(id: string): string {
  if (typeof id !== 'string' || id.length === 0) {
    throw invalidIdError();
  }
  if (/[/\\?#[\]@]/.test(id) || id.includes('..')) {
    throw invalidIdError();
  }
  if (!UUID_RE.test(id)) {
    throw invalidIdError();
  }
  return id;
}

/**
 * Allowlist VITE_API_BASE_URL to http(s) origin only (empty = same-origin relative).
 */
export function resolveApiUrl(path: string): string {
  if (!path.startsWith('/')) {
    throw new ApiError({
      type: 'about:blank',
      title: 'Erro',
      status: 500,
      detail: 'Caminho de API inválido.',
    });
  }

  const configured = (
    import.meta.env.VITE_API_BASE_URL as string | undefined
  )?.trim();

  if (!configured) {
    // Same-origin / Vite proxy — relative path, no host concatenation.
    return path;
  }

  let base: URL;
  try {
    base = new URL(configured);
  } catch {
    throw new ApiError({
      type: 'about:blank',
      title: 'Erro',
      status: 500,
      detail: 'VITE_API_BASE_URL inválida.',
    });
  }

  if (base.protocol !== 'http:' && base.protocol !== 'https:') {
    throw new ApiError({
      type: 'about:blank',
      title: 'Erro',
      status: 500,
      detail: 'VITE_API_BASE_URL deve usar http ou https.',
    });
  }

  // Origin allowlist only — drop path/query/userinfo from env base.
  return new URL(path, base.origin).toString();
}

function simulationResourcePath(id: string, suffix = ''): string {
  const safe = assertSafeSimulationId(id);
  return `${PATH_SIMULATIONS}/${encodeURIComponent(safe)}${suffix}`;
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const url = resolveApiUrl(path);
  const response = await fetch(url, {
    headers: {
      Accept: 'application/json',
      ...(init?.body ? { 'Content-Type': 'application/json' } : {}),
      ...init?.headers,
    },
    ...init,
  });

  if (response.status === 204) {
    return undefined as T;
  }

  const contentType = response.headers.get('content-type') ?? '';
  const payload = contentType.includes('json')
    ? ((await response.json()) as unknown)
    : undefined;

  if (!response.ok) {
    if (isProblemDetails(payload)) {
      throw new ApiError(payload);
    }
    throw new ApiError({
      type: 'about:blank',
      title: 'Erro',
      status: response.status,
      detail: 'Falha inesperada ao chamar a API.',
    });
  }

  return payload as T;
}

export type CreateSimulationClientOptions = {
  /** E2E/test only — never sent unless VITE_E2E=true */
  activeDays?: number;
};

export const simulationApi = {
  create(
    sideLength?: number,
    options: CreateSimulationClientOptions = {},
  ): Promise<SimulationDto> {
    const body: Record<string, number> = {};
    if (sideLength !== undefined) body.sideLength = sideLength;
    if (import.meta.env.VITE_E2E === 'true' && options.activeDays !== undefined) {
      body.activeDays = options.activeDays;
    }
    return request<SimulationDto>(PATH_SIMULATIONS, {
      method: 'POST',
      body: JSON.stringify(body),
    });
  },

  get(id: string): Promise<SimulationDto> {
    try {
      return request<SimulationDto>(simulationResourcePath(id));
    } catch (err) {
      return Promise.reject(err);
    }
  },

  advance(id: string): Promise<SimulationDto> {
    try {
      return request<SimulationDto>(simulationResourcePath(id, '/advance'), {
        method: 'POST',
      });
    } catch (err) {
      return Promise.reject(err);
    }
  },

  rewind(id: string): Promise<SimulationDto> {
    try {
      return request<SimulationDto>(simulationResourcePath(id, '/rewind'), {
        method: 'POST',
      });
    } catch (err) {
      return Promise.reject(err);
    }
  },

  restart(id: string): Promise<void> {
    try {
      return request<void>(simulationResourcePath(id, '/restart'), {
        method: 'POST',
      });
    } catch (err) {
      return Promise.reject(err);
    }
  },
};
