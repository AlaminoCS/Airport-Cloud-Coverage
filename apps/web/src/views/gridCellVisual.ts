import { gridAssets, type GridAssetName } from '../ui/assets';

/**
 * Visual precedence for a map cell (RF-05):
 * 1. Base is always grass.
 * 2. Entity (volcano | airport) replaces grass when present.
 * 3. Ash (`cloud`) replaces grass when no entity; when an entity is present,
 *    ash is drawn as a semi-transparent overlay so airport/volcano stay legible.
 * Expansion geometry comes only from `ashCells` in the DTO — never computed here.
 */
export type CellVisual = {
  base: string;
  ashOverlay: boolean;
  label: string;
  kind: 'grass' | 'volcano' | 'airport' | 'ash';
};

export function resolveCellVisual(input: {
  row: number;
  col: number;
  isVolcano: boolean;
  airportName?: string;
  hasAsh: boolean;
}): CellVisual {
  const { row, col, isVolcano, airportName, hasAsh } = input;

  if (isVolcano) {
    return {
      base: gridAssets.volcano,
      ashOverlay: hasAsh,
      label: hasAsh ? `vulcão com cinza ${row},${col}` : `vulcão ${row},${col}`,
      kind: 'volcano',
    };
  }

  if (airportName) {
    return {
      base: gridAssets.airport,
      ashOverlay: hasAsh,
      label: hasAsh ? `${airportName} (cinza)` : airportName,
      kind: 'airport',
    };
  }

  if (hasAsh) {
    return {
      base: gridAssets.cloud,
      ashOverlay: false,
      label: `cinza ${row},${col}`,
      kind: 'ash',
    };
  }

  return {
    base: gridAssets.grass,
    ashOverlay: false,
    label: `grama ${row},${col}`,
    kind: 'grass',
  };
}

export type { GridAssetName };
