import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import type { SimulationDto } from '../infrastructure/api';
import { MessagesPanel } from './MessagesPanel';

function sim(overrides: Partial<SimulationDto> = {}): SimulationDto {
  return {
    id: 'm1',
    sideLength: 20,
    currentDay: 0,
    status: 'day0',
    volcano: { row: 0, col: 0 },
    airports: [],
    ashCells: [],
    alerts: [],
    messages: [],
    controls: { canAdvance: true, canRewind: false, canRestart: true },
    ...overrides,
  };
}

describe('MessagesPanel (RF-06, RF-07)', () => {
  it('renders nothing on day 0 empty messages', () => {
    const { container } = render(<MessagesPanel simulation={sim()} />);
    expect(container).toBeEmptyDOMElement();
  });

  it('shows activity ended message', () => {
    render(
      <MessagesPanel
        simulation={sim({
          status: 'activityEnded',
          messages: [
            'A atividade vulcânica encerrou. As nuvens de cinza pararam de se expandir.',
          ],
        })}
      />,
    );
    expect(screen.getByText(/atividade vulcânica encerrou/i)).toBeInTheDocument();
  });

  it('shows flights cleared message', () => {
    render(
      <MessagesPanel
        simulation={sim({
          status: 'cleared',
          ashCells: [],
          messages: [
            'As nuvens de cinza se dissiparam. Os voos estão novamente liberados.',
          ],
        })}
      />,
    );
    expect(screen.getByText(/voos estão novamente liberados/i)).toBeInTheDocument();
  });
});
