import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { simulationFixture } from '../test/simulationFixture';
import { App } from './App';

const sample = simulationFixture({
  id: '550e8400-e29b-41d4-a716-446655440000',
  sideLength: 20,
});

vi.mock('../infrastructure/api', async () => {
  const actual = await vi.importActual<typeof import('../infrastructure/api')>(
    '../infrastructure/api',
  );
  return {
    ...actual,
    simulationApi: {
      create: vi.fn(),
      get: vi.fn(),
      advance: vi.fn(),
      rewind: vi.fn(),
      restart: vi.fn(),
    },
  };
});

import { simulationApi } from '../infrastructure/api';

describe('App welcome + simulation flow (RF-01)', () => {
  afterEach(() => {
    cleanup();
    vi.clearAllMocks();
  });

  it('renders welcome and side length form', () => {
    render(<App />);
    expect(screen.getByText('Airport Cloud Coverage')).toBeInTheDocument();
    expect(screen.getByText(/Bem-vindo/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Lado do mapa/i)).toHaveValue(40);
    expect(
      screen.getByRole('button', { name: /Iniciar simulação/i }),
    ).toBeInTheDocument();
  });

  it('creates simulation and wires advance/rewind/restart', async () => {
    vi.mocked(simulationApi.create).mockResolvedValue(sample);
    vi.mocked(simulationApi.advance).mockResolvedValue({
      ...sample,
      currentDay: 1,
      status: 'erupting',
      controls: { canAdvance: true, canRewind: true, canRestart: true },
      messages: ['O vulcão entrou em erupção. Monitore o alerta preventivo.'],
      alerts: [
        {
          airport: 'Aeroporto de Congonhas',
          daysUntilAffected: 2,
          affected: false,
        },
      ],
    });
    vi.mocked(simulationApi.rewind).mockResolvedValue(sample);
    vi.mocked(simulationApi.restart).mockResolvedValue(undefined);

    render(<App />);
    fireEvent.change(screen.getByLabelText(/Lado do mapa/i), {
      target: { value: '20' },
    });
    fireEvent.click(screen.getByRole('button', { name: /Iniciar simulação/i }));

    await waitFor(() => {
      expect(screen.getByRole('button', { name: /Avançar dia/i })).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole('button', { name: /Avançar dia/i }));
    await waitFor(() => {
      expect(simulationApi.advance).toHaveBeenCalled();
    });

    fireEvent.click(screen.getByRole('button', { name: /Voltar dia/i }));
    await waitFor(() => {
      expect(simulationApi.rewind).toHaveBeenCalled();
    });

    fireEvent.click(screen.getByRole('button', { name: /Reiniciar/i }));
    await waitFor(() => {
      expect(simulationApi.restart).toHaveBeenCalled();
      expect(screen.getByRole('button', { name: /Iniciar simulação/i })).toBeInTheDocument();
    });
  });

  it('surfaces restart failure without leaving simulation', async () => {
    vi.mocked(simulationApi.create).mockResolvedValue(sample);
    vi.mocked(simulationApi.restart).mockRejectedValue(new Error('down'));

    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: /Iniciar simulação/i }));
    await waitFor(() => {
      expect(screen.getByRole('button', { name: /Reiniciar/i })).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole('button', { name: /Reiniciar/i }));
    await waitFor(() => {
      expect(screen.getByRole('alert')).toHaveTextContent(/reiniciar/i);
    });
    expect(screen.getByRole('button', { name: /Avançar dia/i })).toBeInTheDocument();
  });
});
