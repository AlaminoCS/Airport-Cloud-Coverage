import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import type { SimulationDto } from '../infrastructure/api';
import { GridMapView } from './GridMapView';

const simulation: SimulationDto = {
  id: 'g1',
  sideLength: 20,
  currentDay: 2,
  status: 'erupting',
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
  ashCells: [
    { row: 0, col: 1 },
    { row: 1, col: 0 },
    { row: 0, col: 3 },
  ],
  alerts: [],
  messages: [],
  controls: { canAdvance: true, canRewind: true, canRestart: true },
};

describe('GridMapView (RF-02 / RF-05)', () => {
  it('renders volcano and airports from DTO cells', () => {
    render(<GridMapView simulation={simulation} />);
    expect(screen.getByLabelText(/vulcão 0,0/i)).toBeInTheDocument();
    expect(
      screen.getByLabelText(/Aeroporto de Congonhas/i),
    ).toBeInTheDocument();
  });

  it('draws ash cells from ashCells DTO only', () => {
    const { container } = render(<GridMapView simulation={simulation} />);
    expect(container.querySelectorAll('[data-kind="ash"]').length).toBe(2);
    expect(container.querySelector('[aria-label="cinza 0,1"]')).not.toBeNull();
    expect(container.querySelector('[aria-label="cinza 1,0"]')).not.toBeNull();
    expect(
      container.querySelector('[aria-label="Aeroporto de Congonhas (cinza)"]'),
    ).not.toBeNull();
  });
});
