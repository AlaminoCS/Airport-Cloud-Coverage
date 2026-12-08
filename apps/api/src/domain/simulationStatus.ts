export const SIMULATION_STATUSES = [
  'day0',
  'erupting',
  'activityEnded',
  'cleared',
] as const;

export type SimulationStatus = (typeof SIMULATION_STATUSES)[number];

export function isSimulationStatus(value: string): value is SimulationStatus {
  return (SIMULATION_STATUSES as readonly string[]).includes(value);
}
