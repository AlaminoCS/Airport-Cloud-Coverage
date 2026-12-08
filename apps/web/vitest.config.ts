import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom',
    include: ['src/**/*.test.{ts,tsx}'],
    setupFiles: ['./src/test/setup.ts'],
    coverage: {
      provider: 'v8',
      reporter: ['text', 'html', 'lcov', 'json-summary'],
      reportsDirectory: './coverage',
      // Gate ≥90% on logic layers (MVVM: infrastructure + viewmodels + assets).
      // Thin React views are covered by E2E (T-40/T-41).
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
