import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vitest/config';

const source = (path: string): string => fileURLToPath(new URL(`../../../libs/${path}`, import.meta.url));

export default defineConfig({
  resolve: {
    // test against the sources of @daffodil/docs-compiler and its contract entry point, so that tests don't need a build
    alias: [
      { find: /^@daffodil\/docs-compiler$/, replacement: source('docs-compiler/src/index.ts') },
      { find: /^@daffodil\/docs-compiler\/contract$/, replacement: source('docs-compiler/src/contract/index.ts') },
    ],
  },
  test: {
    include: ['**/*.spec.ts'],
  },
});
