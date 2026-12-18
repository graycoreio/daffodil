import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    include: ['{src,integration-tests}/**/*.spec.ts'],
    exclude: ['integration-tests/daffio/**'],
  },
});
