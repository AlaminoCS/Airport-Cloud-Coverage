import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import type { SimulationDto } from '../infrastructure/api';
import { GridMapView } from './GridMapView';

const large: SimulationDto = {
  id: 'big',
  sideLength: 200,
  currentDay: 0,
  status: 'day0',
  volcano: { row: 1, col: 1 },
  airports: [
    { name: 'Aeroporto de Congonhas', row: 10, col: 10 },
    {
      name: 'Aeroporto Internacional de São Paulo-Guarulhos',
      row: 50,
      col: 50,
    },
    { name: 'Aeroporto Internacional do Galeão', row: 100, col: 100 },
  ],
  ashCells: [],
  alerts: [],
  messages: [],
  controls: { canAdvance: true, canRewind: false, canRestart: true },
};

describe('CanvasGridMap via GridMapView (T-39)', () => {
  it('uses canvas for N=200', () => {
    HTMLCanvasElement.prototype.getContext = (() =>
      ({
        fillRect: () => undefined,
        fillStyle: '',
      })) as unknown as typeof HTMLCanvasElement.prototype.getContext;

    render(<GridMapView simulation={large} />);
    expect(
      screen.getByLabelText(/Mapa canvas 200 por 200/i),
    ).toBeInTheDocument();
  });
});
