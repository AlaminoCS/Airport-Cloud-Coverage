import { useEffect, useRef } from 'react';
import type { SimulationDto } from '../infrastructure/api';

const COLOR = {
  grass: '#14532d',
  ash: '#94a3b8',
  volcano: '#b91c1c',
  airport: '#fbbf24',
} as const;

type CanvasGridMapProps = {
  simulation: SimulationDto;
};

/**
 * Canvas renderer for large N (T-39 / D12). Draws solid cells — no per-cell DOM.
 */
export function CanvasGridMap({ simulation }: CanvasGridMapProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { sideLength, volcano, airports, ashCells } = simulation;

  useEffect(() => {
    const canvas = canvasRef.current;
    // Ref is attached before useEffect; keep a soft exit for environments without 2d.
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;

    const size = Math.min(640, Math.max(320, sideLength * 2));
    canvas.width = size;
    canvas.height = size;
    const cell = size / sideLength;

    ctx.fillStyle = COLOR.grass;
    ctx.fillRect(0, 0, size, size);

    const ashSet = new Set(ashCells.map((c) => `${c.row},${c.col}`));
    for (const key of ashSet) {
      const [r, c] = key.split(',').map(Number);
      ctx.fillStyle = COLOR.ash;
      ctx.fillRect(c * cell, r * cell, cell, cell);
    }

    ctx.fillStyle = COLOR.volcano;
    ctx.fillRect(volcano.col * cell, volcano.row * cell, cell, cell);

    ctx.fillStyle = COLOR.airport;
    for (const a of airports) {
      ctx.fillRect(a.col * cell, a.row * cell, cell, cell);
    }
  }, [sideLength, volcano, airports, ashCells]);

  return (
    <canvas
      ref={canvasRef}
      role="img"
      aria-label={`Mapa canvas ${sideLength} por ${sideLength}`}
      className="max-w-full border border-slate-700"
    />
  );
}
