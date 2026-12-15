import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom',
    include: ['src/**/*.test.{ts,tsx}'],
    setupFiles: ['./src/test/setup.ts'],
    // forks: each file gets a clean process — avoids jest-dom matcher flake
    // when vmThreads reuse workers under husky/pre-push load.
    pool: 'forks',
    coverage: {
      provider: 'v8',
      reporter: ['text', 'html', 'lcov', 'json-summary'],
      reportsDirectory: './coverage',
      // Gate ≥90% on logic layers até T-57 (depois: include src/** + thresholds 100%).
      // Thin React views: E2E (T-40/T-41) + unitários dedicados em T-57 para Sonar 100%.
      include: [
        'src/infrastructure/**/*.{ts,tsx}',
        'src/viewmodels/**/*.{ts,tsx}',
        'src/ui/**/*.{ts,tsx}',
      ],
      thresholds: {
        lines: 90,
        statements: 90,
        functions: 90,
        branches: 70,
      },
    },
  },
});
