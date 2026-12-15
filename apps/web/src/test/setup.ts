import { cleanup } from '@testing-library/react';
import { afterEach, expect } from 'vitest';
import * as matchers from '@testing-library/jest-dom/matchers';

// Extend the same ESM `expect` instance that tests import from 'vitest'
// (avoids CJS/ESM dual-instance flake with `@testing-library/jest-dom/vitest`).
expect.extend(matchers);

afterEach(() => {
  cleanup();
});
