import {
  describe,
  expect,
  it,
} from 'vitest';

import {
  DAFF_DOCS_FINGERPRINT_FILE,
  DAFF_DOCS_MANIFEST_FILE,
  DAFF_DOCS_OG_IMAGES_FILE,
} from '@daffodil/docs-compiler';

import { daffDocsApplicationOptions } from './options.ts';

describe('daffDocsApplicationOptions', () => {
  it('removes the docs options and adds the outDir of the docs config to the assets', () => {
    const options = daffDocsApplicationOptions(
      {
        tsConfig: 'apps/site/tsconfig.app.json',
        docsConfig: 'apps/site/docs.config.ts',
        docsAssetsIgnore: ['docs/search-index/**'],
        assets: ['apps/site/src/favicon.ico'],
      },
      { root: '/work', outDir: '/work/dist/docs-assets', collections: []},
      '/work',
    );

    expect(options).toEqual({
      tsConfig: 'apps/site/tsconfig.app.json',
      assets: [
        'apps/site/src/favicon.ico',
        { glob: '**/*', input: 'dist/docs-assets', output: '/assets', ignore: ['.docs-compiler.json', '.docs-compiler-fingerprint.json*', '.docs-compiler-og.json', 'docs/search-index/**']},
      ],
    });
  });

  it('leaves the manifest of the compiler out of the assets, with and without docsAssetsIgnore', () => {
    const without = daffDocsApplicationOptions(
      { tsConfig: 'tsconfig.json' },
      { root: '/work', outDir: '/work/dist/docs-assets', collections: []},
      '/work',
    );
    const withIgnore = daffDocsApplicationOptions(
      { tsConfig: 'tsconfig.json', docsAssetsIgnore: ['docs/search-index/**']},
      { root: '/work', outDir: '/work/dist/docs-assets', collections: []},
      '/work',
    );

    expect(without.assets).toEqual([{ glob: '**/*', input: 'dist/docs-assets', output: '/assets', ignore: [DAFF_DOCS_MANIFEST_FILE, `${DAFF_DOCS_FINGERPRINT_FILE}*`, DAFF_DOCS_OG_IMAGES_FILE]}]);
    expect(withIgnore.assets).toEqual([
      { glob: '**/*', input: 'dist/docs-assets', output: '/assets', ignore: [DAFF_DOCS_MANIFEST_FILE, `${DAFF_DOCS_FINGERPRINT_FILE}*`, DAFF_DOCS_OG_IMAGES_FILE, 'docs/search-index/**']},
    ]);
  });

  it('copies the docs to docsAssetsOutput', () => {
    const options = daffDocsApplicationOptions(
      { tsConfig: 'tsconfig.json', docsAssetsOutput: '/' },
      { root: '/work', outDir: '/work/site/docs-out', collections: []},
      '/work',
    );

    expect(options.assets).toEqual([{ glob: '**/*', input: 'site/docs-out', output: '/', ignore: ['.docs-compiler.json', '.docs-compiler-fingerprint.json*', '.docs-compiler-og.json']}]);
  });

  it('adds the routes file of the docs to the prerendered routes', () => {
    const options = daffDocsApplicationOptions(
      { tsConfig: 'tsconfig.json', server: 'src/main.server.ts', prerender: true },
      { root: '/work', outDir: '/work/dist/docs-assets', collections: []},
      '/work',
    );

    expect(options.prerender).toEqual({ routesFile: 'dist/docs-assets/docs/renderableRoutes.txt' });
  });

  it('adds the routesFile of the docs config to the prerendered routes', () => {
    const options = daffDocsApplicationOptions(
      { tsConfig: 'tsconfig.json', server: 'src/main.server.ts', prerender: true },
      { root: '/work', outDir: '/work/dist/docs-assets', routesFile: 'site/routes.txt', collections: []},
      '/work',
    );

    expect(options.prerender).toEqual({ routesFile: 'dist/docs-assets/site/routes.txt' });
  });

  it('keeps the prerender options of the app', () => {
    const options = daffDocsApplicationOptions(
      { tsConfig: 'tsconfig.json', server: 'src/main.server.ts', prerender: { discoverRoutes: false, routesFile: 'routes.txt' }},
      { root: '/work', outDir: '/work/dist/docs-assets', collections: []},
      '/work',
    );

    expect(options.prerender).toEqual({ discoverRoutes: false, routesFile: 'routes.txt' });
  });

  it('does not prerender an app that is not prerendered', () => {
    const options = daffDocsApplicationOptions(
      { tsConfig: 'tsconfig.json' },
      { root: '/work', outDir: '/work/dist/docs-assets', collections: []},
      '/work',
    );

    expect(options.prerender).toBeUndefined();
  });

  it('does not add prerender options with outputMode, which takes the prerendered routes from the server routes', () => {
    const options = daffDocsApplicationOptions(
      { tsConfig: 'tsconfig.json', server: 'src/main.server.ts', outputMode: <any>'static' },
      { root: '/work', outDir: '/work/dist/docs-assets', collections: []},
      '/work',
    );

    expect(options.prerender).toBeUndefined();
    expect(options.outputMode).toEqual('static');
  });
});
