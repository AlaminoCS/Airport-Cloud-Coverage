import { describe, expect, it } from 'vitest';
import { gridAssets } from '../ui/assets';
import { resolveCellVisual } from './gridCellVisual';

describe('resolveCellVisual (RF-05)', () => {
  it('uses cloud as base for ash-only cells', () => {
    const v = resolveCellVisual({
      row: 1,
      col: 2,
      isVolcano: false,
      hasAsh: true,
    });
    expect(v.base).toBe(gridAssets.cloud);
    expect(v.ashOverlay).toBe(false);
    expect(v.kind).toBe('ash');
  });

  it('keeps airport/volcano legible with ash overlay', () => {
    const airport = resolveCellVisual({
      row: 0,
      col: 3,
      isVolcano: false,
      airportName: 'Aeroporto de Congonhas',
      hasAsh: true,
    });
    expect(airport.base).toBe(gridAssets.airport);
    expect(airport.ashOverlay).toBe(true);

    const volcano = resolveCellVisual({
      row: 0,
      col: 0,
      isVolcano: true,
      hasAsh: true,
    });
    expect(volcano.base).toBe(gridAssets.volcano);
    expect(volcano.ashOverlay).toBe(true);
  });

  it('does not invent ash without DTO flag', () => {
    const v = resolveCellVisual({
      row: 5,
      col: 5,
      isVolcano: false,
      hasAsh: false,
    });
    expect(v.kind).toBe('grass');
    expect(v.base).toBe(gridAssets.grass);
  });
});
