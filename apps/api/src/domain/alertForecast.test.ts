import { describe, expect, it } from 'vitest';
import {
  deriveStatus,
  forecastAlerts,
  type AirportPlacement,
} from './alertForecast.js';
import { Cell } from './cell.js';

const volcano = Cell.create(5, 5);
const airports: AirportPlacement[] = [
  {
    name: 'Aeroporto Internacional de São Paulo-Guarulhos',
    cell: Cell.create(5, 8), // manhattan 3 → dayAffected 4
  },
  {
    name: 'Aeroporto de Congonhas',
    cell: Cell.create(5, 6), // manhattan 1 → dayAffected 2
  },
  {
    name: 'Aeroporto Internacional do Galeão',
    cell: Cell.create(10, 10), // manhattan 10 → dayAffected 11
  },
];
const n = 20;

describe('alertForecast (RF-03, RN-07, RN-09)', () => {
  it('deriveStatus maps day vs activeDays', () => {
    expect(deriveStatus(0, 5)).toBe('day0');
    expect(deriveStatus(1, 5)).toBe('erupting');
    expect(deriveStatus(5, 5)).toBe('erupting');
    expect(deriveStatus(6, 5)).toBe('activityEnded');
    expect(deriveStatus(7, 5)).toBe('cleared');
  });

  it('day 0 returns empty alerts', () => {
    expect(forecastAlerts('day0', 0, 5, volcano, airports, n)).toEqual([]);
  });

  it('erupting day 1: countdown geometry, no ash yet', () => {
    const alerts = forecastAlerts('erupting', 1, 5, volcano, airports, n);
    expect(alerts).toHaveLength(3);
    const near = alerts.find((a) => a.airport === 'Aeroporto de Congonhas');
    expect(near).toMatchObject({ daysUntilAffected: 1, affected: false });
    const mid = alerts.find(
      (a) => a.airport === 'Aeroporto Internacional de São Paulo-Guarulhos',
    );
    expect(mid).toMatchObject({ daysUntilAffected: 3, affected: false });
  });

  it('erupting day 2: near airport affected with daysUntil 0', () => {
    const alerts = forecastAlerts('erupting', 2, 5, volcano, airports, n);
    const near = alerts.find((a) => a.airport === 'Aeroporto de Congonhas');
    expect(near).toMatchObject({ daysUntilAffected: 0, affected: true });
  });

  it('countdown ignores activeDays while erupting (RN-09)', () => {
    const short = forecastAlerts('erupting', 1, 2, volcano, airports, n);
    const long = forecastAlerts('erupting', 1, 20, volcano, airports, n);
    expect(short.map((a) => ('daysUntilAffected' in a ? a.daysUntilAffected : -1))).toEqual(
      long.map((a) => ('daysUntilAffected' in a ? a.daysUntilAffected : -1)),
    );
  });

  it('activityEnded / cleared: outcome without daysUntil', () => {
    const ended = forecastAlerts('activityEnded', 6, 5, volcano, airports, n);
    for (const a of ended) {
      expect(a).not.toHaveProperty('daysUntilAffected');
      expect(['affected', 'notAffected']).toContain(
        (a as { outcome: string }).outcome,
      );
    }
    const cong = ended.find((a) => a.airport === 'Aeroporto de Congonhas');
    expect(cong).toMatchObject({ outcome: 'affected' }); // m=1 ≤ radius 4
    const far = ended.find(
      (a) => a.airport === 'Aeroporto Internacional do Galeão',
    );
    expect(far).toMatchObject({ outcome: 'notAffected' }); // m=10 > radius 4

    const cleared = forecastAlerts('cleared', 7, 5, volcano, airports, n);
    expect(cleared.find((a) => a.airport === 'Aeroporto de Congonhas')).toMatchObject({
      outcome: 'affected',
    });
  });
});
