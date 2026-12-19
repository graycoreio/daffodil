import type {
  DevServerBuilderOptions,
  DevServerBuilderOutput,
} from '@angular/build';
import type { BuilderContext } from '@angular-devkit/architect';
import * as fs from 'node:fs';
import * as os from 'node:os';
import * as path from 'node:path';
import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from 'vitest';

import {
  type DaffDocsBuildResult,
  daffDocsLogBuild,
} from '@daffodil/docs-compiler';

import { daffDocsDevServerBuilder } from './dev-server.ts';
import type {
  DaffDocsServedConfig,
  DaffDocsStartDocs,
} from './docs-thread.ts';
import { daffDocsStatusLine } from '../shared/status-line.ts';

vi.mock('@daffodil/docs-compiler', () => ({
  DAFF_DOCS_ROUTES_FILE: 'docs/renderableRoutes.txt',
  DAFF_DOCS_FINGERPRINT_FILE: '.docs-compiler-fingerprint.json',
  DAFF_DOCS_MANIFEST_FILE: '.docs-compiler.json',
  DAFF_DOCS_OG_IMAGES_FILE: '.docs-compiler-og.json',
  daffDocsLogBuild: vi.fn(),
}));

vi.mock('@angular/build', () => ({
  executeDevServerBuilder: vi.fn(),
}));

vi.mock('../shared/status-line.ts', () => {
  const status = { start: vi.fn(), stop: vi.fn() };
  return { daffDocsStatusLine: () => status };
});

describe('daffDocsDevServerBuilder', () => {
  let workspace: string;

  beforeEach(() => {
    vi.mocked(daffDocsLogBuild).mockReset();
    workspace = fs.mkdtempSync(path.join(os.tmpdir(), 'daff-docs-dev-server-'));
  });

  afterEach(() => {
    fs.rmSync(workspace, { recursive: true, force: true });
  });

  it('starts the docs and the dev server at once, without waiting for the docs, and tells the docs once the app is served', async () => {
    const calls: Array<string> = [];
    const startDocs = vi.fn<DaffDocsStartDocs>(() => {
      calls.push('docs');
      // the docs never load
      return { config: new Promise<DaffDocsServedConfig>(() => undefined), served: () => calls.push('served'), close: vi.fn().mockResolvedValue(undefined) };
    });
    const startDevServer = vi.fn(async function* (options: DevServerBuilderOptions): AsyncIterable<DevServerBuilderOutput> {
      calls.push('serve');
      yield { success: true, baseUrl: 'http://localhost:4310/' };
    });
    const context = <BuilderContext><unknown>{
      workspaceRoot: '/work',
      logger: { error: vi.fn() },
      addTeardown: vi.fn(),
      getBuilderNameForTarget: vi.fn().mockResolvedValue('@angular/build:application'),
    };

    const outputs: Array<DevServerBuilderOutput> = [];
    for await (const output of daffDocsDevServerBuilder(
      { buildTarget: 'site:build', port: 4310, docsConfig: 'apps/site/docs.config.ts' },
      context,
      startDevServer,
      startDocs,
    )) {
      outputs.push(output);
    }

    expect(calls).toEqual(['docs', 'serve', 'served']);
    expect(startDocs).toHaveBeenCalledWith({ file: 'apps/site/docs.config.ts', cwd: '/work', workspaceRoot: '/work' }, expect.anything());
    expect(context.getBuilderNameForTarget).toHaveBeenCalledWith({ project: 'site', target: 'build' });
    expect(startDevServer).toHaveBeenCalledWith({ buildTarget: 'site:build', port: 4310 }, context);
    expect(outputs).toEqual([{ success: true, baseUrl: 'http://localhost:4310/' }]);
  });

  it('logs the docs builds and reports a docs build that fails without stopping the dev server', async () => {
    const result = <DaffDocsBuildResult><unknown>{ written: ['a.json']};
    const startDocs: DaffDocsStartDocs = (location, events) => {
      events.onBuild(result);
      events.onError('No example named missing-example');
      return { config: Promise.resolve({ outDir: path.join(workspace, 'dist/docs') }), served: vi.fn(), close: vi.fn().mockResolvedValue(undefined) };
    };
    const startDevServer = async function* (): AsyncIterable<DevServerBuilderOutput> {
      yield { success: true, baseUrl: 'http://localhost:4310/' };
      yield { success: true, baseUrl: 'http://localhost:4310/' };
    };
    const context = <BuilderContext><unknown>{
      workspaceRoot: '/work',
      logger: { error: vi.fn() },
      addTeardown: vi.fn(),
      getBuilderNameForTarget: vi.fn().mockResolvedValue('@angular/build:application'),
    };

    const outputs: Array<DevServerBuilderOutput> = [];
    for await (const output of daffDocsDevServerBuilder({ buildTarget: 'site:build', docsConfig: 'docs.config.ts' }, context, startDevServer, startDocs)) {
      outputs.push(output);
    }

    expect(daffDocsLogBuild).toHaveBeenCalledWith(result);
    expect(context.logger.error).toHaveBeenCalledWith('Docs build failed: No example named missing-example');
    expect(outputs).toEqual([{ success: true, baseUrl: 'http://localhost:4310/' }, { success: true, baseUrl: 'http://localhost:4310/' }]);
  });

  it('keeps serving the app when the docs config can not be loaded', async () => {
    const startDocs: DaffDocsStartDocs = (location, events) => {
      events.onError('Config file not found: /work/docs.config.ts', 'config');
      return { config: Promise.reject(new Error('Config file not found: /work/docs.config.ts')), served: vi.fn(), close: vi.fn().mockResolvedValue(undefined) };
    };
    const startDevServer = async function* (): AsyncIterable<DevServerBuilderOutput> {
      await new Promise((resolve) => setTimeout(resolve, 10));
      yield { success: true, baseUrl: 'http://localhost:4310/' };
    };
    const context = <BuilderContext><unknown>{
      workspaceRoot: '/work',
      logger: { error: vi.fn() },
      addTeardown: vi.fn(),
      getBuilderNameForTarget: vi.fn().mockResolvedValue('@angular/build:application'),
    };

    const outputs: Array<DevServerBuilderOutput> = [];
    for await (const output of daffDocsDevServerBuilder({ buildTarget: 'site:build', docsConfig: 'docs.config.ts' }, context, startDevServer, startDocs)) {
      outputs.push(output);
    }

    expect(context.logger.error).toHaveBeenCalledWith('Docs config failed to load: Config file not found: /work/docs.config.ts');
    expect(outputs).toEqual([{ success: true, baseUrl: 'http://localhost:4310/' }]);
  });

  it('shows a status line while the docs reload their config, and logs what they do when it changes', async () => {
    const startDocs: DaffDocsStartDocs = (location, events) => {
      events.onReload?.();
      events.onNotice?.('warn', 'The outDir of the docs config changed from dist/docs to dist/other. Restart to serve the docs from there.');
      return { config: Promise.resolve({ outDir: path.join(workspace, 'dist/docs') }), served: vi.fn(), close: vi.fn().mockResolvedValue(undefined) };
    };
    const startDevServer = async function* (): AsyncIterable<DevServerBuilderOutput> {
      yield { success: true, baseUrl: 'http://localhost:4310/' };
    };
    const context = <BuilderContext><unknown>{
      workspaceRoot: '/work',
      logger: { error: vi.fn(), warn: vi.fn() },
      addTeardown: vi.fn(),
      getBuilderNameForTarget: vi.fn().mockResolvedValue('@angular/build:application'),
    };

    for await (const output of daffDocsDevServerBuilder({ buildTarget: 'site:build', docsConfig: 'docs.config.ts' }, context, startDevServer, startDocs)) {
      expect(output.success).toBe(true);
    }

    expect(daffDocsStatusLine().start).toHaveBeenCalledWith('Reloading docs');
    expect(daffDocsStatusLine().stop).toHaveBeenCalled();
    expect(context.logger.warn).toHaveBeenCalledWith('The outDir of the docs config changed from dist/docs to dist/other. Restart to serve the docs from there.');
    expect(context.logger.error).not.toHaveBeenCalled();
  });

  it('stops the docs once when the dev server stops and when the builder is torn down', async () => {
    const close = vi.fn().mockResolvedValue(undefined);
    const startDocs: DaffDocsStartDocs = () => ({ config: Promise.resolve({ outDir: path.join(workspace, 'dist/docs') }), served: vi.fn(), close });
    const startDevServer = async function* (): AsyncIterable<DevServerBuilderOutput> {
      yield { success: true, baseUrl: 'http://localhost:4310/' };
    };
    const teardowns: Array<() => Promise<void>> = [];
    const context = <BuilderContext><unknown>{
      workspaceRoot: '/work',
      logger: { error: vi.fn() },
      addTeardown: (teardown: () => Promise<void>) => teardowns.push(teardown),
      getBuilderNameForTarget: vi.fn().mockResolvedValue('@angular/build:application'),
    };

    for await (const output of daffDocsDevServerBuilder({ buildTarget: 'site:build', docsConfig: 'docs.config.ts' }, context, startDevServer, startDocs)) {
      expect(output).toEqual({ success: true, baseUrl: 'http://localhost:4310/' });
      expect(close).not.toHaveBeenCalled();
    }
    await Promise.all(teardowns.map((teardown) => teardown()));

    expect(teardowns.length).toEqual(1);
    expect(close).toHaveBeenCalledTimes(1);
  });

  it('uses the docs config of a build target that uses the application builder, and gives the dev server its app options once the config loaded', async () => {
    const outDir = path.join(workspace, 'dist/docs');
    fs.mkdirSync(outDir, { recursive: true });
    fs.writeFileSync(path.join(outDir, '.docs-compiler.json'), '{}');
    let loaded: (config: DaffDocsServedConfig) => void = () => undefined;
    const startDocs = vi.fn<DaffDocsStartDocs>(() => ({
      config: new Promise<DaffDocsServedConfig>((resolve) => {
        loaded = resolve;
      }),
      served: vi.fn(),
      close: vi.fn().mockResolvedValue(undefined),
    }));
    const targetOptions: Record<string, unknown> = {
      'site:build-app': {
        tsConfig: 'apps/site/tsconfig.app.json',
        docsConfig: 'apps/site/docs.config.ts',
        docsAssetsIgnore: ['docs/search-index/**'],
        assets: ['apps/site/src/favicon.ico'],
      },
      'site:other': { tsConfig: 'apps/other/tsconfig.app.json' },
    };
    const builders: Record<string, string> = {
      'site:build-app': '@daffodil/docs:application',
      'site:other': '@angular/build:application',
    };
    const context = <BuilderContext><unknown>{
      workspaceRoot: workspace,
      target: { project: 'site', target: 'serve' },
      logger: { error: vi.fn() },
      addTeardown: vi.fn(),
      getBuilderNameForTarget: async ({ project, target }: { project: string; target: string }) => builders[`${project}:${target}`],
      getTargetOptions: async ({ project, target }: { project: string; target: string }) => structuredClone(targetOptions[`${project}:${target}`]),
    };
    const served: Array<unknown> = [];
    const startDevServer = async function* (options: DevServerBuilderOptions, serveContext: BuilderContext): AsyncIterable<DevServerBuilderOutput> {
      // the options wait for the config
      const appOptions = serveContext.getTargetOptions({ project: 'site', target: 'build-app', configuration: 'development' });
      loaded({ outDir, routesFile: 'docs/renderableRoutes.txt' });
      served.push(await appOptions);
      served.push(await serveContext.getTargetOptions({ project: 'site', target: 'other' }));
      expect(serveContext.workspaceRoot).toEqual(workspace);
      yield { success: true, baseUrl: 'http://localhost:4310/' };
    };

    for await (const output of daffDocsDevServerBuilder({ buildTarget: ':build-app:development' }, context, startDevServer, startDocs)) {
      expect(output).toEqual({ success: true, baseUrl: 'http://localhost:4310/' });
    }

    expect(startDocs).toHaveBeenCalledWith({ file: 'apps/site/docs.config.ts', cwd: workspace, workspaceRoot: workspace }, expect.anything());
    expect(served).toEqual([
      {
        tsConfig: 'apps/site/tsconfig.app.json',
        assets: [
          'apps/site/src/favicon.ico',
          { glob: '**/*', input: 'dist/docs', output: '/assets', ignore: ['.docs-compiler.json', '.docs-compiler-fingerprint.json*', '.docs-compiler-og.json', 'docs/search-index/**']},
        ],
      },
      { tsConfig: 'apps/other/tsconfig.app.json' },
    ]);
  });

  it('builds the app after the first docs build when the docs were never built, in a folder that exists', async () => {
    const outDir = path.join(workspace, 'dist/docs');
    const steps: Array<string> = [];
    let built: () => void = () => undefined;
    const startDocs: DaffDocsStartDocs = (location, events) => {
      built = () => {
        fs.mkdirSync(outDir, { recursive: true });
        steps.push('docs built');
        events.onBuild(<DaffDocsBuildResult><unknown>{ written: ['a.json']});
      };
      return { config: Promise.resolve({ outDir }), served: vi.fn(), close: vi.fn().mockResolvedValue(undefined) };
    };
    const context = <BuilderContext><unknown>{
      workspaceRoot: workspace,
      logger: { error: vi.fn() },
      addTeardown: vi.fn(),
      getBuilderNameForTarget: vi.fn().mockResolvedValue('@daffodil/docs:application'),
      getTargetOptions: vi.fn().mockResolvedValue({ tsConfig: 'apps/site/tsconfig.app.json' }),
    };
    const startDevServer = async function* (options: DevServerBuilderOptions, serveContext: BuilderContext): AsyncIterable<DevServerBuilderOutput> {
      const appOptions = serveContext.getTargetOptions({ project: 'site', target: 'build' }).then(() => steps.push('app options'));
      await new Promise((resolve) => setTimeout(resolve, 10));
      steps.push('waited');
      built();
      await appOptions;
      expect(fs.existsSync(outDir)).toBe(true);
      yield { success: true, baseUrl: 'http://localhost:4310/' };
    };

    for await (const output of daffDocsDevServerBuilder({ buildTarget: 'site:build', docsConfig: 'docs.config.ts' }, context, startDevServer, startDocs)) {
      expect(output).toEqual({ success: true, baseUrl: 'http://localhost:4310/' });
    }

    expect(steps).toEqual(['waited', 'docs built', 'app options']);
  });
});
