import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { simulationFixture } from '../test/simulationFixture';
import { MessagesPanel } from './MessagesPanel';

const sim = simulationFixture;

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
