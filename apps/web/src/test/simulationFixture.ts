import type { SimulationDto } from '../infrastructure/api';

/** Shared test fixture — keep web unit tests DRY (T-55). */
export function simulationFixture(
  overrides: Partial<SimulationDto> = {},
): SimulationDto {
  return {
    id: '550e8400-e29b-41d4-a716-446655440000',
    sideLength: 40,
    currentDay: 0,
    status: 'day0',
    volcano: { row: 0, col: 0 },
    airports: [],
    ashCells: [],
    alerts: [],
    messages: [],
    controls: { canAdvance: true, canRewind: false, canRestart: true },
    ...overrides,
  };
}
