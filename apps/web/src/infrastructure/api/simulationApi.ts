import { ApiError, isProblemDetails } from './problemDetails';
import type { SimulationDto } from './types';

const baseUrl = (import.meta.env.VITE_API_BASE_URL as string | undefined) ?? '';

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${baseUrl}${path}`, {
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
    return request<SimulationDto>('/api/v1/simulations', {
      method: 'POST',
      body: JSON.stringify(body),
    });
  },

  get(id: string): Promise<SimulationDto> {
    return request<SimulationDto>(`/api/v1/simulations/${id}`);
  },

  advance(id: string): Promise<SimulationDto> {
    return request<SimulationDto>(`/api/v1/simulations/${id}/advance`, {
      method: 'POST',
    });
  },

  rewind(id: string): Promise<SimulationDto> {
    return request<SimulationDto>(`/api/v1/simulations/${id}/rewind`, {
      method: 'POST',
    });
  },

  restart(id: string): Promise<void> {
    return request<void>(`/api/v1/simulations/${id}/restart`, {
      method: 'POST',
    });
  },
};
