import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { simulationFixture } from '../test/simulationFixture';
import { SimulationView } from './SimulationView';

const simulation = simulationFixture({
  id: 'sv1',
  sideLength: 20,
  airports: [
    { name: 'Aeroporto de Congonhas', row: 0, col: 3 },
    {
      name: 'Aeroporto Internacional de São Paulo-Guarulhos',
      row: 5,
      col: 5,
    },
    { name: 'Aeroporto Internacional do Galeão', row: 10, col: 10 },
  ],
});

describe('SimulationView', () => {
  it('disables rewind on day 0 and wires controls', () => {
    const onAdvance = vi.fn();
    const onRewind = vi.fn();
    const onRestart = vi.fn();
    render(
      <SimulationView
        simulation={simulation}
        onAdvance={onAdvance}
        onRewind={onRewind}
        onRestart={onRestart}
      />,
    );
    expect(screen.getByRole('button', { name: /Voltar dia/i })).toBeDisabled();
    expect(screen.getByRole('button', { name: /Avançar dia/i })).toBeEnabled();
    screen.getByRole('button', { name: /Avançar dia/i }).click();
    expect(onAdvance).toHaveBeenCalled();
    screen.getByRole('button', { name: /Reiniciar/i }).click();
    expect(onRestart).toHaveBeenCalled();
  });

  it('shows messages and alerts when present', () => {
    render(
      <SimulationView
        simulation={{
          ...simulation,
          currentDay: 1,
          status: 'erupting',
          messages: ['O vulcão entrou em erupção. Monitore o alerta preventivo.'],
          alerts: [
            {
              airport: 'Aeroporto de Congonhas',
              daysUntilAffected: 2,
              affected: false,
            },
          ],
        }}
      />,
    );
    expect(
      screen.getByRole('heading', { name: /Alerta preventivo/i }),
    ).toBeInTheDocument();
    expect(
      screen.getByText(/O vulcão entrou em erupção/i),
    ).toBeInTheDocument();
  });

  it('shows loading, error and status labels for later phases', () => {
    const { rerender } = render(
      <SimulationView
        simulation={{ ...simulation, status: 'activityEnded', currentDay: 4 }}
        loading
        error="Falha temporária"
      />,
    );
    expect(screen.getByText(/Atualizando/i)).toBeInTheDocument();
    expect(screen.getByRole('alert')).toHaveTextContent(/Falha temporária/);
    expect(screen.getByText(/Atividade encerrada/i)).toBeInTheDocument();

    rerender(
      <SimulationView
        simulation={{ ...simulation, status: 'cleared', currentDay: 5 }}
      />,
    );
    expect(screen.getByText(/Céus limpos/i)).toBeInTheDocument();

    rerender(
      <SimulationView
        simulation={{ ...simulation, status: 'unknown' as never }}
      />,
    );
    expect(screen.getByText(/unknown/i)).toBeInTheDocument();
  });
});
