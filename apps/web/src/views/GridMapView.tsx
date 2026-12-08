import type { SimulationDto } from '../infrastructure/api';
import { gridAssets } from '../ui/assets';

type GridMapViewProps = {
  simulation: SimulationDto;
};

function cellKey(row: number, col: number): string {
  return `${row},${col}`;
}

/**
 * CSS-grid map for moderate N (≤ ~60). Larger N should switch to canvas later.
 */
export function GridMapView({ simulation }: GridMapViewProps) {
  const { sideLength, volcano, airports, ashCells } = simulation;
  const airportByCell = new Map(
    airports.map((a) => [cellKey(a.row, a.col), a.name]),
  );
  const ashSet = new Set(ashCells.map((c) => cellKey(c.row, c.col)));
  const volcanoKey = cellKey(volcano.row, volcano.col);
  const useCssGrid = sideLength <= 60;
  const cellPx = Math.max(4, Math.min(16, Math.floor(640 / sideLength)));

  if (!useCssGrid) {
    return (
      <p className="text-amber-300">
        Mapa {sideLength}x{sideLength} — renderização otimizada (canvas) virá
        nos checkpoints de performance. Entidades: vulcão ({volcano.row},
        {volcano.col}), {airports.length} aeroportos.
      </p>
    );
  }

  const cells = [];
  for (let row = 0; row < sideLength; row += 1) {
    for (let col = 0; col < sideLength; col += 1) {
      const key = cellKey(row, col);
      const isVolcano = key === volcanoKey;
      const airportName = airportByCell.get(key);
      const hasAsh = ashSet.has(key);
      let overlay = gridAssets.grass;
      let label = `grama ${row},${col}`;
      if (isVolcano) {
        overlay = gridAssets.volcano;
        label = `vulcão ${row},${col}`;
      } else if (airportName) {
        overlay = gridAssets.airport;
        label = airportName;
      } else if (hasAsh) {
        overlay = gridAssets.cloud;
        label = `cinza ${row},${col}`;
      }
      cells.push(
        <div
          key={key}
          title={label}
          aria-label={label}
          className="relative overflow-hidden bg-emerald-950"
          style={{ width: cellPx, height: cellPx }}
        >
          <img
            src={overlay}
            alt=""
            className="h-full w-full object-cover"
            draggable={false}
          />
          {hasAsh && (isVolcano || airportName) ? (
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
