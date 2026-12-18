import type { ApplicationBuilderOptions } from '@angular/build';

/**
 * The options that the `@daffodil/docs:application` builder adds to the options of `@angular/build:application`.
 */
export interface DaffDocsApplicationDocsOptions {
  /**
   * The docs config file, relative to the workspace root.
   * Defaults to a `docs.config.ts`, `.mts`, `.mjs`, `.js` or `.json` in the root of the project.
   */
  docsConfig?: string;
  /**
   * Where the `outDir` of the docs config is copied to in the output of the app. Defaults to `/assets`.
   */
  docsAssetsOutput?: string;
  /**
   * Globs of the files in the `outDir` of the docs config that are not copied to the app,
   * relative to the `outDir`, like `docs/search-index/**`.
   */
  docsAssetsIgnore?: Array<string>;
}

/**
 * The options of the `@daffodil/docs:application` builder:
 * the options of `@angular/build:application` and the docs options.
 * The `build-schemas` target makes their JSON schema with `../schema/builder-schemas.ts`.
 */
export type DaffDocsApplicationBuilderOptions = ApplicationBuilderOptions & DaffDocsApplicationDocsOptions;
