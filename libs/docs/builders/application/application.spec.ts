import type { ApplicationBuilderOptions } from '@angular/build';
import type {
  BuilderContext,
  BuilderOutput,
} from '@angular-devkit/architect';
import {
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from 'vitest';

import {
  type DaffDocsBuildResult,
  type DaffDocsCompiler,
  daffDocsCreateCompiler,
  daffDocsLoadConfig,
  daffDocsLogBuild,
  daffDocsRenderOgImages,
} from '@daffodil/docs-compiler';

import { daffDocsApplicationBuilder } from './application.ts';

vi.mock('@daffodil/docs-compiler', () => ({
  DAFF_DOCS_ROUTES_FILE: 'docs/renderableRoutes.txt',
  DAFF_DOCS_FINGERPRINT_FILE: '.docs-compiler-fingerprint.json',
  DAFF_DOCS_MANIFEST_FILE: '.docs-compiler.json',
  DAFF_DOCS_OG_IMAGES_FILE: '.docs-compiler-og.json',
  daffDocsLoadConfig: vi.fn(),
  daffDocsCreateCompiler: vi.fn(),
  daffDocsLogBuild: vi.fn(),
  daffDocsRenderOgImages: vi.fn(),
}));

vi.mock('@angular/build', () => ({
  buildApplication: vi.fn(),
}));

const compile = vi.fn<() => Promise<DaffDocsBuildResult>>();

describe('daffDocsApplicationBuilder', () => {
  beforeEach(() => {
    vi.mocked(daffDocsLoadConfig).mockReset();
    compile.mockReset();
    vi.mocked(daffDocsCreateCompiler).mockReset().mockReturnValue(<DaffDocsCompiler><unknown>{ build: compile });
    vi.mocked(daffDocsLogBuild).mockReset();
    vi.mocked(daffDocsRenderOgImages).mockReset();
  });

  it('compiles the docs and renders the Open Graph images, then builds the app with the docs as assets', async () => {
    const calls: Array<string> = [];
    const openGraph = { title: 'Site', logo: 'logo.svg', fonts: []};
    const result = <DaffDocsBuildResult><unknown>{ written: ['a.json']};
    vi.mocked(daffDocsLoadConfig).mockResolvedValue({ root: '/work', outDir: 'dist/docs', collections: [], openGraph });
    compile.mockImplementation(async () => {
      calls.push('compile');
      return result;
    });
    vi.mocked(daffDocsRenderOgImages).mockImplementation(async () => {
      calls.push('og');
      return { rendered: [], reused: 0, removed: []};
    });
    const build = vi.fn(async function* (options: ApplicationBuilderOptions): AsyncIterable<BuilderOutput> {
      calls.push('build');
      yield { success: true };
    });
    const context = <BuilderContext><unknown>{ workspaceRoot: '/work', logger: { error: vi.fn() }};

    const outputs: Array<BuilderOutput> = [];
    for await (const output of daffDocsApplicationBuilder(
      { tsConfig: 'apps/site/tsconfig.app.json', docsConfig: 'apps/site/docs.config.ts', docsAssetsIgnore: ['docs/search-index/**']},
      context,
      build,
    )) {
      outputs.push(output);
    }

    expect(calls).toEqual(['compile', 'og', 'build']);
    expect(daffDocsLoadConfig).toHaveBeenCalledWith('apps/site/docs.config.ts', '/work');
    expect(daffDocsCreateCompiler).toHaveBeenCalledWith({ root: '/work', outDir: '/work/dist/docs', collections: [], openGraph }, { force: false });
    expect(daffDocsLogBuild).toHaveBeenCalledWith(result);
    expect(daffDocsRenderOgImages).toHaveBeenCalledWith(openGraph, '/work', '/work/dist/docs', 'docs/renderableRoutes.txt');
    expect(build).toHaveBeenCalledWith(
      {
        tsConfig: 'apps/site/tsconfig.app.json',
        assets: [{ glob: '**/*', input: 'dist/docs', output: '/assets', ignore: ['.docs-compiler.json', '.docs-compiler-fingerprint.json*', '.docs-compiler-og.json', 'docs/search-index/**']}],
      },
      context,
    );
    expect(outputs).toEqual([{ success: true }]);
  });

  it('logs the error and does not build the app when the docs build fails', async () => {
    vi.mocked(daffDocsLoadConfig).mockResolvedValue({ root: '/work', outDir: 'dist/docs', collections: []});
    compile.mockRejectedValue(new Error('broken link'));
    const build = vi.fn();
    const context = <BuilderContext><unknown>{ workspaceRoot: '/work', logger: { error: vi.fn() }};

    const outputs: Array<BuilderOutput> = [];
    for await (const output of daffDocsApplicationBuilder({ tsConfig: 'tsconfig.json', docsConfig: 'docs.config.ts' }, context, build)) {
      outputs.push(output);
    }

    expect(outputs).toEqual([{ success: false }]);
    expect(context.logger.error).toHaveBeenCalledWith('broken link');
    expect(build).not.toHaveBeenCalled();
  });
});
