import grassUrl from './grass.webp';
import airportUrl from './airport.webp';
import volcanoUrl from './volcano.webp';
import cloudUrl from './cloud.webp';

export const gridAssets = {
  grass: grassUrl,
  airport: airportUrl,
  volcano: volcanoUrl,
  cloud: cloudUrl,
} as const;

export type GridAssetName = keyof typeof gridAssets;
