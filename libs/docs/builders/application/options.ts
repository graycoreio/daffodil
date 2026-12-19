import type { ApplicationBuilderOptions } from '@angular/build';
import * as path from 'node:path';

import {
  DAFF_DOCS_FINGERPRINT_FILE,
  DAFF_DOCS_MANIFEST_FILE,
  DAFF_DOCS_OG_IMAGES_FILE,
  DAFF_DOCS_ROUTES_FILE,
  type DaffDocsConfig,
} from '@daffodil/docs-compiler';

import type { DaffDocsApplicationBuilderOptions } from './schema.ts';

/**
 * The name of the `application` builder, as a target names it.
 */
export const DAFF_DOCS_APPLICATION_BUILDER = '@daffodil/docs:application';

/**
 * Returns a path relative to the workspace root, with forward slashes, as the options of `@angular/build:application` take them.
 */
const fromWorkspace = (workspaceRoot: string, file: string): string =>
  path.relative(workspaceRoot, file).split(path.sep).join('/');

/**
 * Turns the options of the `application` builder into the options of `@angular/build:application`.
 *
 * The docs options are removed.
 * The `outDir` of the docs config is added to the assets, without the files that `docsAssetsIgnore` lists
 * and without the manifest and the fingerprint of the compiler, which only the compiler reads.
 * When the app is prerendered without `outputMode`, the routes file of the docs is added to the prerendered routes.
 * It is the `routesFile` of the config, or {@link DAFF_DOCS_ROUTES_FILE} for a config that has none.
 * With `outputMode`, Angular takes the prerendered routes from the server routes of the app only.
 *
 * @param options the options of the `application` builder.
 * @param config the docs config, with an absolute `outDir`.
 * @param workspaceRoot the absolute path of the workspace root.
 */
export const daffDocsApplicationOptions = (
  options: DaffDocsApplicationBuilderOptions,
  config: DaffDocsConfig,
  workspaceRoot: string,
): ApplicationBuilderOptions => {
  const { docsConfig, docsAssetsOutput = '/assets', docsAssetsIgnore = [], ...applicationOptions } = options;
  const prerender = applicationOptions.prerender;

  return {
    ...applicationOptions,
    assets: [
      ...applicationOptions.assets ?? [],
      {
        glob: '**/*',
        input: fromWorkspace(workspaceRoot, config.outDir),
        output: docsAssetsOutput,
        ignore: [DAFF_DOCS_MANIFEST_FILE, `${DAFF_DOCS_FINGERPRINT_FILE}*`, DAFF_DOCS_OG_IMAGES_FILE, ...docsAssetsIgnore],
      },
    ],
    ...!applicationOptions.outputMode && prerender
      ? {
        prerender: {
          routesFile: fromWorkspace(workspaceRoot, path.resolve(config.outDir, config.routesFile ?? DAFF_DOCS_ROUTES_FILE)),
          ...prerender === true ? {} : prerender,
        },
      }
      : {},
  };
};
