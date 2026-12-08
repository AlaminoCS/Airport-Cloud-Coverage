export const AIRPORT_NAMES = [
  'Aeroporto Internacional de São Paulo-Guarulhos',
  'Aeroporto de Congonhas',
  'Aeroporto Internacional do Galeão',
] as const;

export type AirportName = (typeof AIRPORT_NAMES)[number];

export function isAirportName(value: string): value is AirportName {
  return (AIRPORT_NAMES as readonly string[]).includes(value);
}
