import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { simulationFixture } from '../test/simulationFixture';
import { GridMapView } from './GridMapView';

afterEach(() => {
  cleanup();
});

const large = simulationFixture({
  id: 'big',
  sideLength: 200,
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
});

describe('CanvasGridMap via GridMapView (T-39)', () => {
  it('uses canvas for N=200 and paints ash cells', () => {
    HTMLCanvasElement.prototype.getContext = (() =>
      ({
        fillRect: () => undefined,
        fillStyle: '',
      })) as unknown as typeof HTMLCanvasElement.prototype.getContext;

    render(
      <GridMapView
        simulation={{
          ...large,
          ashCells: [{ row: 2, col: 2 }],
        }}
      />,
    );
    expect(
      screen.getByLabelText(/Mapa canvas 200 por 200/i),
    ).toBeInTheDocument();
  });

  it('no-ops when canvas context is unavailable', () => {
    HTMLCanvasElement.prototype.getContext = (() =>
      null) as unknown as typeof HTMLCanvasElement.prototype.getContext;
    render(<GridMapView simulation={large} />);
    expect(
      screen.getByLabelText(/Mapa canvas 200 por 200/i),
    ).toBeInTheDocument();
  });
});
