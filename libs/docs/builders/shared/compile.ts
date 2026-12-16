import {
  DAFF_DOCS_ROUTES_FILE,
  daffDocsCreateCompiler,
  daffDocsLogBuild,
  daffDocsRenderOgImages,
} from '@daffodil/docs-compiler';

import type { DaffDocsBuilderConfig } from './load-config.ts';

/**
 * Compiles the docs of a loaded config once, unless they are up to date, then renders the Open Graph images if the config has `openGraph`.
 *
 * @param loaded the config, as {@link daffDocsBuilderLoadConfig} returns it.
 * @param skipOgImages whether to skip the Open Graph images.
 * @param force whether to compile the docs even if they are up to date.
 */
export const daffDocsBuilderCompile = async ({ config, root }: DaffDocsBuilderConfig, skipOgImages = false, force = false): Promise<void> => {
  daffDocsLogBuild(await daffDocsCreateCompiler(config, { force }).build());
  if (config.openGraph && !skipOgImages) {
    await daffDocsRenderOgImages(config.openGraph, root, config.outDir, config.routesFile ?? DAFF_DOCS_ROUTES_FILE);
  }
};
