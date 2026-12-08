import { describe, expect, it } from 'vitest';
import { isSimulationStatus, SIMULATION_STATUSES } from './simulationStatus.js';

describe('SIMULATION_STATUSES', () => {
  it('exposes serializable english status values', () => {
    expect(SIMULATION_STATUSES).toEqual([
      'day0',
      'erupting',
      'activityEnded',
      'cleared',
    ]);
  });

  it('type-guards status values', () => {
    expect(isSimulationStatus('erupting')).toBe(true);
    expect(isSimulationStatus('Day0')).toBe(false);
  });
});
