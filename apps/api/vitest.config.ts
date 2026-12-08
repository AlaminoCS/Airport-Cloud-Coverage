import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    environment: 'node',
    include: ['src/**/*.test.ts'],
    coverage: {
      provider: 'v8',
      reporter: ['text', 'html', 'lcov', 'json-summary'],
      reportsDirectory: './coverage',
      // Meta ≥ 90% (constitution); enforce only in T-44 via .github/coverage-enforce
      thresholds: undefined,
    },
  },
});
