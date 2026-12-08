import type { SimulationDto } from '../infrastructure/api';
import { gridAssets } from '../ui/assets';
import { CanvasGridMap } from './CanvasGridMap';
import { resolveCellVisual } from './gridCellVisual';

type GridMapViewProps = {
  simulation: SimulationDto;
};

function cellKey(row: number, col: number): string {
  return `${row},${col}`;
}

const CSS_GRID_MAX = 60;

/**
 * CSS-grid for N ≤ 60; canvas for larger maps (T-39).
 * Ash comes exclusively from `simulation.ashCells` (no local expansion).
 */
export function GridMapView({ simulation }: GridMapViewProps) {
  const { sideLength, volcano, airports, ashCells } = simulation;

  if (sideLength > CSS_GRID_MAX) {
    return <CanvasGridMap simulation={simulation} />;
  }

  const airportByCell = new Map(
    airports.map((a) => [cellKey(a.row, a.col), a.name]),
  );
  const ashSet = new Set(ashCells.map((c) => cellKey(c.row, c.col)));
  const volcanoKey = cellKey(volcano.row, volcano.col);
  const cellPx = Math.max(4, Math.min(16, Math.floor(640 / sideLength)));

  const cells = [];
  for (let row = 0; row < sideLength; row += 1) {
    for (let col = 0; col < sideLength; col += 1) {
      const key = cellKey(row, col);
      const visual = resolveCellVisual({
        row,
        col,
        isVolcano: key === volcanoKey,
        airportName: airportByCell.get(key),
        hasAsh: ashSet.has(key),
      });
      cells.push(
        <div
          key={key}
          title={visual.label}
          aria-label={visual.label}
          data-kind={visual.kind}
          className="relative overflow-hidden bg-emerald-950"
          style={{ width: cellPx, height: cellPx }}
        >
          <img
            src={visual.base}
            alt=""
            className="h-full w-full object-cover"
            draggable={false}
          />
          {visual.ashOverlay ? (
            <img
              src={gridAssets.cloud}
              alt=""
              className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-70"
              draggable={false}
            />
          ) : null}
        </div>,
      );
    }
  }

  return (
    <div
      className="inline-grid border border-slate-700"
      style={{
        gridTemplateColumns: `repeat(${sideLength}, ${cellPx}px)`,
      }}
      role="img"
      aria-label={`Mapa ${sideLength} por ${sideLength}`}
    >
      {cells}
    </div>
  );
}
