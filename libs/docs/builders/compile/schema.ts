/**
 * The options of the `@daffodil/docs:compile` builder.
 * They match `schema.json`.
 */
export interface DaffDocsCompileBuilderOptions {
  /**
   * The docs config file, relative to the workspace root.
   * Defaults to a `docs.config.ts`, `.mts`, `.mjs`, `.js` or `.json` in the root of the project.
   */
  config?: string;
  /**
   * Whether to compile again when a source file changes.
   */
  watch?: boolean;
  /**
   * The folder to write the docs to, relative to the workspace root, instead of the `outDir` of the config.
   */
  outDir?: string;
  /**
   * Whether to skip the Open Graph images. They are only rendered when `watch` is off.
   */
  skipOgImages?: boolean;
  /**
   * Whether to compile the docs even if they are up to date.
   */
  force?: boolean;
}
