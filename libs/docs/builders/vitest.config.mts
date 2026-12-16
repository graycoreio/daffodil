import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  resolve: {
    // test against the sources of @daffodil/docs-compiler, so that tests don't need a build
    alias: [
      { find: /^@daffodil\/docs-compiler$/, replacement: fileURLToPath(new URL('../../docs-compiler/src/index.ts', import.meta.url)) },
    ],
  },
  test: {
    include: ['**/*.spec.ts'],
  },
});
