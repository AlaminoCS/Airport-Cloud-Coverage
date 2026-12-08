import { describe, expect, it } from 'vitest';
import { gridAssets } from './index';

describe('gridAssets', () => {
  it('exports grass, airport, volcano and cloud', () => {
    expect(Object.keys(gridAssets).sort()).toEqual(
      ['airport', 'cloud', 'grass', 'volcano'].sort(),
    );
    for (const url of Object.values(gridAssets)) {
      expect(typeof url).toBe('string');
      expect(url.length).toBeGreaterThan(0);
    }
  });
});
