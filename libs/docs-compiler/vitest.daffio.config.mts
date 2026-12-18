import { defineConfig } from 'vitest/config';

/**
 * Builds the docs of daff.io and checks them against the contract.
 * It is slow, so it is its own target, `test:daffio`.
 */
export default defineConfig({
  test: {
    include: ['integration-tests/daffio/**/*.spec.ts'],
  },
});
