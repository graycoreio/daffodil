import type { DevServerBuilderOptions } from '@angular/build';

/**
 * The options of the `@daffodil/docs:dev-server` builder:
 * the options of `@angular/build:dev-server` and the docs config.
 * The `build-schemas` target makes their JSON schema with `../schema/builder-schemas.ts`.
 */
export type DaffDocsDevServerBuilderOptions = DevServerBuilderOptions & {
  /**
   * The docs config file, relative to the workspace root.
   * Defaults to a `docs.config.ts`, `.mts`, `.mjs`, `.js` or `.json` in the root of the project.
   */
  docsConfig?: string;
};
