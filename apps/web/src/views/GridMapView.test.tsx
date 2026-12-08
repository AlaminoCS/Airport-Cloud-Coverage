import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import type { SimulationDto } from '../infrastructure/api';
import { GridMapView } from './GridMapView';

const simulation: SimulationDto = {
  id: 'g1',
  sideLength: 20,
  currentDay: 0,
  status: 'day0',
  volcano: { row: 0, col: 0 },
  airports: [
    {
      name: 'Aeroporto de Congonhas',
      row: 0,
      col: 3,
    },
    {
      name: 'Aeroporto Internacional de São Paulo-Guarulhos',
      row: 5,
      col: 5,
    },
    {
      name: 'Aeroporto Internacional do Galeão',
      row: 10,
      col: 10,
    },
  ],
  ashCells: [],
  alerts: [],
  messages: [],
  controls: { canAdvance: true, canRewind: false, canRestart: true },
};

describe('GridMapView (RF-02)', () => {
  it('renders volcano and airports from DTO cells', () => {
    render(<GridMapView simulation={simulation} />);
    expect(screen.getByLabelText(/vulcão 0,0/i)).toBeInTheDocument();
    expect(screen.getByLabelText('Aeroporto de Congonhas')).toBeInTheDocument();
    expect(
      screen.getByLabelText('Aeroporto Internacional do Galeão'),
    ).toBeInTheDocument();
  });
});
