import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { simulationFixture } from '../test/simulationFixture';
import { AlertsPanel } from './AlertsPanel';

const base = simulationFixture;

describe('AlertsPanel (RF-03, RN-09)', () => {
  it('hides panel on day 0', () => {
    const { container } = render(<AlertsPanel simulation={base()} />);
    expect(container).toBeEmptyDOMElement();
  });

  it('shows countdown while erupting', () => {
    render(
      <AlertsPanel
        simulation={base({
          currentDay: 1,
          status: 'erupting',
          alerts: [
            {
              airport: 'Aeroporto de Congonhas',
              daysUntilAffected: 2,
              affected: false,
            },
          ],
        })}
      />,
    );
    expect(screen.getByText(/Alerta preventivo/i)).toBeInTheDocument();
    expect(screen.getByText(/em risco em 2 dia/i)).toBeInTheDocument();
  });

  it('shows outcome without daysUntil after activity ended', () => {
    const { container } = render(
      <AlertsPanel
        simulation={base({
          currentDay: 4,
          status: 'activityEnded',
          alerts: [
            { airport: 'Aeroporto de Congonhas', outcome: 'affected' },
            {
              airport: 'Aeroporto Internacional do Galeão',
              outcome: 'notAffected',
            },
          ],
        })}
      />,
    );
    expect(screen.getByText(/Situação dos aeroportos/i)).toBeInTheDocument();
    expect(screen.getByText(/atingido durante a erupção/i)).toBeInTheDocument();
    expect(screen.getByText(/não atingido/i)).toBeInTheDocument();
    expect(container.textContent).not.toMatch(/em risco/);
    expect(container.textContent).not.toMatch(/daysUntil/i);
  });
});
