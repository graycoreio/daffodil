import type {
  BuilderContext,
  BuilderOutput,
} from '@angular-devkit/architect';
import {
  firstValueFrom,
  take,
  toArray,
} from 'rxjs';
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

import { daffDocsCompileBuilder } from './compile.ts';
import type { DaffDocsStartDocs } from '../dev-server/docs-thread.ts';
import { daffDocsStatusLine } from '../shared/status-line.ts';

vi.mock('@daffodil/docs-compiler', () => ({
  DAFF_DOCS_ROUTES_FILE: 'docs/renderableRoutes.txt',
  daffDocsLoadConfig: vi.fn(),
  daffDocsCreateCompiler: vi.fn(),
  daffDocsLogBuild: vi.fn(),
  daffDocsRenderOgImages: vi.fn(),
}));

vi.mock('../shared/status-line.ts', () => {
  const status = { start: vi.fn(), stop: vi.fn() };
  return { daffDocsStatusLine: () => status };
});

const compile = vi.fn<() => Promise<DaffDocsBuildResult>>();

describe('daffDocsCompileBuilder', () => {
  beforeEach(() => {
    vi.mocked(daffDocsLoadConfig).mockReset();
    compile.mockReset();
    vi.mocked(daffDocsCreateCompiler).mockReset().mockReturnValue(<DaffDocsCompiler><unknown>{ build: compile });
    vi.mocked(daffDocsLogBuild).mockReset();
    vi.mocked(daffDocsRenderOgImages).mockReset();
  });

  it('compiles the docs and renders the Open Graph images', async () => {
    const openGraph = { title: 'Site', logo: 'logo.svg', fonts: []};
    const result = <DaffDocsBuildResult><unknown>{ written: ['a.json']};
    vi.mocked(daffDocsLoadConfig).mockResolvedValue({ root: '/work', outDir: 'dist/docs', collections: [], openGraph });
    compile.mockResolvedValue(result);
    const context = <BuilderContext><unknown>{ workspaceRoot: '/work', logger: { error: vi.fn() }};

    const output = await firstValueFrom(daffDocsCompileBuilder({ config: 'docs.config.ts' }, context));

    expect(output).toEqual({ success: true });
    expect(daffDocsCreateCompiler).toHaveBeenCalledWith({ root: '/work', outDir: '/work/dist/docs', collections: [], openGraph }, { force: false });
    expect(daffDocsLogBuild).toHaveBeenCalledWith(result);
    expect(daffDocsRenderOgImages).toHaveBeenCalledWith(openGraph, '/work', '/work/dist/docs', 'docs/renderableRoutes.txt');
  });

  it('does not render the Open Graph images with skipOgImages', async () => {
    vi.mocked(daffDocsLoadConfig).mockResolvedValue({
      root: '/work',
      outDir: 'dist/docs',
      collections: [],
      openGraph: { title: 'Site', logo: 'logo.svg', fonts: []},
    });
    compile.mockResolvedValue(<DaffDocsBuildResult><unknown>{ written: []});
    const context = <BuilderContext><unknown>{ workspaceRoot: '/work', logger: { error: vi.fn() }};

    const output = await firstValueFrom(daffDocsCompileBuilder({ config: 'docs.config.ts', skipOgImages: true }, context));

    expect(output).toEqual({ success: true });
    expect(daffDocsRenderOgImages).not.toHaveBeenCalled();
  });

  it('writes to outDir instead of the outDir of the config', async () => {
    vi.mocked(daffDocsLoadConfig).mockResolvedValue({ root: '/work', outDir: 'dist/docs', collections: []});
    compile.mockResolvedValue(<DaffDocsBuildResult><unknown>{ written: []});
    const context = <BuilderContext><unknown>{ workspaceRoot: '/work', logger: { error: vi.fn() }};

    await firstValueFrom(daffDocsCompileBuilder({ config: 'docs.config.ts', outDir: 'tmp/out' }, context));

    expect(daffDocsCreateCompiler).toHaveBeenCalledWith({ root: '/work', outDir: '/work/tmp/out', collections: []}, { force: false });
  });

  it('compiles the docs even if they are up to date with force', async () => {
    vi.mocked(daffDocsLoadConfig).mockResolvedValue({ root: '/work', outDir: 'dist/docs', collections: []});
    compile.mockResolvedValue(<DaffDocsBuildResult><unknown>{ written: []});
    const context = <BuilderContext><unknown>{ workspaceRoot: '/work', logger: { error: vi.fn() }};

    await firstValueFrom(daffDocsCompileBuilder({ config: 'docs.config.ts', force: true }, context));

    expect(daffDocsCreateCompiler).toHaveBeenCalledWith({ root: '/work', outDir: '/work/dist/docs', collections: []}, { force: true });
  });

  it('logs the error and fails when the build fails', async () => {
    vi.mocked(daffDocsLoadConfig).mockResolvedValue({ root: '/work', outDir: 'dist/docs', collections: []});
    compile.mockRejectedValue(new Error('broken link'));
    const context = <BuilderContext><unknown>{ workspaceRoot: '/work', logger: { error: vi.fn() }};

    const output = await firstValueFrom(daffDocsCompileBuilder({ config: 'docs.config.ts' }, context));

    expect(output).toEqual({ success: false });
    expect(context.logger.error).toHaveBeenCalledWith('broken link');
  });

  it('emits after every build in watch mode, and keeps watching after a build fails or the config fails to load', async () => {
    const result = <DaffDocsBuildResult><unknown>{ written: ['a.json']};
    const startDocs = vi.fn<DaffDocsStartDocs>((location, events) => {
      events.onBuild(result);
      events.onError('broken link', 'build');
      events.onReload?.();
      events.onError('Unexpected token', 'config');
      events.onBuild(result);
      return { config: new Promise(() => undefined), served: vi.fn(), close: vi.fn().mockResolvedValue(undefined) };
    });
    const context = <BuilderContext><unknown>{ workspaceRoot: '/work', logger: { error: vi.fn() }};

    const outputs = await firstValueFrom(daffDocsCompileBuilder({ config: 'docs.config.ts', watch: true, outDir: 'dist/other', force: true }, context, startDocs)
      .pipe(take(4), toArray()));

    expect(outputs).toEqual(<Array<BuilderOutput>>[{ success: true }, { success: false }, { success: false }, { success: true }]);
    expect(startDocs).toHaveBeenCalledWith(
      { file: 'docs.config.ts', cwd: '/work', workspaceRoot: '/work' },
      expect.anything(),
      { outDir: 'dist/other', force: true, waitForServed: false },
    );
    expect(compile).not.toHaveBeenCalled();
    expect(daffDocsLogBuild).toHaveBeenCalledTimes(2);
    expect(context.logger.error).toHaveBeenCalledWith('broken link');
    expect(context.logger.error).toHaveBeenCalledWith('Unexpected token');
    expect(daffDocsStatusLine().start).toHaveBeenCalledWith('Reloading docs');
  });

  it('stops watching when the builder stops', async () => {
    const close = vi.fn().mockResolvedValue(undefined);
    const startDocs: DaffDocsStartDocs = (location, events) => {
      setTimeout(() => events.onBuild(<DaffDocsBuildResult><unknown>{ written: []}));
      return { config: new Promise(() => undefined), served: vi.fn(), close };
    };
    const context = <BuilderContext><unknown>{ workspaceRoot: '/work', logger: { error: vi.fn() }};
    const builder = daffDocsCompileBuilder({ config: 'docs.config.ts', watch: true }, context, startDocs);

    await firstValueFrom(builder);
    // firstValueFrom unsubscribes after the first output, which stops the builder
    await vi.waitFor(() => expect(close).toHaveBeenCalledTimes(1));
  });
});
